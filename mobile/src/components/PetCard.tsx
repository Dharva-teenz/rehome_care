import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { borderRadius, spacing, shadows } from '../theme/spacing';
import { PetListingItem } from '../constants/seedPets';
import { StatusBadge } from './StatusBadge';

interface PetCardProps {
  pet: PetListingItem;
  onPress: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
}

export const PetCard: React.FC<PetCardProps> = ({
  pet,
  onPress,
  onFavoritePress,
  isFavorite = false,
}) => {
  const ageDisplay =
    pet.ageYears > 0
      ? `${pet.ageYears} ${pet.ageYears === 1 ? 'yr' : 'yrs'}`
      : `${pet.ageMonths} mos`;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.card, shadows.card]}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: pet.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        {pet.isUrgent && (
          <View style={styles.urgentBadgeContainer}>
            <StatusBadge label="Urgent Rehome" variant="urgent" />
          </View>
        )}
        {onFavoritePress && (
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={onFavoritePress}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={isFavorite ? colors.error : colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.name} numberOfLines={1}>
            {pet.name}
          </Text>
          <View style={styles.genderBadge}>
            <Ionicons
              name={pet.gender === 'male' ? 'male' : 'female'}
              size={14}
              color={pet.gender === 'male' ? colors.primary : '#E85D75'}
            />
          </View>
        </View>

        <Text style={styles.breed} numberOfLines={1}>
          {pet.breed} • {ageDisplay}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.locationText} numberOfLines={1}>
            {pet.generalArea}, {pet.city}
          </Text>
        </View>

        <View style={styles.footerRow}>
          {pet.isVaccinated ? (
            <View style={styles.pillSuccess}>
              <Ionicons name="checkmark-circle" size={12} color={colors.success} />
              <Text style={styles.pillText}>Vaccinated</Text>
            </View>
          ) : (
            <View style={styles.pillNeutral}>
              <Text style={styles.pillNeutralText}>Needs Vaccine</Text>
            </View>
          )}

          <Text style={styles.viewAction}>View Details →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  imageContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: colors.surfaceSecondary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  urgentBadgeContainer: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  name: {
    ...typography.h3,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.xs,
  },
  genderBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breed: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.sm,
  },
  locationText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pillSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  pillText: {
    ...typography.captionBold,
    color: colors.success,
  },
  pillNeutral: {
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  pillNeutralText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  viewAction: {
    ...typography.captionBold,
    color: colors.primary,
  },
});
