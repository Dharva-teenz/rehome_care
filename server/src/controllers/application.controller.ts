import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { AdoptionApplication } from '../models/AdoptionApplication.js';
import { Pet } from '../models/Pet.js';
import { memoryPets, isDbAvailable } from './pet.controller.js';
import { createApplicationSchema } from '../validators/application.validator.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const memoryApplications = new Map<string, any>();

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
    } else {
      pet = memoryPets.get(petId);
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    // Safety Rule: Owner cannot adopt their own pet
    if (pet.ownerId.toString() === req.user.userId) {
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

    // Duplicate Check: Disallow multiple active applications for the same pet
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
    } else {
      pet = memoryPets.get(petId);
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    // Owner authorization
    if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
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

    if (isDbAvailable()) {
      try {
        application = await AdoptionApplication.findById(id)
          .populate('petId')
          .populate('applicantId', 'fullName email phone city avatarUrl');
      } catch {
        application = memoryApplications.get(id);
      }
    } else {
      application = memoryApplications.get(id);
    }

    if (!application) {
      res.status(404).json({ success: false, message: 'Application not found' });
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
