"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyFavorites = exports.toggleFavorite = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Favorite_js_1 = require("../models/Favorite.js");
const memoryFavorites = new Set(); // "userId:petId"
const isDbAvailable = () => mongoose_1.default.connection.readyState === 1;
const toggleFavorite = async (req, res) => {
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
                const existing = await Favorite_js_1.Favorite.findOne({
                    userId: req.user.userId,
                    petId,
                });
                if (existing) {
                    await Favorite_js_1.Favorite.deleteOne({ _id: existing._id });
                    isFavorited = false;
                }
                else {
                    await Favorite_js_1.Favorite.create({
                        userId: req.user.userId,
                        petId,
                    });
                    isFavorited = true;
                }
            }
            catch {
                if (memoryFavorites.has(key)) {
                    memoryFavorites.delete(key);
                    isFavorited = false;
                }
                else {
                    memoryFavorites.add(key);
                    isFavorited = true;
                }
            }
        }
        else {
            if (memoryFavorites.has(key)) {
                memoryFavorites.delete(key);
                isFavorited = false;
            }
            else {
                memoryFavorites.add(key);
                isFavorited = true;
            }
        }
        res.status(200).json({
            success: true,
            data: { isFavorited },
            message: isFavorited ? 'Pet added to saved favorites' : 'Pet removed from saved favorites',
        });
    }
    catch (error) {
        console.error('[ToggleFavorite Error]', error);
        res.status(500).json({ success: false, message: 'Failed to update favorites' });
    }
};
exports.toggleFavorite = toggleFavorite;
const getMyFavorites = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        let favs = [];
        if (isDbAvailable()) {
            try {
                favs = await Favorite_js_1.Favorite.find({ userId: req.user.userId })
                    .populate('petId')
                    .sort({ createdAt: -1 });
            }
            catch {
                favs = [];
            }
        }
        res.status(200).json({
            success: true,
            data: favs,
        });
    }
    catch (error) {
        console.error('[GetMyFavorites Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch favorites' });
    }
};
exports.getMyFavorites = getMyFavorites;
