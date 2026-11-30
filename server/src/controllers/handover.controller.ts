import { Response } from 'express';
import mongoose from 'mongoose';
import { Handover } from '../models/Handover.js';
import { AdoptionApplication } from '../models/AdoptionApplication.js';
import { Pet } from '../models/Pet.js';
import { memoryPets, isDbAvailable } from './pet.controller.js';
import { memoryApplications } from './application.controller.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const memoryHandovers = new Map<string, any>();

const getReferenceId = (value: unknown): string | undefined => {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string') return value;
  if (value instanceof mongoose.Types.ObjectId) return value.toString();
  if (typeof value === 'object' && '_id' in value) {
    return getReferenceId((value as { _id: unknown })._id);
  }
  return undefined;
};

const hasAdminRole = (roles: unknown): boolean =>
  Array.isArray(roles) && roles.some((role) => role === 'admin');

const isPetOwnerForApplication = async (
  application: any,
  userId: string,
  fromDb: boolean
): Promise<boolean> => {
  const populatedOwnerId = getReferenceId(application?.petId?.ownerId);
  if (populatedOwnerId) {
    return populatedOwnerId === userId;
  }

  const petId = getReferenceId(application?.petId);
  if (!petId) {
    return false;
  }

  if (fromDb && isDbAvailable()) {
    try {
      const pet = await Pet.findById(petId);
      const ownerId = getReferenceId(pet?.ownerId);
      if (ownerId) {
        return ownerId === userId;
      }
      const memoryPet = memoryPets.get(petId);
      return getReferenceId(memoryPet?.ownerId) === userId;
    } catch {
      const pet = memoryPets.get(petId);
      return getReferenceId(pet?.ownerId) === userId;
    }
  }

  const pet = memoryPets.get(petId);
  return getReferenceId(pet?.ownerId) === userId;
};

export const createHandover = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { applicationId } = req.params;
    const { agreedDate, locationDescription, safetyChecklistAcknowledged } = req.body;

    if (!agreedDate || !locationDescription) {
      res.status(400).json({ success: false, message: 'Agreed date and meeting location required' });
      return;
    }

    let application: any = null;
    if (isDbAvailable()) {
      try {
        application = await AdoptionApplication.findById(applicationId);
      } catch {
        application = memoryApplications.get(applicationId) ?? null;
      }
      if (!application) {
        application = memoryApplications.get(applicationId) ?? null;
      }
    } else {
      application = memoryApplications.get(applicationId) ?? null;
    }

    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }

    let pet: any = null;
    if (isDbAvailable()) {
      try {
        pet = await Pet.findById(getReferenceId(application.petId) ?? application.petId);
      } catch {
        pet = memoryPets.get(getReferenceId(application.petId) ?? '');
      }
      if (!pet) {
        pet = memoryPets.get(getReferenceId(application.petId) ?? '');
      }
    } else {
      pet = memoryPets.get(getReferenceId(application.petId) ?? '');
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    const isOwner = getReferenceId(pet.ownerId) === req.user.userId;
    if (!isOwner && !hasAdminRole(req.user.roles)) {
      res.status(403).json({ success: false, message: 'Only the pet owner can schedule the handover' });
      return;
    }

    const handoverRecord = {
      petId: pet._id,
      applicationId: application._id,
      ownerId: pet.ownerId,
      adopterId: application.applicantId,
      agreedDate: new Date(agreedDate),
      locationDescription,
      safetyChecklistAcknowledged: !!safetyChecklistAcknowledged,
      ownerConfirmed: false,
      adopterConfirmed: false,
      completionStatus: 'scheduled' as const,
    };

    let savedHandover: any = null;
    if (isDbAvailable()) {
      try {
        const doc = new Handover(handoverRecord);
        savedHandover = await doc.save();
      } catch {
        savedHandover = {
          _id: `handover-mem-${Date.now()}`,
          ...handoverRecord,
        };
        memoryHandovers.set(savedHandover._id.toString(), savedHandover);
      }
    } else {
      savedHandover = {
        _id: `handover-mem-${Date.now()}`,
        ...handoverRecord,
      };
      memoryHandovers.set(savedHandover._id.toString(), savedHandover);
    }

    application.applicationStatus = 'approved_for_handover';
    if (isDbAvailable() && typeof application.save === 'function') {
      try {
        await application.save();
      } catch {
        memoryApplications.set(getReferenceId(application._id) ?? applicationId, application);
      }
    } else {
      memoryApplications.set(getReferenceId(application._id) ?? applicationId, application);
    }

    res.status(201).json({
      success: true,
      message: 'Handover scheduled and safety checklist generated',
      data: savedHandover,
    });
  } catch (error) {
    console.error('[CreateHandover Error]', error);
    res.status(500).json({ success: false, message: 'Failed to schedule handover' });
  }
};

export const getHandover = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    let handover: any = null;

    if (isDbAvailable()) {
      try {
        handover = await Handover.findById(id)
          .populate('petId', 'name breed species images')
          .populate('ownerId', 'fullName city')
          .populate('adopterId', 'fullName city phone');
      } catch {
        handover = memoryHandovers.get(id);
      }
    } else {
      handover = memoryHandovers.get(id);
    }

    if (!handover) {
      res.status(404).json({ success: false, message: 'Handover record not found' });
      return;
    }

    const isOwner = getReferenceId(handover.ownerId) === req.user.userId;
    const isAdopter = getReferenceId(handover.adopterId) === req.user.userId;
    const isAdmin = hasAdminRole(req.user.roles);

    if (!isOwner && !isAdopter && !isAdmin) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    res.status(200).json({
      success: true,
      data: handover,
    });
  } catch (error) {
    console.error('[GetHandover Error]', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve handover details' });
  }
};

export const confirmHandover = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    let handover: any = null;

    if (isDbAvailable()) {
      try {
        handover = await Handover.findById(id);
      } catch {
        handover = memoryHandovers.get(id);
      }
    } else {
      handover = memoryHandovers.get(id);
    }

    if (!handover) {
      res.status(404).json({ success: false, message: 'Handover record not found' });
      return;
    }

    const isOwner = getReferenceId(handover.ownerId) === req.user.userId;
    const isAdopter = getReferenceId(handover.adopterId) === req.user.userId;

    if (!isOwner && !isAdopter) {
      res.status(403).json({ success: false, message: 'Only agreed parties can confirm handover' });
      return;
    }

    if (isOwner) {
      handover.ownerConfirmed = true;
      handover.ownerConfirmedAt = new Date();
    }

    if (isAdopter) {
      handover.adopterConfirmed = true;
      handover.adopterConfirmedAt = new Date();
    }

    let isFullyCompleted = false;
    if (handover.ownerConfirmed && handover.adopterConfirmed) {
      handover.completionStatus = 'completed';
      handover.completedAt = new Date();
      isFullyCompleted = true;

      if (isDbAvailable()) {
        try {
          await Pet.findByIdAndUpdate(handover.petId, {
            listingStatus: 'adopted',
            adoptedAt: new Date(),
          });
          await AdoptionApplication.findByIdAndUpdate(handover.applicationId, {
            applicationStatus: 'completed',
          });
        } catch {
          const p = memoryPets.get(getReferenceId(handover.petId) ?? '');
          if (p) p.listingStatus = 'adopted';
          const applicationKey = getReferenceId(handover.applicationId);
          const memoryApplication = applicationKey
            ? memoryApplications.get(applicationKey)
            : undefined;
          if (memoryApplication) memoryApplication.applicationStatus = 'completed';
        }
      } else {
        const p = memoryPets.get(getReferenceId(handover.petId) ?? '');
        if (p) p.listingStatus = 'adopted';
        const applicationKey = getReferenceId(handover.applicationId);
        const memoryApplication = applicationKey ? memoryApplications.get(applicationKey) : undefined;
        if (memoryApplication) memoryApplication.applicationStatus = 'completed';
      }
    }

    if (isDbAvailable() && typeof handover.save === 'function') {
      await handover.save();
    } else {
      memoryHandovers.set(id, handover);
    }

    res.status(200).json({
      success: true,
      data: handover,
      message: isFullyCompleted
        ? 'Handover mutually confirmed! Pet adoption is officially completed.'
        : isOwner
        ? 'Owner confirmation recorded. Waiting for adopter confirmation.'
        : 'Adopter confirmation recorded. Waiting for owner confirmation.',
    });
  } catch (error) {
    console.error('[ConfirmHandover Error]', error);
    res.status(500).json({ success: false, message: 'Failed to confirm handover' });
  }
};

export const updateApplicationStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    const { status, reviewerNotes } = req.body;

    const validStatuses = ['under_review', 'shortlisted', 'declined', 'withdrawn'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status' });
      return;
    }

    let application: any = null;
    let fromDb = false;
    if (isDbAvailable()) {
      try {
        application = await AdoptionApplication.findById(id);
        fromDb = !!application;
      } catch {
        application = memoryApplications.get(id) ?? null;
      }
      if (!application) {
        application = memoryApplications.get(id) ?? null;
      }
    } else {
      application = memoryApplications.get(id) ?? null;
    }

    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }

    const isOwner = await isPetOwnerForApplication(application, req.user.userId, fromDb);
    if (!isOwner && !hasAdminRole(req.user.roles)) {
      res.status(403).json({
        success: false,
        message: 'Only the pet owner or an admin can update application status',
      });
      return;
    }

    application.applicationStatus = status;
    if (reviewerNotes) {
      application.reviewerNotes = reviewerNotes;
    }
    application.statusChangedAt = new Date();
    application.updatedAt = new Date();

    const applicationKey = getReferenceId(application._id) ?? id;
    if (isDbAvailable() && typeof application.save === 'function') {
      try {
        await application.save();
      } catch {
        memoryApplications.set(applicationKey, application);
      }
    } else {
      memoryApplications.set(applicationKey, application);
    }

    res.status(200).json({
      success: true,
      message: `Application marked as ${status}`,
      data: application,
    });
  } catch (error) {
    console.error('[UpdateStatus Error]', error);
    res.status(500).json({ success: false, message: 'Failed to update status' });
  }
};
