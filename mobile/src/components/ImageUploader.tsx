import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { borderRadius, spacing } from '../theme/spacing';
import { apiRequest } from '../services/api';
import {
  UploadError,
  UploadSignature,
  buildCloudinaryFormFields,
  getImageExtension,
  getUploadFailureMessage,
  isValidUploadSignature,
  normalizeImageMimeType,
  parseCloudinaryUploadResponse,
  sanitizeUploadFileName,
} from '../services/upload';

export interface UploadedImage {
  url: string;
  isPrimary: boolean;
}

interface PreparedImageFile {
  uri: string;
  name: string;
  type: string;
  temporaryUri: string | null;
}

const prepareImageFile = async (asset: ImagePicker.ImagePickerAsset): Promise<PreparedImageFile> => {
  const type = normalizeImageMimeType(asset.mimeType);
  const name = sanitizeUploadFileName(asset.fileName, type);

  if (asset.uri.startsWith('file://')) {
    return { uri: asset.uri, name, type, temporaryUri: null };
  }

  const cacheDirectory = FileSystem.cacheDirectory;
  if (!cacheDirectory) {
    throw new UploadError('file');
  }

  const extension = getImageExtension(type);
  const temporaryUri = `${cacheDirectory}rehome-pet-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}.${extension}`;
  await FileSystem.copyAsync({ from: asset.uri, to: temporaryUri });

  return { uri: temporaryUri, name, type, temporaryUri };
};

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
    let temporaryUri: string | null = null;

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

      const preparedFile = await prepareImageFile(result.assets[0]);
      temporaryUri = preparedFile.temporaryUri;
      console.warn('[Upload] prepared file', {
        sourceScheme: preparedFile.uri.split(':')[0],
        mimeType: preparedFile.type,
        copiedToCache: Boolean(temporaryUri),
      });

      const signatureResult = await apiRequest<UploadSignature>('/pets/uploads/signature');
      console.warn('[Upload] signature response', {
        status: signatureResult.status,
        success: signatureResult.success,
        hasData: Boolean(signatureResult.data),
      });

      if (!signatureResult.success || !isValidUploadSignature(signatureResult.data)) {
        if (signatureResult.status === 401) {
          throw new UploadError('auth');
        }
        if (signatureResult.status && signatureResult.status >= 500) {
          throw new UploadError('server');
        }
        throw new UploadError('credentials');
      }

      const signatureData = signatureResult.data;
      const uploadBody = new FormData();
      uploadBody.append('file', {
        uri: preparedFile.uri,
        name: preparedFile.name,
        type: preparedFile.type,
      } as any);

      for (const [key, value] of Object.entries(buildCloudinaryFormFields(signatureData))) {
        uploadBody.append(key, value);
      }

      const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
        signatureData.cloudName
      )}/image/upload`;
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        body: uploadBody,
      });
      const uploadPayload = await uploadResponse.json().catch(() => null);
      const payloadKeys =
        uploadPayload && typeof uploadPayload === 'object' ? Object.keys(uploadPayload) : [];

      console.warn('[Upload] cloudinary response', {
        status: uploadResponse.status,
        ok: uploadResponse.ok,
        payloadType: uploadPayload === null ? 'null' : typeof uploadPayload,
        payloadKeys,
      });

      const parsed = parseCloudinaryUploadResponse(
        uploadResponse.status,
        uploadResponse.ok,
        uploadPayload
      );
      if (!parsed.secureUrl) {
        throw new UploadError(parsed.reason ?? 'response');
      }

      onChange([
        ...images,
        {
          url: parsed.secureUrl,
          isPrimary: images.length === 0,
        },
      ]);
    } catch (error) {
      const networkFailure =
        error instanceof TypeError ||
        (error instanceof Error && /network|fetch|aborted|failed/i.test(error.message));
      const reason =
        error instanceof UploadError ? error.reason : networkFailure ? 'network' : 'unknown';
      console.warn('[Upload] failed', { reason });
      Alert.alert('Upload Failed', getUploadFailureMessage(reason));
    } finally {
      if (temporaryUri) {
        await FileSystem.deleteAsync(temporaryUri, { idempotent: true }).catch(() => undefined);
      }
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
