import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { StatusBadge } from '../../src/components/StatusBadge';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { DEMO_SEED_PETS, PetListingItem } from '../../src/constants/seedPets';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

export default function PetDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const [pet, setPet] = useState<PetListingItem | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPet = async () => {
      setLoading(true);
      // Try fetching from backend
      const res = await apiRequest(`/pets/${id}`);
      if (res.success && res.data) {
        const p = res.data;
        setPet({
          id: p._id,
          name: p.name,
          species: p.species,
          breed: p.breed,
          ageYears: p.ageYears || 0,
          ageMonths: p.ageMonths || 0,
          gender: p.gender,
          size: p.size,
          city: p.city,
          generalArea: p.generalArea,
          imageUrl: p.images?.[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1',
          isVaccinated: p.healthDetails?.isVaccinated ?? false,
          isSterilized: p.healthDetails?.isSterilized ?? false,
          temperament: p.temperament || [],
          description: p.description,
          rehomingReason: p.rehomingReason,
          isUrgent: p.urgency === 'high',
        });
      } else {
        // Fallback to local demo pet by id
        const found = DEMO_SEED_PETS.find((p) => p.id === id) || DEMO_SEED_PETS[0];
        setPet(found);
      }
      setLoading(false);
    };

    if (id) {
      loadPet();
    }
  }, [id]);

  const handleToggleFavorite = async () => {
    setIsFavorite((prev) => !prev);
    if (user && pet) {
      await apiRequest('/pets/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({ petId: pet.id }),
      });
    }
  };

  const handleApply = () => {
    if (!pet) return;
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in or create an account to submit an adoption application.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign In',
            onPress: () => router.push('/(auth)/login'),
          },
        ]
      );
      return;
    }

    router.push({
      pathname: '/adopter/apply/[petId]',
      params: { petId: pet.id },
    });
  };

  if (!pet && !loading) {
    return (
      <ScreenContainer>
        <AppHeader title="Pet Profile" onBack={() => router.back()} />
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>Pet listing not found.</Text>
        </View>
      </ScreenContainer>
    );
  }

  const ageText =
    pet && pet.ageYears > 0
      ? `${pet.ageYears} ${pet.ageYears === 1 ? 'Year' : 'Years'}`
      : `${pet?.ageMonths || 0} Months`;

  return (
    <ScreenContainer withTopInset={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 90 + insets.bottom }]}
      >
        {/* Photo Gallery Hero */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: pet?.imageUrl }}
            style={styles.heroImage}
            contentFit="cover"
            transition={300}
          />
          {/* Overlay Back Button & Favorite */}
          <View style={[styles.topBarOverlay, { top: insets.top + spacing.sm }]}>
            <TouchableOpacity
              style={styles.roundIconBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.roundIconBtn}
              onPress={handleToggleFavorite}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? colors.error : colors.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Pet Info Content */}
        <View style={styles.bodyContent}>
          {/* Name & Gender Row */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.petName}>{pet?.name}</Text>
              <Text style={styles.petBreed}>
                {pet?.breed} • {ageText}
              </Text>
            </View>
            <View style={styles.genderBadge}>
              <Ionicons
                name={pet?.gender === 'male' ? 'male' : 'female'}
                size={18}
                color={pet?.gender === 'male' ? colors.primary : '#E85D75'}
              />
            </View>
          </View>

          {/* Location Area Pill */}
          <View style={styles.locationPill}>
            <Ionicons name="location-outline" size={16} color={colors.primary} />
            <Text style={styles.locationText}>
              {pet?.generalArea}, {pet?.city}
            </Text>
          </View>

          {/* Health & Attributes Badges Row */}
          <View style={styles.attributesGrid}>
            <View style={styles.attributeBox}>
              <Ionicons
                name={pet?.isVaccinated ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={pet?.isVaccinated ? colors.success : colors.warning}
              />
              <Text style={styles.attributeLabel}>Vaccination</Text>
              <Text style={styles.attributeValue}>
                {pet?.isVaccinated ? 'Up to Date' : 'Needed'}
              </Text>
            </View>

            <View style={styles.attributeBox}>
              <Ionicons
                name={pet?.isSterilized ? 'shield-checkmark' : 'medical-outline'}
                size={20}
                color={colors.primary}
              />
              <Text style={styles.attributeLabel}>Sterilized</Text>
              <Text style={styles.attributeValue}>
                {pet?.isSterilized ? 'Yes (Neutered)' : 'No'}
              </Text>
            </View>

            <View style={styles.attributeBox}>
              <Ionicons name="barbell-outline" size={20} color={colors.primaryDark} />
              <Text style={styles.attributeLabel}>Size</Text>
              <Text style={styles.attributeValue}>{pet?.size?.toUpperCase()}</Text>
            </View>
          </View>

          {/* Temperament Traits */}
          {pet?.temperament && pet.temperament.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Temperament & Habits</Text>
              <View style={styles.tagsWrap}>
                {pet.temperament.map((trait, index) => (
                  <View key={`trait-${index}`} style={styles.traitChip}>
                    <Ionicons name="sparkles" size={12} color={colors.success} />
                    <Text style={styles.traitText}>{trait}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* About Pet Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About {pet?.name}</Text>
            <Text style={styles.descriptionText}>{pet?.description}</Text>
          </View>

          {/* Rehoming Reason */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rehoming Reason</Text>
            <View style={styles.reasonCard}>
              <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.reasonText}>{pet?.rehomingReason}</Text>
            </View>
          </View>

          {/* Animal Welfare Safety Notice */}
          <View style={styles.welfareNotice}>
            <Ionicons name="shield-checkmark" size={22} color={colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={styles.welfareTitle}>Animal Welfare Guarantee</Text>
              <Text style={styles.welfareDesc}>
                This pet is available for free responsible adoption. Never transfer money for adoption fees, holding fees, or shipping. Meet in person in safe public places.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Fixed Bottom Action Bar */}
      <View style={[styles.bottomBar, shadows.floating, { paddingBottom: spacing.md + insets.bottom }]}>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleToggleFavorite}
          activeOpacity={0.8}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavorite ? colors.error : colors.textPrimary}
          />
        </TouchableOpacity>

        <PrimaryButton
          title="Apply to Adopt"
          onPress={handleApply}
          style={styles.applyBtn}
          icon={<Ionicons name="heart" size={18} color={colors.white} />}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 90,
  },
  imageContainer: {
    width: '100%',
    height: 320,
    position: 'relative',
    backgroundColor: colors.surfaceSecondary,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  topBarOverlay: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  bodyContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    marginTop: -24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  petName: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  petBreed: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    marginTop: 2,
  },
  genderBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    marginVertical: spacing.sm,
  },
  locationText: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  attributesGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  attributeBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  attributeLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  attributeValue: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  section: {
    marginVertical: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  traitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
  },
  traitText: {
    ...typography.captionBold,
    color: colors.success,
  },
  descriptionText: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  reasonCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  reasonText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 20,
  },
  welfareNotice: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  welfareTitle: {
    ...typography.captionBold,
    color: colors.success,
    fontSize: 13,
    marginBottom: 2,
  },
  welfareDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  saveBtn: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtn: {
    flex: 1,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...typography.bodyLarge,
    color: colors.error,
  },
});
