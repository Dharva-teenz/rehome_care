import { Response } from 'express';
import mongoose from 'mongoose';
import { AdoptionApplication } from '../models/AdoptionApplication.js';
import { Pet } from '../models/Pet.js';
import { memoryPets, isDbAvailable } from './pet.controller.js';
import { createApplicationSchema } from '../validators/application.validator.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const memoryApplications = new Map<string, any>();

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

const isPetOwner = async (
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

export const submitApplication = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id: petId } = req.params;
    let pet: any = null;

    if (isDbAvailable()) {
      try {
        pet = await Pet.findById(petId);
      } catch {
        pet = memoryPets.get(petId);
      }
      if (!pet) {
        pet = memoryPets.get(petId);
      }
    } else {
      pet = memoryPets.get(petId);
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    if (getReferenceId(pet.ownerId) === req.user.userId) {
      res.status(400).json({
        success: false,
        message: 'You cannot submit an adoption application for your own pet',
      });
      return;
    }

    const parseResult = createApplicationSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Invalid application data',
        errors: parseResult.error.errors,
      });
      return;
    }

    let existingApp = null;
    const activeStatuses = ['submitted', 'under_review', 'shortlisted', 'approved_for_handover'];

    if (isDbAvailable()) {
      try {
        existingApp = await AdoptionApplication.findOne({
          petId,
          applicantId: req.user.userId,
          applicationStatus: { $in: activeStatuses },
        });
      } catch {
        existingApp = Array.from(memoryApplications.values()).find(
          (a) =>
            a.petId === petId &&
            a.applicantId === req.user?.userId &&
            activeStatuses.includes(a.applicationStatus)
        );
      }
    } else {
      existingApp = Array.from(memoryApplications.values()).find(
        (a) =>
          a.petId === petId &&
          a.applicantId === req.user?.userId &&
          activeStatuses.includes(a.applicationStatus)
      );
    }

    if (existingApp) {
      res.status(409).json({
        success: false,
        message: 'You already have an active adoption application for this pet',
      });
      return;
    }

    const appRecord = {
      petId,
      applicantId: req.user.userId,
      ...parseResult.data,
      applicationStatus: 'submitted',
      reviewerNotes: null,
      statusChangedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let savedApp: any = null;
    if (isDbAvailable()) {
      try {
        const doc = new AdoptionApplication(appRecord);
        savedApp = await doc.save();
      } catch {
        savedApp = {
          _id: `app-mem-${Date.now()}`,
          ...appRecord,
        };
        memoryApplications.set(savedApp._id.toString(), savedApp);
      }
    } else {
      savedApp = {
        _id: `app-mem-${Date.now()}`,
        ...appRecord,
      };
      memoryApplications.set(savedApp._id.toString(), savedApp);
    }

    res.status(201).json({
      success: true,
      message: 'Adoption application submitted successfully',
      data: savedApp,
    });
  } catch (error) {
    console.error('[SubmitApplication Error]', error);
    res.status(500).json({ success: false, message: 'Failed to submit adoption application' });
  }
};

export const getApplicationsForPet = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id: petId } = req.params;
    let pet: any = null;

    if (isDbAvailable()) {
      try {
        pet = await Pet.findById(petId);
      } catch {
        pet = memoryPets.get(petId);
      }
      if (!pet) {
        pet = memoryPets.get(petId);
      }
    } else {
      pet = memoryPets.get(petId);
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    if (getReferenceId(pet.ownerId) !== req.user.userId && !hasAdminRole(req.user.roles)) {
      res.status(403).json({ success: false, message: 'Only the listing owner can review applications' });
      return;
    }

    let apps: any[] = [];
    if (isDbAvailable()) {
      try {
        apps = await AdoptionApplication.find({ petId })
          .populate('applicantId', 'fullName email phone city avatarUrl')
          .sort({ createdAt: -1 });
      } catch {
        apps = Array.from(memoryApplications.values()).filter((a) => a.petId === petId);
      }
    } else {
      apps = Array.from(memoryApplications.values()).filter((a) => a.petId === petId);
    }

    res.status(200).json({
      success: true,
      data: apps,
    });
  } catch (error) {
    console.error('[GetApplicationsForPet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications for pet' });
  }
};

export const getApplicationById = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { id } = req.params;
    let application: any = null;
    let fromDb = false;

    if (isDbAvailable()) {
      try {
        application = await AdoptionApplication.findById(id)
          .populate('petId')
          .populate('applicantId', 'fullName email phone city avatarUrl');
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

    const isAdmin = hasAdminRole(req.user.roles);
    const isApplicant = getReferenceId(application.applicantId) === req.user.userId;
    const isOwner = await isPetOwner(application, req.user.userId, fromDb);

    if (!isApplicant && !isOwner && !isAdmin) {
      res.status(403).json({ success: false, message: 'Access denied' });
      return;
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    console.error('[GetApplicationById Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch application details' });
  }
};

export const getMyApplications = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    let apps: any[] = [];
    if (isDbAvailable()) {
      try {
        apps = await AdoptionApplication.find({ applicantId: req.user.userId })
          .populate('petId', 'name species breed images city generalArea listingStatus')
          .sort({ createdAt: -1 });
      } catch {
        apps = Array.from(memoryApplications.values()).filter(
          (a) => a.applicantId === req.user?.userId
        );
      }
    } else {
      apps = Array.from(memoryApplications.values()).filter(
        (a) => a.applicantId === req.user?.userId
      );
    }

    res.status(200).json({
      success: true,
      data: apps,
    });
  } catch (error) {
    console.error('[GetMyApplications Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch adoption applications' });
  }
};
