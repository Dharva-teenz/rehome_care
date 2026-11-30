import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { FormField } from '../../src/components/FormField';
import { TextInput } from '../../src/components/TextInput';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { ImageUploader, UploadedImage } from '../../src/components/ImageUploader';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

const TOTAL_STEPS = 5;

const SPECIES_OPTIONS = [
  { key: 'dog', label: 'Dog', icon: 'paw-outline' },
  { key: 'cat', label: 'Cat', icon: 'heart-outline' },
  { key: 'rabbit', label: 'Rabbit', icon: 'leaf-outline' },
  { key: 'bird', label: 'Bird', icon: 'airplane-outline' },
  { key: 'other', label: 'Other', icon: 'apps-outline' },
];

const SIZE_OPTIONS = [
  { key: 'small', label: 'Small (< 10kg)' },
  { key: 'medium', label: 'Medium (10 - 25kg)' },
  { key: 'large', label: 'Large (25 - 45kg)' },
  { key: 'extra_large', label: 'Extra Large (45kg+)' },
];

const TEMPERAMENT_TAGS = [
  'Friendly',
  'Playful',
  'Gentle',
  'Good with Kids',
  'Good with Dogs',
  'Good with Cats',
  'House Trained',
  'Litter Trained',
  'High Energy',
  'Calm & Quiet',
  'Needs Patient Owner',
];

export default function AddPetScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Step 1: Photos
  const [images, setImages] = useState<UploadedImage[]>([
    {
      url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
      isPrimary: true,
    },
  ]);

  // Step 2: Basic Info
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'dog' | 'cat' | 'rabbit' | 'bird' | 'other'>('dog');
  const [breed, setBreed] = useState('');
  const [ageYears, setAgeYears] = useState('1');
  const [ageMonths, setAgeMonths] = useState('0');
  const [gender, setGender] = useState<'male' | 'female' | 'unknown'>('male');
  const [size, setSize] = useState<'small' | 'medium' | 'large' | 'extra_large'>('medium');
  const [description, setDescription] = useState('');

  // Step 3: Health Info
  const [isVaccinated, setIsVaccinated] = useState(true);
  const [vaccinationDetails, setVaccinationDetails] = useState('');
  const [isSterilized, setIsSterilized] = useState(false);
  const [medicalConditions, setMedicalConditions] = useState('');
  const [specialCareNeeds, setSpecialCareNeeds] = useState('');
  const [selectedTemperaments, setSelectedTemperaments] = useState<string[]>([
    'Friendly',
    'Good with Kids',
  ]);

  // Step 4: Rehoming Info
  const [city, setCity] = useState(user?.city || 'Chennai');
  const [generalArea, setGeneralArea] = useState('');
  const [rehomingReason, setRehomingReason] = useState('');
  const [urgency, setUrgency] = useState<'low' | 'medium' | 'high'>('medium');

  // Step 5: Declaration Confirmation
  const [ownershipConfirmed, setOwnershipConfirmed] = useState(false);
  const [rulesAccepted, setRulesAccepted] = useState(false);

  // If user is guest, prompt authentication
  if (!user) {
    return (
      <ScreenContainer>
        <AppHeader title="Add Pet for Rehoming" subtitle="Ethical & safe pet rehoming" />
        <View style={styles.authRequiredContainer}>
          <View style={styles.authIconCircle}>
            <Ionicons name="lock-closed-outline" size={36} color={colors.primary} />
          </View>
          <Text style={styles.authRequiredTitle}>Sign In to Rehome a Pet</Text>
          <Text style={styles.authRequiredDesc}>
            To protect animal welfare and maintain verified accountability, you must be signed in to submit a pet for adoption.
          </Text>
          <PrimaryButton
            title="Log In / Register"
            onPress={() => router.push('/(auth)/login')}
            style={styles.authActionBtn}
          />
        </View>
      </ScreenContainer>
    );
  }

  const toggleTemperament = (tag: string) => {
    setSelectedTemperaments((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const validateStep = (step: number): boolean => {
    setErrorMessage('');
    if (step === 1) {
      if (images.length === 0) {
        setErrorMessage('Please add at least one photo of the pet.');
        return false;
      }
    } else if (step === 2) {
      if (!name.trim()) {
        setErrorMessage('Please enter your pet’s name.');
        return false;
      }
      if (!description.trim() || description.length < 10) {
        setErrorMessage('Please provide a description (minimum 10 characters).');
        return false;
      }
    } else if (step === 4) {
      if (!city.trim() || !generalArea.trim()) {
        setErrorMessage('Please specify city and general area.');
        return false;
      }
      if (!rehomingReason.trim() || rehomingReason.length < 5) {
        setErrorMessage('Please describe the reason for rehoming.');
        return false;
      }
    } else if (step === 5) {
      if (!ownershipConfirmed || !rulesAccepted) {
        setErrorMessage('Please confirm legal authority and accept rehoming rules.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
    }
  };

  const handleBack = () => {
    setErrorMessage('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (isDraft = false) => {
    if (!isDraft && !validateStep(5)) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const payload = {
      name: name.trim(),
      species,
      breed: breed.trim() || 'Mixed Breed',
      ageYears: parseInt(ageYears || '0', 10),
      ageMonths: parseInt(ageMonths || '0', 10),
      gender,
      size,
      description: description.trim(),
      images,
      city: city.trim(),
      generalArea: generalArea.trim(),
      healthDetails: {
        isVaccinated,
        vaccinationDetails: vaccinationDetails.trim(),
        isSterilized,
        medicalConditions: medicalConditions.trim(),
        specialCareNeeds: specialCareNeeds.trim(),
      },
      temperament: selectedTemperaments,
      rehomingReason: rehomingReason.trim(),
      urgency,
      isDraft,
    };

    const res = await apiRequest('/pets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (res.success) {
      Alert.alert(
        isDraft ? 'Draft Saved' : 'Submitted for Moderation',
        isDraft
          ? 'Your listing has been saved as a draft. You can complete it anytime.'
          : 'Thank you for rehoming responsibly. Our moderation team will review the listing shortly to safeguard animal welfare.',
        [
          {
            text: 'View My Listings',
            onPress: () => router.push('/owner/my-listings'),
          },
        ]
      );
    } else {
      setErrorMessage(res.message || 'Failed to submit pet. Please check inputs.');
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Add Pet for Rehoming"
        subtitle={`Step ${currentStep} of ${TOTAL_STEPS}`}
        onBack={currentStep > 1 ? handleBack : undefined}
      />

      {/* Step Indicator Progress Bar */}
      <View style={styles.stepBarContainer}>
        {Array.from({ length: TOTAL_STEPS }).map((_, index) => (
          <View
            key={`step-${index}`}
            style={[
              styles.stepIndicator,
              index + 1 <= currentStep ? styles.stepIndicatorActive : styles.stepIndicatorInactive,
            ]}
          />
        ))}
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* STEP 1: PHOTOS */}
          {currentStep === 1 && (
            <View>
              <Text style={styles.stepTitle}>Step 1: Pet Photos</Text>
              <ImageUploader images={images} onChange={setImages} />
            </View>
          )}

          {/* STEP 2: BASIC INFO */}
          {currentStep === 2 && (
            <View>
              <Text style={styles.stepTitle}>Step 2: Basic Information</Text>

              <FormField label="Pet Name" required>
                <TextInput value={name} onChangeText={setName} placeholder="e.g. Leo" />
              </FormField>

              <FormField label="Species" required>
                <View style={styles.speciesRow}>
                  {SPECIES_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      style={[
                        styles.speciesChip,
                        species === opt.key && styles.speciesChipSelected,
                      ]}
                      onPress={() => setSpecies(opt.key as any)}
                    >
                      <Ionicons
                        name={opt.icon as any}
                        size={16}
                        color={species === opt.key ? colors.white : colors.primaryDark}
                      />
                      <Text
                        style={[
                          styles.speciesText,
                          species === opt.key && styles.speciesTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </FormField>

              <FormField label="Breed">
                <TextInput
                  value={breed}
                  onChangeText={setBreed}
                  placeholder="e.g. Labrador Mix (or leave as Mixed)"
                />
              </FormField>

              <View style={styles.twoCol}>
                <FormField label="Age (Years)" style={{ flex: 1 }}>
                  <TextInput
                    value={ageYears}
                    onChangeText={setAgeYears}
                    keyboardType="number-pad"
                    placeholder="0"
                  />
                </FormField>
                <FormField label="Age (Months)" style={{ flex: 1 }}>
                  <TextInput
                    value={ageMonths}
                    onChangeText={setAgeMonths}
                    keyboardType="number-pad"
                    placeholder="0 - 11"
                  />
                </FormField>
              </View>

              <FormField label="Gender" required>
                <View style={styles.choiceRow}>
                  {(['male', 'female'] as const).map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={[styles.choiceBtn, gender === g && styles.choiceBtnSelected]}
                      onPress={() => setGender(g)}
                    >
                      <Ionicons
                        name={g === 'male' ? 'male' : 'female'}
                        size={16}
                        color={gender === g ? colors.primaryDark : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.choiceText,
                          gender === g && styles.choiceTextSelected,
                        ]}
                      >
                        {g === 'male' ? 'Male' : 'Female'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </FormField>

              <FormField label="Pet Size" required>
                <View style={styles.sizeCol}>
                  {SIZE_OPTIONS.map((sz) => (
                    <TouchableOpacity
                      key={sz.key}
                      style={[styles.sizeOption, size === sz.key && styles.sizeOptionSelected]}
                      onPress={() => setSize(sz.key as any)}
                    >
                      <Ionicons
                        name={size === sz.key ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={size === sz.key ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.sizeText,
                          size === sz.key && styles.sizeTextSelected,
                        ]}
                      >
                        {sz.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </FormField>

              <FormField label="Pet Description & Personality" required>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Tell adopters about their habits, favorite games, and daily routine..."
                  multiline
                  numberOfLines={4}
                  style={styles.textArea}
                />
              </FormField>
            </View>
          )}

          {/* STEP 3: HEALTH & TEMPERAMENT */}
          {currentStep === 3 && (
            <View>
              <Text style={styles.stepTitle}>Step 3: Health & Temperament</Text>

              {/* Vaccination Toggle */}
              <TouchableOpacity
                style={styles.toggleCard}
                activeOpacity={0.8}
                onPress={() => setIsVaccinated((prev) => !prev)}
              >
                <View style={styles.toggleLeft}>
                  <Ionicons
                    name={isVaccinated ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={isVaccinated ? colors.success : colors.textSecondary}
                  />
                  <View>
                    <Text style={styles.toggleTitle}>Vaccinations Up to Date</Text>
                    <Text style={styles.toggleDesc}>Has the pet received core vaccinations?</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {isVaccinated && (
                <FormField label="Vaccination Details">
                  <TextInput
                    value={vaccinationDetails}
                    onChangeText={setVaccinationDetails}
                    placeholder="e.g. Anti-rabies, DHPP valid until Dec 2027"
                  />
                </FormField>
              )}

              {/* Sterilization Toggle */}
              <TouchableOpacity
                style={styles.toggleCard}
                activeOpacity={0.8}
                onPress={() => setIsSterilized((prev) => !prev)}
              >
                <View style={styles.toggleLeft}>
                  <Ionicons
                    name={isSterilized ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={isSterilized ? colors.success : colors.textSecondary}
                  />
                  <View>
                    <Text style={styles.toggleTitle}>Neutered / Spayed</Text>
                    <Text style={styles.toggleDesc}>Has sterilization surgery been performed?</Text>
                  </View>
                </View>
              </TouchableOpacity>

              <FormField label="Medical Conditions (if any)">
                <TextInput
                  value={medicalConditions}
                  onChangeText={setMedicalConditions}
                  placeholder="e.g. None or mild skin allergies"
                />
              </FormField>

              <FormField label="Special Care or Dietary Needs">
                <TextInput
                  value={specialCareNeeds}
                  onChangeText={setSpecialCareNeeds}
                  placeholder="e.g. Hypoallergenic diet, needs leash training"
                />
              </FormField>

              <FormField label="Temperament Traits">
                <View style={styles.tagWrap}>
                  {TEMPERAMENT_TAGS.map((tag) => {
                    const isSelected = selectedTemperaments.includes(tag);
                    return (
                      <TouchableOpacity
                        key={tag}
                        style={[styles.tagPill, isSelected && styles.tagPillSelected]}
                        onPress={() => toggleTemperament(tag)}
                      >
                        <Text
                          style={[styles.tagPillText, isSelected && styles.tagPillTextSelected]}
                        >
                          {tag}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </FormField>
            </View>
          )}

          {/* STEP 4: REHOMING DETAILS */}
          {currentStep === 4 && (
            <View>
              <Text style={styles.stepTitle}>Step 4: Location & Rehoming Reason</Text>

              <FormField label="City" required>
                <TextInput value={city} onChangeText={setCity} placeholder="e.g. Chennai" />
              </FormField>

              <FormField label="General Area / Locality" required>
                <TextInput
                  value={generalArea}
                  onChangeText={setGeneralArea}
                  placeholder="e.g. Adyar, Anna Nagar, T. Nagar (No private address)"
                />
              </FormField>

              <FormField label="Reason for Rehoming" required>
                <TextInput
                  value={rehomingReason}
                  onChangeText={setRehomingReason}
                  placeholder="e.g. Relocating overseas, family allergy..."
                  multiline
                  numberOfLines={3}
                  style={styles.textArea}
                />
              </FormField>

              <FormField label="Rehoming Urgency">
                <View style={styles.choiceRow}>
                  {(['low', 'medium', 'high'] as const).map((urg) => (
                    <TouchableOpacity
                      key={urg}
                      style={[styles.choiceBtn, urgency === urg && styles.choiceBtnSelected]}
                      onPress={() => setUrgency(urg)}
                    >
                      <Text
                        style={[
                          styles.choiceText,
                          urgency === urg && styles.choiceTextSelected,
                        ]}
                      >
                        {urg.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </FormField>
            </View>
          )}

          {/* STEP 5: REVIEW & SUBMIT */}
          {currentStep === 5 && (
            <View>
              <Text style={styles.stepTitle}>Step 5: Review & Submit</Text>

              {/* Summary Card */}
              <View style={[styles.summaryCard, shadows.card]}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Pet Name:</Text>
                  <Text style={styles.summaryVal}>{name || 'Unnamed'}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Species & Breed:</Text>
                  <Text style={styles.summaryVal}>{species.toUpperCase()} • {breed || 'Mixed'}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Location:</Text>
                  <Text style={styles.summaryVal}>{generalArea}, {city}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Health:</Text>
                  <Text style={styles.summaryVal}>
                    {isVaccinated ? 'Vaccinated' : 'Unvaccinated'} •{' '}
                    {isSterilized ? 'Neutered' : 'Not neutered'}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Photos:</Text>
                  <Text style={styles.summaryVal}>{images.length} photos attached</Text>
                </View>
              </View>

              {/* Declarations */}
              <TouchableOpacity
                style={styles.termsCheckbox}
                activeOpacity={0.8}
                onPress={() => setOwnershipConfirmed((prev) => !prev)}
              >
                <Ionicons
                  name={ownershipConfirmed ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={ownershipConfirmed ? colors.primary : colors.textSecondary}
                />
                <Text style={styles.termsText}>
                  I confirm that I am the legal guardian/caregiver with authority to rehome this pet.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.termsCheckbox}
                activeOpacity={0.8}
                onPress={() => setRulesAccepted((prev) => !prev)}
              >
                <Ionicons
                  name={rulesAccepted ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={rulesAccepted ? colors.primary : colors.textSecondary}
                />
                <Text style={styles.termsText}>
                  I confirm that this rehoming is 100% free with zero commercial sales, and agree to our safe adoption policies.
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionsBar}>
            {currentStep < TOTAL_STEPS ? (
              <PrimaryButton title="Next Step" onPress={handleNext} style={{ flex: 1 }} />
            ) : (
              <View style={styles.submitActionsCol}>
                <PrimaryButton
                  title="Submit for Moderation"
                  onPress={() => handleSubmit(false)}
                  loading={isSubmitting}
                  style={{ width: '100%', marginBottom: spacing.sm }}
                />
                <SecondaryButton
                  title="Save as Draft"
                  onPress={() => handleSubmit(true)}
                  disabled={isSubmitting}
                  style={{ width: '100%' }}
                />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stepBarContainer: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  stepIndicator: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  stepIndicatorActive: {
    backgroundColor: colors.primary,
  },
  stepIndicatorInactive: {
    backgroundColor: colors.border,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  stepTitle: {
    ...typography.h2,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorSoft,
    borderWidth: 1,
    borderColor: '#F8D7DA',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    ...typography.captionBold,
    color: colors.error,
    flex: 1,
  },
  speciesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  speciesChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  speciesChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  speciesText: {
    ...typography.bodyMedium,
    color: colors.primaryDark,
  },
  speciesTextSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  choiceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 44,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  choiceBtnSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  choiceText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  choiceTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  sizeCol: {
    gap: spacing.sm,
  },
  sizeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  sizeOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  sizeText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  sizeTextSelected: {
    fontWeight: '700',
    color: colors.primaryDark,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  toggleCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  toggleTitle: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  toggleDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tagPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagPillSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  tagPillText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  tagPillTextSelected: {
    color: colors.success,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  summaryVal: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  termsCheckbox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  termsText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  actionsBar: {
    marginTop: spacing.lg,
  },
  submitActionsCol: {
    width: '100%',
  },
  authRequiredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  authIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  authRequiredTitle: {
    ...typography.h2,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  authRequiredDesc: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  authActionBtn: {
    width: '100%',
  },
});
