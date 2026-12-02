import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { FormField } from '../../src/components/FormField';
import { TextInput } from '../../src/components/TextInput';
import { PasswordInput } from '../../src/components/PasswordInput';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { register, selectedIntent } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'ta'>('en');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    setErrorMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!fullName.trim() || !normalizedEmail || !phone.trim() || !city.trim() || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters with a letter and a number.');
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage('Please accept the Animal Welfare & Responsible Rehoming terms.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      city: city.trim(),
      password,
      preferredLanguage,
    });
    setIsSubmitting(false);

    if (result.success) {
      if (selectedIntent === 'rehome') {
        router.replace('/(tabs)/add-pet');
      } else {
        router.replace('/(tabs)');
      }
      return;
    }

    if (result.timedOut) {
      setErrorMessage(
        'Registration is taking longer than expected. Please wait a moment, then use Log In with the same email and password before trying to register again.'
      );
      return;
    }

    if (result.status === 409) {
      setErrorMessage('An account with this email already exists. Please log in instead.');
      return;
    }

    if (result.status === 400) {
      setErrorMessage(result.message || 'Please check your registration details and try again.');
      return;
    }

    if (result.status && result.status >= 500) {
      setErrorMessage('The server is temporarily unavailable. Please try again in a moment.');
      return;
    }

    setErrorMessage(result.message || 'Registration failed. Please check your connection and try again.');
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>Create Your Account</Text>
            <Text style={styles.subtitle}>
              Join the responsible pet adoption and rehoming community.
            </Text>
          </View>

          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Form Fields */}
          <FormField label="Full Name" required>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Priyan Sharma"
              autoCapitalize="words"
            />
          </FormField>

          <FormField label="Email Address" required>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="e.g. priyan@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </FormField>

          <FormField label="Phone Number" required>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g. +91 9876543210"
              keyboardType="phone-pad"
            />
          </FormField>

          <FormField label="City / Location" required>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="e.g. Chennai, Coimbatore, Madurai"
            />
          </FormField>

          {/* Preferred Language selector */}
          <FormField label="Preferred Language">
            <View style={styles.langSelectorRow}>
              <TouchableOpacity
                style={[
                  styles.langOption,
                  preferredLanguage === 'en' && styles.langOptionSelected,
                ]}
                onPress={() => setPreferredLanguage('en')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={preferredLanguage === 'en' ? 'radio-button-on' : 'radio-button-off'}
                  size={16}
                  color={preferredLanguage === 'en' ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.langOptionText,
                    preferredLanguage === 'en' && styles.langOptionTextSelected,
                  ]}
                >
                  English
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.langOption,
                  preferredLanguage === 'ta' && styles.langOptionSelected,
                ]}
                onPress={() => setPreferredLanguage('ta')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={preferredLanguage === 'ta' ? 'radio-button-on' : 'radio-button-off'}
                  size={16}
                  color={preferredLanguage === 'ta' ? colors.primary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.langOptionText,
                    preferredLanguage === 'ta' && styles.langOptionTextSelected,
                  ]}
                >
                  தமிழ் (Tamil)
                </Text>
              </TouchableOpacity>
            </View>
          </FormField>

          <FormField label="Password" required>
            <PasswordInput
              value={password}
              onChangeText={setPassword}
              placeholder="Min 6 chars, 1 letter, 1 number"
            />
          </FormField>

          <FormField label="Confirm Password" required>
            <PasswordInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your password"
            />
          </FormField>

          {/* Terms & Responsible Pledge Checkbox */}
          <TouchableOpacity
            style={styles.termsRow}
            activeOpacity={0.8}
            onPress={() => setAgreedToTerms((prev) => !prev)}
          >
            <Ionicons
              name={agreedToTerms ? 'checkbox' : 'square-outline'}
              size={22}
              color={agreedToTerms ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.termsText}>
              I accept the <Text style={styles.termsLink}>Responsible Adoption Rules</Text> and confirm pets are not products for sale.
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            title="Create Account"
            onPress={handleRegister}
            loading={isSubmitting}
            style={styles.registerBtn}
          />

          {/* Switch to Login */}
          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>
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
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
  },
  titleSection: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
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
    marginBottom: spacing.lg,
  },
  errorBannerText: {
    ...typography.captionBold,
    color: colors.error,
    flex: 1,
  },
  langSelectorRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  langOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  langOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  langOptionText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  langOptionTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  termsText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: '600',
  },
  registerBtn: {
    marginVertical: spacing.md,
  },
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  loginPrompt: {
    ...typography.body,
    color: colors.textSecondary,
  },
  loginLink: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
  },
});
