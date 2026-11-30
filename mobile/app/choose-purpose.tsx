import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { useAuth } from '../src/context/AuthContext';
import { colors } from '../src/theme/colors';
import { typography } from '../src/theme/typography';
import { spacing, borderRadius, shadows } from '../src/theme/spacing';

export default function ChoosePurposeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setSelectedIntent, continueAsGuest, user } = useAuth();

  const handleSelectPurpose = (intent: 'adopt' | 'rehome') => {
    setSelectedIntent(intent);
    if (user) {
      if (intent === 'rehome') {
        router.replace('/(tabs)/add-pet');
      } else {
        router.replace('/(tabs)');
      }
    } else {
      router.push('/(auth)/login');
    }
  };

  const handleGuestExplore = () => {
    continueAsGuest();
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer withBottomInset>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Brand Icon Header */}
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="paw" size={24} color={colors.white} />
          </View>
          <Text style={styles.brandName}>ReHome Care</Text>
        </View>

        <Text style={styles.heading}>{t('purpose.heading')}</Text>
        <Text style={styles.subheading}>{t('purpose.subheading')}</Text>

        {/* Card 1: I Want to Adopt */}
        <TouchableOpacity
          activeOpacity={0.88}
          style={[styles.purposeCard, shadows.card]}
          onPress={() => handleSelectPurpose('adopt')}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.cardIconBox, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name="search" size={28} color={colors.success} />
            </View>
            <View style={styles.arrowCircle}>
              <Ionicons name="arrow-forward" size={18} color={colors.primary} />
            </View>
          </View>

          <Text style={styles.cardTitle}>{t('purpose.adoptTitle')}</Text>
          <Text style={styles.cardDesc}>{t('purpose.adoptDesc')}</Text>

          <View style={styles.cardFeatureRow}>
            <Ionicons name="checkmark-circle" size={14} color={colors.success} />
            <Text style={styles.featureText}>Free ethical adoptions • Direct owner communication</Text>
          </View>
        </TouchableOpacity>

        {/* Card 2: I Want to Rehome My Pet */}
        <TouchableOpacity
          activeOpacity={0.88}
          style={[styles.purposeCard, shadows.card]}
          onPress={() => handleSelectPurpose('rehome')}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.cardIconBox, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="heart" size={28} color={colors.primary} />
            </View>
            <View style={styles.arrowCircle}>
              <Ionicons name="arrow-forward" size={18} color={colors.primary} />
            </View>
          </View>

          <Text style={styles.cardTitle}>{t('purpose.rehomeTitle')}</Text>
          <Text style={styles.cardDesc}>{t('purpose.rehomeDesc')}</Text>

          <View style={styles.cardFeatureRow}>
            <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
            <Text style={styles.featureText}>Vetted adopters • Screened profiles • Safe handovers</Text>
          </View>
        </TouchableOpacity>

        {/* Option 3: Guest Explore */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.guestButton}
          onPress={handleGuestExplore}
        >
          <Text style={styles.guestText}>{t('purpose.guestExplore')}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primaryDark} />
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    ...typography.h3,
    color: colors.primaryDark,
  },
  heading: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subheading: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  purposeCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.h2,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  cardDesc: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  cardFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.sm,
  },
  featureText: {
    ...typography.captionBold,
    color: colors.textSecondary,
    flex: 1,
  },
  guestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: 4,
    marginTop: spacing.sm,
  },
  guestText: {
    ...typography.button,
    color: colors.primaryDark,
  },
});
