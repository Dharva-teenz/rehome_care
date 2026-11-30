import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { SearchBar } from '../../src/components/SearchBar';
import { CategoryChip } from '../../src/components/CategoryChip';
import { PetCard } from '../../src/components/PetCard';
import { DEMO_SEED_PETS, PetListingItem } from '../../src/constants/seedPets';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { key: 'all', labelKey: 'home.catAll', icon: 'apps-outline' },
  { key: 'dog', labelKey: 'home.catDogs', icon: 'paw-outline' },
  { key: 'cat', labelKey: 'home.catCats', icon: 'heart-outline' },
  { key: 'rabbit', labelKey: 'home.catRabbits', icon: 'leaf-outline' },
  { key: 'bird', labelKey: 'home.catBirds', icon: 'airplane-outline' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [favorites, setFavorites] = useState<string[]>(['demo-pet-1']);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredPets = DEMO_SEED_PETS.filter((pet) => {
    const matchesCategory =
      selectedCategory === 'all' || pet.species === selectedCategory;
    const matchesSearch =
      pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.generalArea.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const recentlyListed = filteredPets.slice(0, 3);
  const petsNearYou = filteredPets.slice(2);

  return (
    <ScreenContainer withTopInset={false}>
      {/* Top Header Row with Logo, City Selector, and Notification */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="paw" size={20} color={colors.white} />
          </View>
          <View>
            <Text style={styles.appName}>ReHome Care</Text>
            {/* City selector pill */}
            <TouchableOpacity style={styles.citySelector} activeOpacity={0.7}>
              <Ionicons name="location-sharp" size={12} color={colors.primary} />
              <Text style={styles.cityName}>{selectedCity}</Text>
              <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            activeOpacity={0.7}
            onPress={() => {
              const next = i18n.language === 'en' ? 'ta' : 'en';
              i18n.changeLanguage(next);
            }}
          >
            <Text style={styles.langPillText}>{i18n.language === 'en' ? 'TA' : 'EN'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={20} color={colors.primaryDark} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('common.search')}
            onFilterPress={() => router.push('/(tabs)/explore')}
          />
        </View>

        {/* Hero Banner: "Give Love. Find a Friend." */}
        <View style={[styles.heroCard, shadows.card]}>
          <View style={styles.heroTextCol}>
            <View style={styles.heroBadge}>
              <Ionicons name="heart" size={12} color="#E85D75" />
              <Text style={styles.heroBadgeText}>Adopt • Don't Shop</Text>
            </View>
            <Text style={styles.heroTitle}>{t('home.heroTitle')}</Text>
            <Text style={styles.heroSubtitle}>{t('home.heroSubtitle')}</Text>
            <TouchableOpacity
              style={styles.heroActionBtn}
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <Text style={styles.heroActionText}>Meet Pets</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.heroImageContainer}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80' }}
              style={styles.heroImage}
              contentFit="cover"
            />
          </View>
        </View>

        {/* Species Category Filter Chips */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map((cat) => (
            <CategoryChip
              key={cat.key}
              label={t(cat.labelKey)}
              isSelected={selectedCategory === cat.key}
              onPress={() => setSelectedCategory(cat.key)}
              icon={
                <Ionicons
                  name={cat.icon as any}
                  size={16}
                  color={selectedCategory === cat.key ? colors.white : colors.primaryDark}
                />
              }
            />
          ))}
        </ScrollView>

        {/* Responsible Adoption Notice Banner */}
        <View style={styles.guideBanner}>
          <View style={styles.guideIcon}>
            <Ionicons name="shield-checkmark" size={24} color={colors.success} />
          </View>
          <View style={styles.guideText}>
            <Text style={styles.guideTitle}>{t('home.responsibleGuide')}</Text>
            <Text style={styles.guideSubtitle}>{t('home.responsibleGuideDesc')}</Text>
          </View>
        </View>

        {/* Section: Recently Listed Pets */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.recentlyListed')}</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.seeAllText}>{t('common.seeAll')}</Text>
          </TouchableOpacity>
        </View>

        {recentlyListed.map((pet) => (
          <PetCard
            key={pet.id}
            pet={pet}
            isFavorite={favorites.includes(pet.id)}
            onFavoritePress={() => toggleFavorite(pet.id)}
            onPress={() => {
              router.push({ pathname: '/pets/[id]', params: { id: pet.id } });
            }}
          />
        ))}

        {/* Section: Pets Near You */}
        {petsNearYou.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('home.petsNearYou')}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.seeAllText}>{t('common.seeAll')}</Text>
              </TouchableOpacity>
            </View>

            {petsNearYou.map((pet) => (
              <PetCard
                key={`near-${pet.id}`}
                pet={pet}
                isFavorite={favorites.includes(pet.id)}
                onFavoritePress={() => toggleFavorite(pet.id)}
                onPress={() => {
                  router.push({ pathname: '/pets/[id]', params: { id: pet.id } });
                }}
              />
            ))}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: colors.background,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    ...typography.h3,
    color: colors.primaryDark,
  },
  citySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  cityName: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  langPillText: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  searchSection: {
    marginVertical: spacing.sm,
  },
  heroCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.xxl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  heroTextCol: {
    flex: 1,
    marginRight: spacing.sm,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  heroBadgeText: {
    ...typography.captionBold,
    color: colors.primaryDark,
    fontSize: 11,
  },
  heroTitle: {
    ...typography.h2,
    fontSize: 20,
    lineHeight: 25,
    color: colors.primaryDark,
    marginBottom: 4,
  },
  heroSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  heroActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  heroActionText: {
    ...typography.captionBold,
    color: colors.white,
  },
  heroImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.white,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  seeAllText: {
    ...typography.captionBold,
    color: colors.primary,
  },
  categoriesScroll: {
    paddingVertical: spacing.xs,
  },
  guideBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    padding: spacing.md,
    borderRadius: borderRadius.xl,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  guideIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideText: {
    flex: 1,
  },
  guideTitle: {
    ...typography.captionBold,
    color: colors.success,
    fontSize: 13,
  },
  guideSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
