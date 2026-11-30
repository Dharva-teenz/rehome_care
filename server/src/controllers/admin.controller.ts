import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Pet } from '../models/Pet.js';
import { AdoptionApplication } from '../models/AdoptionApplication.js';
import { Handover } from '../models/Handover.js';
import { Report } from '../models/Report.js';
import { memoryPets, isDbAvailable } from './pet.controller.js';
import { memoryApplications } from './application.controller.js';
import { memoryReports } from './report.controller.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const getDashboardMetrics = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    let totalUsers = 0;
    let pendingPets = 0;
    let availablePets = 0;
    let totalApplications = 0;
    let completedAdoptions = 0;
    let openReports = 0;

    if (isDbAvailable()) {
      try {
        [
          totalUsers,
          pendingPets,
          availablePets,
          totalApplications,
          completedAdoptions,
          openReports,
        ] = await Promise.all([
          User.countDocuments({ accountStatus: 'active' }),
          Pet.countDocuments({ listingStatus: 'pending_review' }),
          Pet.countDocuments({ listingStatus: 'approved' }),
          AdoptionApplication.countDocuments(),
          Handover.countDocuments({ completionStatus: 'completed' }),
          Report.countDocuments({ status: 'open' }),
        ]);
      } catch {
        const petsList = Array.from(memoryPets.values());
        pendingPets = petsList.filter((p) => p.listingStatus === 'pending_review').length;
        availablePets = petsList.filter((p) => p.listingStatus === 'approved').length;
        totalApplications = memoryApplications.size;
        openReports = Array.from(memoryReports.values()).filter((r) => r.status === 'open').length;
        totalUsers = 4;
      }
    } else {
      const petsList = Array.from(memoryPets.values());
      pendingPets = petsList.filter((p) => p.listingStatus === 'pending_review').length;
      availablePets = petsList.filter((p) => p.listingStatus === 'approved').length;
      totalApplications = memoryApplications.size;
      openReports = Array.from(memoryReports.values()).filter((r) => r.status === 'open').length;
      totalUsers = 4;
    }

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        pendingPets,
        availablePets,
        totalApplications,
        completedAdoptions,
        openReports,
      },
    });
  } catch (error) {
    console.error('[GetDashboardMetrics Error]', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve dashboard metrics' });
  }
};

export const getPendingPets = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    let pets: any[] = [];
    if (isDbAvailable()) {
      try {
        pets = await Pet.find({ listingStatus: 'pending_review' })
          .populate('ownerId', 'fullName email phone city avatarUrl')
          .sort({ createdAt: -1 });
      } catch {
        pets = Array.from(memoryPets.values()).filter((p) => p.listingStatus === 'pending_review');
      }
    } else {
      pets = Array.from(memoryPets.values()).filter((p) => p.listingStatus === 'pending_review');
    }

    res.status(200).json({
      success: true,
      data: pets,
    });
  } catch (error) {
    console.error('[GetPendingPets Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch pending pets' });
  }
};

export const approvePet = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    let pet: any = null;

    if (isDbAvailable()) {
      try {
        pet = await Pet.findById(id);
      } catch {
        pet = memoryPets.get(id);
      }
    } else {
      pet = memoryPets.get(id);
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    pet.listingStatus = 'approved';
    pet.moderatedBy = req.user?.userId;
    pet.moderatedAt = new Date();
    pet.moderationFeedback = null;
    pet.updatedAt = new Date();

    if (isDbAvailable() && typeof pet.save === 'function') {
      await pet.save();
    } else {
      memoryPets.set(id, pet);
    }

    res.status(200).json({
      success: true,
      message: 'Pet listing approved and published publicly',
      data: pet,
    });
  } catch (error) {
    console.error('[ApprovePet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to approve listing' });
  }
};

export const rejectPet = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || reason.trim().length < 5) {
      res.status(400).json({
        success: false,
        message: 'A rejection reason (min 5 characters) is required for transparency',
      });
      return;
    }

    let pet: any = null;
    if (isDbAvailable()) {
      try {
        pet = await Pet.findById(id);
      } catch {
        pet = memoryPets.get(id);
      }
    } else {
      pet = memoryPets.get(id);
    }

    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet listing not found' });
      return;
    }

    pet.listingStatus = 'rejected';
    pet.moderatedBy = req.user?.userId;
    pet.moderatedAt = new Date();
    pet.moderationFeedback = reason.trim();
    pet.updatedAt = new Date();

    if (isDbAvailable() && typeof pet.save === 'function') {
      await pet.save();
    } else {
      memoryPets.set(id, pet);
    }

    res.status(200).json({
      success: true,
      message: 'Pet listing rejected with feedback provided',
      data: pet,
    });
  } catch (error) {
    console.error('[RejectPet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to reject listing' });
  }
};

export const getReports = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    let reports: any[] = [];
    if (isDbAvailable()) {
      try {
        reports = await Report.find()
          .populate('reporterId', 'fullName email city')
          .sort({ createdAt: -1 });
      } catch {
        reports = Array.from(memoryReports.values());
      }
    } else {
      reports = Array.from(memoryReports.values());
    }

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error('[GetReports Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch reports' });
  }
};

export const resolveReport = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes } = req.body;

    const validStatuses = ['investigating', 'resolved', 'dismissed'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid report status' });
      return;
    }

    let report: any = null;
    if (isDbAvailable()) {
      try {
        report = await Report.findById(id);
      } catch {
        report = memoryReports.get(id);
      }
    } else {
      report = memoryReports.get(id);
    }

    if (!report) {
      res.status(404).json({ success: false, message: 'Report record not found' });
      return;
    }

    report.status = status;
    report.reviewedBy = req.user?.userId;
    if (resolutionNotes) {
      report.resolutionNotes = resolutionNotes;
    }
    report.updatedAt = new Date();

    if (isDbAvailable() && typeof report.save === 'function') {
      await report.save();
    } else {
      memoryReports.set(id, report);
    }

    res.status(200).json({
      success: true,
      message: `Report status updated to ${status}`,
      data: report,
    });
  } catch (error) {
    console.error('[ResolveReport Error]', error);
    res.status(500).json({ success: false, message: 'Failed to update report' });
  }
};
