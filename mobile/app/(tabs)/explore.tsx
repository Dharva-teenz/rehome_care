import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { SearchBar } from '../../src/components/SearchBar';
import { CategoryChip } from '../../src/components/CategoryChip';
import { PetCard } from '../../src/components/PetCard';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { DEMO_SEED_PETS, PetListingItem } from '../../src/constants/seedPets';
import { apiRequest } from '../../src/services/api';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

const SPECIES_OPTIONS = [
  { key: 'all', label: 'All Pets', icon: 'apps-outline' },
  { key: 'dog', label: 'Dogs', icon: 'paw-outline' },
  { key: 'cat', label: 'Cats', icon: 'heart-outline' },
  { key: 'rabbit', label: 'Rabbits', icon: 'leaf-outline' },
  { key: 'bird', label: 'Birds', icon: 'airplane-outline' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState('all');
  const [selectedGender, setSelectedGender] = useState<'all' | 'male' | 'female'>('all');
  const [selectedSize, setSelectedSize] = useState<'all' | 'small' | 'medium' | 'large'>('all');
  const [onlyVaccinated, setOnlyVaccinated] = useState(false);
  const [selectedCity, setSelectedCity] = useState('all');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isGridView, setIsGridView] = useState(false);
  const [pets, setPets] = useState<PetListingItem[]>(DEMO_SEED_PETS);
  const [favorites, setFavorites] = useState<string[]>(['demo-pet-1']);

  // Fetch from backend API, fallback to demo seed pets
  useEffect(() => {
    const fetchPets = async () => {
      const res = await apiRequest(`/pets?species=${selectedSpecies}&q=${searchQuery}`);
      if (res.success && res.data && res.data.length > 0) {
        const mapped = res.data.map((p: any) => ({
          id: p._id,
          name: p.name,
          species: p.species,
          breed: p.breed,
          ageYears: p.ageYears,
          ageMonths: p.ageMonths,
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
        }));
        setPets(mapped);
      } else {
        // Filter demo pets if backend is empty or offline
        setPets(DEMO_SEED_PETS);
      }
    };

    fetchPets();
  }, [selectedSpecies, searchQuery]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredPets = pets.filter((pet) => {
    const matchesSpecies = selectedSpecies === 'all' || pet.species === selectedSpecies;
    const matchesGender = selectedGender === 'all' || pet.gender === selectedGender;
    const matchesSize = selectedSize === 'all' || pet.size === selectedSize;
    const matchesVaccine = !onlyVaccinated || pet.isVaccinated;
    const matchesCity = selectedCity === 'all' || pet.city.toLowerCase() === selectedCity.toLowerCase();
    const matchesSearch =
      pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.generalArea.toLowerCase().includes(searchQuery.toLowerCase());

    return (
      matchesSpecies &&
      matchesGender &&
      matchesSize &&
      matchesVaccine &&
      matchesCity &&
      matchesSearch
    );
  });

  const resetFilters = () => {
    setSelectedSpecies('all');
    setSelectedGender('all');
    setSelectedSize('all');
    setOnlyVaccinated(false);
    setSelectedCity('all');
    setIsFilterModalVisible(false);
  };

  const activeFilterCount =
    (selectedGender !== 'all' ? 1 : 0) +
    (selectedSize !== 'all' ? 1 : 0) +
    (onlyVaccinated ? 1 : 0) +
    (selectedCity !== 'all' ? 1 : 0);

  return (
    <ScreenContainer>
      {/* Header & Search */}
      <View style={styles.topSection}>
        <Text style={styles.screenTitle}>Explore Pets</Text>
        <Text style={styles.screenSubtitle}>Find companions waiting for a loving home</Text>

        <View style={styles.searchRow}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search pets, breeds, locations..."
            onFilterPress={() => setIsFilterModalVisible(true)}
          />
        </View>

        {/* Species Horizontal Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.speciesScrollView}
          contentContainerStyle={styles.speciesScroll}
        >
          {SPECIES_OPTIONS.map((opt) => (
            <CategoryChip
              key={opt.key}
              label={opt.label}
              isSelected={selectedSpecies === opt.key}
              onPress={() => setSelectedSpecies(opt.key)}
              icon={
                <Ionicons
                  name={opt.icon as any}
                  size={16}
                  color={selectedSpecies === opt.key ? colors.white : colors.primaryDark}
                />
              }
            />
          ))}
        </ScrollView>

        {/* Results Bar */}
        <View style={styles.resultsBar}>
          <Text style={styles.resultsCount}>
            {filteredPets.length} {filteredPets.length === 1 ? 'pet' : 'pets'} available
          </Text>

          {activeFilterCount > 0 && (
            <TouchableOpacity style={styles.activeFilterPill} onPress={resetFilters}>
              <Text style={styles.activeFilterText}>{activeFilterCount} active filters</Text>
              <Ionicons name="close-circle" size={14} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Pet List */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredPets.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="search" size={36} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No Matching Pets Found</Text>
            <Text style={styles.emptySubtitle}>
              Try adjusting your species or location filters to see more loving companions.
            </Text>
            <SecondaryButton
              title="Clear All Filters"
              onPress={resetFilters}
              style={{ marginTop: spacing.md, width: '60%' }}
            />
          </View>
        ) : (
          filteredPets.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              isFavorite={favorites.includes(pet.id)}
              onFavoritePress={() => toggleFavorite(pet.id)}
              onPress={() => router.push({ pathname: '/pets/[id]', params: { id: pet.id } })}
            />
          ))
        )}
      </ScrollView>

      {/* Multi-facet Filter Modal */}
      <Modal
        visible={isFilterModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { paddingBottom: spacing.xl + insets.bottom }]}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filter Pets</Text>
              <TouchableOpacity onPress={() => setIsFilterModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.sheetScroll}>
              {/* Gender Filter */}
              <Text style={styles.filterSectionTitle}>Gender</Text>
              <View style={styles.filterChoiceRow}>
                {[
                  { key: 'all', label: 'All' },
                  { key: 'male', label: 'Male' },
                  { key: 'female', label: 'Female' },
                ].map((g) => (
                  <TouchableOpacity
                    key={g.key}
                    style={[
                      styles.filterBtn,
                      selectedGender === g.key && styles.filterBtnSelected,
                    ]}
                    onPress={() => setSelectedGender(g.key as any)}
                  >
                    <Text
                      style={[
                        styles.filterBtnText,
                        selectedGender === g.key && styles.filterBtnTextSelected,
                      ]}
                    >
                      {g.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Size Filter */}
              <Text style={styles.filterSectionTitle}>Pet Size</Text>
              <View style={styles.filterChoiceRow}>
                {[
                  { key: 'all', label: 'All Sizes' },
                  { key: 'small', label: 'Small' },
                  { key: 'medium', label: 'Medium' },
                  { key: 'large', label: 'Large' },
                ].map((sz) => (
                  <TouchableOpacity
                    key={sz.key}
                    style={[
                      styles.filterBtn,
                      selectedSize === sz.key && styles.filterBtnSelected,
                    ]}
                    onPress={() => setSelectedSize(sz.key as any)}
                  >
                    <Text
                      style={[
                        styles.filterBtnText,
                        selectedSize === sz.key && styles.filterBtnTextSelected,
                      ]}
                    >
                      {sz.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Vaccination Checkbox */}
              <TouchableOpacity
                style={styles.checkRow}
                activeOpacity={0.8}
                onPress={() => setOnlyVaccinated((prev) => !prev)}
              >
                <Ionicons
                  name={onlyVaccinated ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={onlyVaccinated ? colors.primary : colors.textSecondary}
                />
                <Text style={styles.checkText}>Show only vaccinated pets</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.sheetFooter}>
              <SecondaryButton
                title="Reset"
                onPress={resetFilters}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <PrimaryButton
                title="Apply Filters"
                onPress={() => setIsFilterModalVisible(false)}
                style={{ flex: 1.5 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  screenTitle: {
    ...typography.h1,
    color: colors.primaryDark,
  },
  screenSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  searchRow: {
    marginBottom: spacing.md,
  },
  speciesScrollView: {
    marginHorizontal: -spacing.lg,
    marginBottom: spacing.sm,
  },
  speciesScroll: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 32,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultsCount: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  activeFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  activeFilterText: {
    ...typography.captionBold,
    color: colors.primary,
    fontSize: 11,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl + spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 92, 145, 0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    maxHeight: '75%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: {
    ...typography.h2,
    color: colors.primaryDark,
  },
  sheetScroll: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  filterSectionTitle: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    fontWeight: '700',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  filterChoiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  filterBtnSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  filterBtnText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  filterBtnTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  checkText: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  sheetFooter: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
