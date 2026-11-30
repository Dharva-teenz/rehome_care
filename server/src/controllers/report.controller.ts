import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Report } from '../models/Report.js';
import { isDbAvailable } from './pet.controller.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const memoryReports = new Map<string, any>();

export const createReport = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { targetType, targetId, category, description } = req.body;

    if (!targetType || !targetId || !category || !description) {
      res.status(400).json({ success: false, message: 'Missing required report fields' });
      return;
    }

    const reportRecord = {
      reporterId: req.user.userId,
      targetType,
      targetId,
      category,
      description: description.trim(),
      status: 'open' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let savedReport: any = null;
    if (isDbAvailable()) {
      try {
        const doc = new Report(reportRecord);
        savedReport = await doc.save();
      } catch {
        savedReport = {
          _id: `rep-mem-${Date.now()}`,
          ...reportRecord,
        };
        memoryReports.set(savedReport._id.toString(), savedReport);
      }
    } else {
      savedReport = {
        _id: `rep-mem-${Date.now()}`,
        ...reportRecord,
      };
      memoryReports.set(savedReport._id.toString(), savedReport);
    }

    res.status(201).json({
      success: true,
      message: 'Safety report submitted. Our welfare moderators will investigate promptly.',
      data: savedReport,
    });
  } catch (error) {
    console.error('[CreateReport Error]', error);
    res.status(500).json({ success: false, message: 'Failed to submit report' });
  }
};
