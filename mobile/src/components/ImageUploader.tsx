import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { borderRadius, spacing } from '../theme/spacing';
import { apiRequest } from '../services/api';

export interface UploadedImage {
  url: string;
  isPrimary: boolean;
}

interface UploadSignature {
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  apiKey: string;
  cloudName: string;
}

interface ImageUploaderProps {
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  maxImages?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  maxImages = 6,
}) => {
  const uploadInProgress = useRef(false);

  const handleAddImage = async () => {
    if (uploadInProgress.current) {
      return;
    }

    if (images.length >= maxImages) {
      Alert.alert('Maximum Reached', `You can upload up to ${maxImages} photos.`);
      return;
    }

    uploadInProgress.current = true;

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Photo Access Required',
          'Please allow photo library access in your device settings to upload pet photos.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      const signatureResult = await apiRequest<UploadSignature>('/pets/uploads/signature');
      const signatureData = signatureResult.data;

      if (
        !signatureResult.success ||
        !signatureData ||
        typeof signatureData.timestamp !== 'number' ||
        !Number.isFinite(signatureData.timestamp) ||
        typeof signatureData.signature !== 'string' ||
        !signatureData.signature ||
        typeof signatureData.folder !== 'string' ||
        !signatureData.folder ||
        typeof signatureData.publicId !== 'string' ||
        !signatureData.publicId ||
        typeof signatureData.apiKey !== 'string' ||
        !signatureData.apiKey ||
        typeof signatureData.cloudName !== 'string' ||
        !signatureData.cloudName
      ) {
        throw new Error('Invalid upload credentials');
      }

      const mimeType = asset.mimeType || 'image/jpeg';
      const extension = mimeType.split('/')[1] || 'jpg';
      const fileName = asset.fileName?.trim() || `pet-photo-${Date.now()}.${extension}`;

      const uploadBody = new FormData();
      uploadBody.append('file', { uri: asset.uri, name: fileName, type: mimeType } as any);
      uploadBody.append('api_key', signatureData.apiKey);
      uploadBody.append('timestamp', String(signatureData.timestamp));
      uploadBody.append('signature', signatureData.signature);
      uploadBody.append('folder', signatureData.folder);
      uploadBody.append('public_id', signatureData.publicId);

      const cloudName = signatureData.cloudName;
      const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        body: uploadBody,
      });
      const uploadPayload = await uploadResponse.json().catch(() => null);
      const secureUrl =
        typeof uploadPayload?.secure_url === 'string' && uploadPayload.secure_url.startsWith('https://')
          ? uploadPayload.secure_url
          : null;

      if (!uploadResponse.ok || !secureUrl) {
        throw new Error('Invalid upload response');
      }

      const newImage: UploadedImage = {
        url: secureUrl,
        isPrimary: images.length === 0,
      };

      onChange([...images, newImage]);
    } catch {
      Alert.alert(
        'Upload Failed',
        'We could not upload that photo. Please check your connection and try again.'
      );
    } finally {
      uploadInProgress.current = false;
    }
  };

  const handleRemoveImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
      updated[0].isPrimary = true;
    }
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    const updated = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    onChange(updated);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Photos of Your Pet</Text>
        <Text style={styles.counter}>
          {images.length} of {maxImages}
        </Text>
      </View>
      <Text style={styles.subtitle}>
        Upload clear, recent pictures in good lighting. Tap a picture to set it as the cover photo.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryRow}>
        {images.map((img, index) => (
          <TouchableOpacity
            key={`img-${index}`}
            activeOpacity={0.85}
            onPress={() => handleSetPrimary(index)}
            style={[styles.thumbnailCard, img.isPrimary && styles.primaryThumbnailCard]}
          >
            <Image source={{ uri: img.url }} style={styles.thumbnail} contentFit="cover" />
            {img.isPrimary && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryText}>Cover</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => handleRemoveImage(index)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={14} color={colors.white} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {images.length < maxImages && (
          <TouchableOpacity style={styles.addBtn} onPress={handleAddImage} activeOpacity={0.8}>
            <View style={styles.addIconCircle}>
              <Ionicons name="camera" size={24} color={colors.primary} />
            </View>
            <Text style={styles.addText}>Add Photo</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  counter: {
    ...typography.captionBold,
    color: colors.primary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  galleryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  thumbnailCard: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: colors.border,
  },
  primaryThumbnailCard: {
    borderColor: colors.primary,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  primaryText: {
    ...typography.captionBold,
    color: colors.white,
    fontSize: 10,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
});
