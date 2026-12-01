import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '../src/components/ScreenContainer';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { colors } from '../src/theme/colors';
import { typography } from '../src/theme/typography';
import { spacing, borderRadius } from '../src/theme/spacing';

interface Slide {
  id: string;
  titleKey: string;
  descKey: string;
  icon: keyof typeof Ionicons.glyphMap;
  imageUrl: string;
  tag: string;
}

const ONBOARDING_SLIDES: Slide[] = [
  {
    id: '1',
    titleKey: 'onboarding.slide1Title',
    descKey: 'onboarding.slide1Desc',
    icon: 'home',
    imageUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80',
    tag: 'Loving Homes',
  },
  {
    id: '2',
    titleKey: 'onboarding.slide2Title',
    descKey: 'onboarding.slide2Desc',
    icon: 'heart',
    imageUrl: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80',
    tag: 'Responsible Rehoming',
  },
  {
    id: '3',
    titleKey: 'onboarding.slide3Title',
    descKey: 'onboarding.slide3Desc',
    icon: 'shield-checkmark',
    imageUrl: 'https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?auto=format&fit=crop&w=800&q=80',
    tag: 'Animal Welfare First',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const imageWidth = Math.min(width - spacing.xl * 2, 420);

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(nextLang);
  };

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace('/choose-purpose');
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSkip = () => {
    router.replace('/choose-purpose');
  };

  const currentSlide = ONBOARDING_SLIDES[currentIndex];

  return (
    <ScreenContainer withBottomInset>
      {/* Header controls: Language selector and Skip */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
          <Ionicons name="globe-outline" size={16} color={colors.primaryDark} />
          <Text style={styles.langText}>{i18n.language === 'en' ? 'தமிழ்' : 'English'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSkip} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.skipText}>{t('common.skip')}</Text>
        </TouchableOpacity>
      </View>

      {/* Main Slide Illustration and Image */}
      <ScrollView
        style={styles.slideScroll}
        contentContainerStyle={styles.slideContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.imageCard, { width: imageWidth }]}>
          <Image
            source={{ uri: currentSlide.imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={350}
          />
          <View style={styles.tagBadge}>
            <Ionicons name={currentSlide.icon} size={14} color={colors.primaryDark} />
            <Text style={styles.tagText}>{currentSlide.tag}</Text>
          </View>
        </View>

        {/* Slide Indicators */}
        <View style={styles.indicatorContainer}>
          {ONBOARDING_SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                currentIndex === index ? styles.indicatorActive : styles.indicatorInactive,
              ]}
            />
          ))}
        </View>

        {/* Typography */}
        <Text style={styles.title}>{t(currentSlide.titleKey)}</Text>
        <Text style={styles.description}>{t(currentSlide.descKey)}</Text>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={styles.bottomBar}>
        {currentIndex > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        <PrimaryButton
          title={
            currentIndex === ONBOARDING_SLIDES.length - 1
              ? t('common.getStarted')
              : t('common.next')
          }
          onPress={handleNext}
          style={styles.nextButton}
          icon={
            <Ionicons
              name={currentIndex === ONBOARDING_SLIDES.length - 1 ? 'checkmark' : 'arrow-forward'}
              size={18}
              color={colors.white}
            />
          }
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  langButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  langText: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  skipText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  slideScroll: {
    flex: 1,
  },
  slideContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  imageCard: {
    maxWidth: 420,
    aspectRatio: 1.4,
    borderRadius: borderRadius.xxl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 2,
    borderColor: colors.border,
    position: 'relative',
    marginBottom: spacing.lg,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  tagBadge: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tagText: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  indicatorContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.lg,
  },
  indicator: {
    height: 6,
    borderRadius: 3,
  },
  indicatorActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  indicatorInactive: {
    width: 8,
    backgroundColor: colors.border,
  },
  title: {
    ...typography.h2,
    color: colors.primaryDark,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.xs,
  },
  bottomBar: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
  },
  nextButton: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
});
