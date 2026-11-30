import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../../src/components/ScreenContainer';
import { AppHeader } from '../../../src/components/AppHeader';
import { FormField } from '../../../src/components/FormField';
import { TextInput } from '../../../src/components/TextInput';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { apiRequest } from '../../../src/services/api';
import { useAuth } from '../../../src/context/AuthContext';
import { colors } from '../../../src/theme/colors';
import { typography } from '../../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../../src/theme/spacing';

const HOME_TYPES = [
  { key: 'apartment', label: 'Apartment' },
  { key: 'independent_house', label: 'Independent House' },
  { key: 'farmhouse', label: 'Farmhouse / Villa' },
  { key: 'other', label: 'Other' },
];

export default function ApplyAdoptionScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { user } = useAuth();

  const [introduction, setIntroduction] = useState('');
  const [homeType, setHomeType] = useState<'apartment' | 'independent_house' | 'farmhouse' | 'other'>('apartment');
  const [isOwnOrRent, setIsOwnOrRent] = useState<'own' | 'rent'>('own');
  const [hasOutdoorSpace, setHasOutdoorSpace] = useState(true);
  const [experience, setExperience] = useState('');
  const [adultsCount, setAdultsCount] = useState('2');
  const [childrenCount, setChildrenCount] = useState('0');
  const [allMembersAgree, setAllMembersAgree] = useState(true);
  const [otherPetsInHome, setOtherPetsInHome] = useState('None');
  const [dailyHoursAvailable, setDailyHoursAvailable] = useState('4');
  const [careArrangementWhenAway, setCareArrangementWhenAway] = useState('');
  const [reasonForAdoption, setReasonForAdoption] = useState('');
  const [agreementToTerms, setAgreementToTerms] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async () => {
    setErrorMessage('');

    if (!introduction.trim() || introduction.length < 10) {
      setErrorMessage('Please introduce yourself and your family (min 10 characters).');
      return;
    }

    if (!experience.trim() || experience.length < 5) {
      setErrorMessage('Please share your previous experience caring for pets.');
      return;
    }

    if (!allMembersAgree) {
      setErrorMessage('All household members must be in agreement to welcome the pet.');
      return;
    }

    if (!careArrangementWhenAway.trim()) {
      setErrorMessage('Please specify your care arrangement when you travel or are away.');
      return;
    }

    if (!reasonForAdoption.trim() || reasonForAdoption.length < 10) {
      setErrorMessage('Please explain why you wish to adopt this pet (min 10 characters).');
      return;
    }

    if (!agreementToTerms) {
      setErrorMessage('Please accept the Responsible Adoption pledge.');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      introduction: introduction.trim(),
      livingSituation: {
        homeType,
        isOwnOrRent,
        hasOutdoorSpace,
      },
      experience: experience.trim(),
      householdDetails: {
        adultsCount: parseInt(adultsCount || '1', 10),
        childrenCount: parseInt(childrenCount || '0', 10),
        allMembersAgree,
        otherPetsInHome: otherPetsInHome.trim() || 'None',
      },
      careCommitment: {
        dailyHoursAvailable: parseInt(dailyHoursAvailable || '2', 10),
        careArrangementWhenAway: careArrangementWhenAway.trim(),
      },
      reasonForAdoption: reasonForAdoption.trim(),
      agreementToTerms,
    };

    const res = await apiRequest(`/pets/${petId}/applications`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (res.success) {
      Alert.alert(
        'Application Submitted',
        'Your adoption application has been submitted to the pet owner for review. You can track status updates under Requests.',
        [
          {
            text: 'Track Applications',
            onPress: () => router.replace('/(tabs)/requests'),
          },
        ]
      );
    } else {
      setErrorMessage(res.message || 'Failed to submit application. Please try again.');
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader title="Adoption Application" subtitle="Apply to give this pet a forever home" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Safety Reminder Banner */}
          <View style={styles.bannerNotice}>
            <Ionicons name="heart" size={20} color={colors.primary} />
            <Text style={styles.bannerText}>
              Adoption with ReHome Care is always 100% free. This application helps the owner ensure their companion enters a safe, prepared household.
            </Text>
          </View>

          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Section 1: Intro */}
          <Text style={styles.sectionHeader}>1. Tell the Owner About Yourself</Text>
          <FormField label="Introduction & Household Overview" required>
            <TextInput
              value={introduction}
              onChangeText={setIntroduction}
              placeholder="Tell the owner who you are, your family, your daily routine, and work schedule..."
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />
          </FormField>

          {/* Section 2: Housing & Living Environment */}
          <Text style={styles.sectionHeader}>2. Living Environment</Text>
          <FormField label="Type of Home" required>
            <View style={styles.choiceGrid}>
              {HOME_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.choicePill, homeType === t.key && styles.choicePillSelected]}
                  onPress={() => setHomeType(t.key as any)}
                >
                  <Text
                    style={[styles.choiceText, homeType === t.key && styles.choiceTextSelected]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </FormField>

          <View style={styles.twoCol}>
            <FormField label="Ownership" style={{ flex: 1 }}>
              <View style={styles.row}>
                {(['own', 'rent'] as const).map((o) => (
                  <TouchableOpacity
                    key={o}
                    style={[styles.choicePill, isOwnOrRent === o && styles.choicePillSelected, { flex: 1 }]}
                    onPress={() => setIsOwnOrRent(o)}
                  >
                    <Text style={[styles.choiceText, isOwnOrRent === o && styles.choiceTextSelected]}>
                      {o === 'own' ? 'Own' : 'Rent'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </FormField>

            <FormField label="Outdoor Space" style={{ flex: 1 }}>
              <TouchableOpacity
                style={[styles.choicePill, hasOutdoorSpace && styles.choicePillSelected]}
                onPress={() => setHasOutdoorSpace((prev) => !prev)}
              >
                <Text style={[styles.choiceText, hasOutdoorSpace && styles.choiceTextSelected]}>
                  {hasOutdoorSpace ? 'Yard / Balcony: Yes' : 'No Garden'}
                </Text>
              </TouchableOpacity>
            </FormField>
          </View>

          {/* Section 3: Experience & Household */}
          <Text style={styles.sectionHeader}>3. Pet Care Experience</Text>
          <FormField label="Prior Pet Experience" required>
            <TextInput
              value={experience}
              onChangeText={setExperience}
              placeholder="Describe pets you have raised, breeds, or training knowledge..."
              multiline
              numberOfLines={3}
              style={styles.textArea}
            />
          </FormField>

          <View style={styles.twoCol}>
            <FormField label="Adults in Home" style={{ flex: 1 }}>
              <TextInput
                value={adultsCount}
                onChangeText={setAdultsCount}
                keyboardType="number-pad"
              />
            </FormField>
            <FormField label="Children in Home" style={{ flex: 1 }}>
              <TextInput
                value={childrenCount}
                onChangeText={setChildrenCount}
                keyboardType="number-pad"
              />
            </FormField>
          </View>

          <FormField label="Other Pets Currently in Home">
            <TextInput
              value={otherPetsInHome}
              onChangeText={setOtherPetsInHome}
              placeholder="e.g. None or 1 vaccinated friendly Indie dog"
            />
          </FormField>

          {/* Agreement Checkbox */}
          <TouchableOpacity
            style={styles.checkRow}
            activeOpacity={0.8}
            onPress={() => setAllMembersAgree((prev) => !prev)}
          >
            <Ionicons
              name={allMembersAgree ? 'checkbox' : 'square-outline'}
              size={22}
              color={allMembersAgree ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkText}>
              All members of my household are aware and agree to welcoming this companion.
            </Text>
          </TouchableOpacity>

          {/* Section 4: Care Commitment */}
          <Text style={styles.sectionHeader}>4. Care & Time Commitment</Text>
          <FormField label="Daily Hours Available for Pet Attention" required>
            <TextInput
              value={dailyHoursAvailable}
              onChangeText={setDailyHoursAvailable}
              keyboardType="number-pad"
              placeholder="e.g. 4"
            />
          </FormField>

          <FormField label="Care Plan When Away / Traveling" required>
            <TextInput
              value={careArrangementWhenAway}
              onChangeText={setCareArrangementWhenAway}
              placeholder="e.g. Family stays home, or trusted pet-sitter"
            />
          </FormField>

          <FormField label="Why Do You Wish to Adopt This Pet?" required>
            <TextInput
              value={reasonForAdoption}
              onChangeText={setReasonForAdoption}
              placeholder="Share what drew you to this pet and the life you envision together..."
              multiline
              numberOfLines={3}
              style={styles.textArea}
            />
          </FormField>

          {/* Final Pledge */}
          <TouchableOpacity
            style={styles.checkRow}
            activeOpacity={0.8}
            onPress={() => setAgreementToTerms((prev) => !prev)}
          >
            <Ionicons
              name={agreementToTerms ? 'checkbox' : 'square-outline'}
              size={22}
              color={agreementToTerms ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkText}>
              I agree to provide lifelong medical care, protection, and responsible companionship, and will never sell or abandon this pet.
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            title="Submit Adoption Application"
            onPress={handleSubmit}
            loading={isSubmitting}
            style={styles.submitBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
  },
  bannerNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: {
    ...typography.caption,
    color: colors.primaryDark,
    flex: 1,
    lineHeight: 18,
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
  sectionHeader: {
    ...typography.h3,
    color: colors.primaryDark,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  textArea: {
    height: 85,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  choiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  choicePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choicePillSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  choiceText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  choiceTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  checkText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  submitBtn: {
    marginTop: spacing.lg,
  },
});
