import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Pet, IPet } from '../models/Pet.js';
import { createPetSchema, updatePetSchema } from '../validators/pet.validator.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const memoryPets = new Map<string, any>();
export const isDbAvailable = () => mongoose.connection.readyState === 1;

export const getPublicPets = async (req: Request, res: Response): Promise<void> => {
  try {
    const { species, city, gender, size, q, page = '1', limit = '20' } = req.query;

    const query: any = { listingStatus: 'approved' };

    if (species && species !== 'all') {
      query.species = species;
    }

    if (city && city !== 'All Cities') {
      query.city = new RegExp(city as string, 'i');
    }

    if (gender && gender !== 'all') {
      query.gender = gender;
    }

    if (size && size !== 'all') {
      query.size = size;
    }

    if (q) {
      const searchRegex = new RegExp(q as string, 'i');
      query.$or = [{ name: searchRegex }, { breed: searchRegex }, { city: searchRegex }, { generalArea: searchRegex }];
    }

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;

    let pets: any[] = [];
    let total = 0;

    if (isDbAvailable()) {
      try {
        pets = await Pet.find(query)
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum);
        total = await Pet.countDocuments(query);
      } catch {
        pets = Array.from(memoryPets.values()).filter((p) => p.listingStatus === 'approved');
        total = pets.length;
      }
    } else {
      pets = Array.from(memoryPets.values()).filter((p) => p.listingStatus === 'approved');
      total = pets.length;
    }

    res.status(200).json({
      success: true,
      data: pets,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
      },
    });
  } catch (error) {
    console.error('[GetPublicPets Error]', error);
    res.status(500).json({ success: false, message: 'Failed to search pet listings' });
  }
};

export const createPet = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const parseResult = createPetSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Invalid pet information',
        errors: parseResult.error.errors,
      });
      return;
    }

    const data = parseResult.data;
    const initialStatus = data.isDraft ? 'draft' : 'pending_review';

    const petRecord = {
      ...data,
      ownerId: req.user.userId,
      listingStatus: initialStatus,
      moderationFeedback: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let savedPet: any = null;
    if (isDbAvailable()) {
      try {
        const petDoc = new Pet(petRecord);
        savedPet = await petDoc.save();
      } catch {
        savedPet = {
          _id: `pet-mem-${Date.now()}`,
          ...petRecord,
        };
        memoryPets.set(savedPet._id.toString(), savedPet);
      }
    } else {
      savedPet = {
        _id: `pet-mem-${Date.now()}`,
        ...petRecord,
      };
      memoryPets.set(savedPet._id.toString(), savedPet);
    }

    res.status(201).json({
      success: true,
      message: data.isDraft ? 'Draft saved successfully' : 'Pet submitted for moderation review',
      data: savedPet,
    });
  } catch (error) {
    console.error('[CreatePet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to create pet listing' });
  }
};

export const getMyPets = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    let pets: any[] = [];
    if (isDbAvailable()) {
      try {
        pets = await Pet.find({ ownerId: req.user.userId }).sort({ createdAt: -1 });
      } catch {
        pets = Array.from(memoryPets.values()).filter(
          (p) => p.ownerId.toString() === req.user?.userId
        );
      }
    } else {
      pets = Array.from(memoryPets.values()).filter(
        (p) => p.ownerId.toString() === req.user?.userId
      );
    }

    res.status(200).json({
      success: true,
      data: pets,
    });
  } catch (error) {
    console.error('[GetMyPets Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your pet listings' });
  }
};

export const getPetById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    let pet: any = null;

    if (isDbAvailable()) {
      try {
        pet = await Pet.findById(id).populate('ownerId', 'fullName city avatarUrl');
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

    // Privacy & Security Check: If pet is not approved, only the owner or an admin may view it
    if (pet.listingStatus !== 'approved') {
      const isOwner = req.user && pet.ownerId.toString() === req.user.userId;
      const isAdmin = req.user && req.user.roles.includes('admin');
      if (!isOwner && !isAdmin) {
        res.status(403).json({
          success: false,
          message: 'This pet listing is currently undergoing moderation review and is not publicly visible.',
        });
        return;
      }
    }

    res.status(200).json({
      success: true,
      data: pet,
    });
  } catch (error) {
    console.error('[GetPetById Error]', error);
    res.status(500).json({ success: false, message: 'Failed to fetch pet details' });
  }
};

export const updatePet = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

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

    // Owner authorization guard
    if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
      res.status(403).json({ success: false, message: 'You are not authorized to modify this listing' });
      return;
    }

    const parseResult = updatePetSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Invalid updates',
      });
      return;
    }

    Object.assign(pet, parseResult.data, { updatedAt: new Date() });

    if (isDbAvailable() && typeof pet.save === 'function') {
      await pet.save();
    } else {
      memoryPets.set(id, pet);
    }

    res.status(200).json({
      success: true,
      message: 'Pet listing updated successfully',
      data: pet,
    });
  } catch (error) {
    console.error('[UpdatePet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to update pet listing' });
  }
};

export const submitPetForReview = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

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

    if (pet.ownerId.toString() !== req.user.userId) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }

    pet.listingStatus = 'pending_review';
    pet.updatedAt = new Date();

    if (isDbAvailable() && typeof pet.save === 'function') {
      await pet.save();
    } else {
      memoryPets.set(id, pet);
    }

    res.status(200).json({
      success: true,
      message: 'Pet submitted for admin review',
      data: pet,
    });
  } catch (error) {
    console.error('[SubmitPet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to submit listing' });
  }
};

export const withdrawPet = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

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

    if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }

    pet.listingStatus = 'withdrawn';
    pet.updatedAt = new Date();

    if (isDbAvailable() && typeof pet.save === 'function') {
      await pet.save();
    } else {
      memoryPets.set(id, pet);
    }

    res.status(200).json({
      success: true,
      message: 'Pet listing withdrawn',
      data: pet,
    });
  } catch (error) {
    console.error('[WithdrawPet Error]', error);
    res.status(500).json({ success: false, message: 'Failed to withdraw listing' });
  }
};
