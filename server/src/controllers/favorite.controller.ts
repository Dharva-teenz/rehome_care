import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Favorite } from '../models/Favorite.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

const memoryFavorites = new Set<string>(); // "userId:petId"
const isDbAvailable = () => mongoose.connection.readyState === 1;

export const toggleFavorite = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { petId } = req.body;
    if (!petId) {
      res.status(400).json({ success: false, message: 'petId is required' });
      return;
    }

    const key = `${req.user.userId}:${petId}`;
    let isFavorited = false;

    if (isDbAvailable()) {
      try {
        const existing = await Favorite.findOne({
          userId: req.user.userId,
          petId,
        });

        if (existing) {
          await Favorite.deleteOne({ _id: existing._id });
          isFavorited = false;
        } else {
          await Favorite.create({
            userId: req.user.userId,
            petId,
          });
          isFavorited = true;
        }
      } catch {
        if (memoryFavorites.has(key)) {
          memoryFavorites.delete(key);
          isFavorited = false;
        } else {
          memoryFavorites.add(key);
          isFavorited = true;
        }
      }
    } else {
      if (memoryFavorites.has(key)) {
        memoryFavorites.delete(key);
        isFavorited = false;
      } else {
        memoryFavorites.add(key);
        isFavorited = true;
      }
    }

    res.status(200).json({
      success: true,
      data: { isFavorited },
      message: isFavorited ? 'Pet added to saved favorites' : 'Pet removed from saved favorites',
    });
  } catch (error) {
    console.error('[ToggleFavorite Error]', error);
    res.status(500).json({ success: false, message: 'Failed to update favorites' });
  }
};

export const getMyFavorites = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    let favs: any[] = [];
    if (isDbAvailable()) {
      try {
        favs = await Favorite.find({ userId: req.user.userId })
          .populate('petId')
          .sort({ createdAt: -1 });
      } catch {
        favs = [];
      }
    }

    res.status(200).json({
      success: true,
      data: favs,
    });
  } catch (error) {
    console.error('[GetMyFavorites Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch favorites' });
  }
};
