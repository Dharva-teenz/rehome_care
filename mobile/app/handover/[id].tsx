import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

export default function HandoverConfirmationScreen() {
  const router = useRouter();
  const { id: applicationId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [handover, setHandover] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);

  // Safety Checklist Interactive State
  const [checklist, setChecklist] = useState({
    safeVenue: true,
    healthRecords: true,
    carrierOrLeash: true,
    identityVerified: false,
    nonCommercialPledge: true,
  });

  const toggleCheck = (key: keyof typeof checklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allChecklistAcknowledged = Object.values(checklist).every(Boolean);

  const fetchHandover = async () => {
    setLoading(true);
    // In our backend tests / routes: GET /api/pets/handovers/:id
    const res = await apiRequest(`/pets/handovers/${applicationId}`);
    if (res.success && res.data) {
      setHandover(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (applicationId) {
      fetchHandover();
    }
  }, [applicationId]);

  const handleConfirm = async () => {
    if (!allChecklistAcknowledged) {
      Alert.alert(
        'Checklist Required',
        'Please complete the mutual safety checklist before confirming adoption handover.'
      );
      return;
    }

    setIsConfirming(true);
    const res = await apiRequest(`/pets/handovers/${applicationId}/confirm`, {
      method: 'POST',
    });
    setIsConfirming(false);

    if (res.success) {
      Alert.alert(
        'Handover Confirmation Recorded',
        res.message || 'Confirmation noted.',
        [{ text: 'OK', onPress: () => fetchHandover() }]
      );
    } else {
      Alert.alert('Error', res.message || 'Could not record confirmation');
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Handover & Safety"
        subtitle="Safe meeting checklist & dual confirmation"
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Venue & Meeting Banner */}
        <View style={[styles.meetingCard, shadows.card]}>
          <View style={styles.venueRow}>
            <View style={styles.venueIcon}>
              <Ionicons name="location" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.venueLabel}>Agreed Safe Meeting Location</Text>
              <Text style={styles.venueTitle}>
                {handover?.locationDescription || 'Veterinary Clinic / Safe Public Park'}
              </Text>
              <Text style={styles.venueDate}>
                {handover?.agreedDate
                  ? new Date(handover.agreedDate).toLocaleString()
                  : 'Scheduled for Tomorrow'}
              </Text>
            </View>
          </View>
        </View>

        {/* Dual Confirmation Status Badges */}
        <View style={styles.dualStatusSection}>
          <Text style={styles.sectionTitle}>Dual Confirmation Status</Text>
          <View style={styles.statusGrid}>
            <View
              style={[
                styles.statusBox,
                handover?.ownerConfirmed ? styles.statusBoxConfirmed : styles.statusBoxPending,
              ]}
            >
              <Ionicons
                name={handover?.ownerConfirmed ? 'checkmark-circle' : 'time-outline'}
                size={22}
                color={handover?.ownerConfirmed ? colors.success : colors.warning}
              />
              <Text style={styles.statusBoxLabel}>Pet Owner</Text>
              <Text style={styles.statusBoxState}>
                {handover?.ownerConfirmed ? 'Confirmed' : 'Pending'}
              </Text>
            </View>

            <View
              style={[
                styles.statusBox,
                handover?.adopterConfirmed ? styles.statusBoxConfirmed : styles.statusBoxPending,
              ]}
            >
              <Ionicons
                name={handover?.adopterConfirmed ? 'checkmark-circle' : 'time-outline'}
                size={22}
                color={handover?.adopterConfirmed ? colors.success : colors.warning}
              />
              <Text style={styles.statusBoxLabel}>Adopter</Text>
              <Text style={styles.statusBoxState}>
                {handover?.adopterConfirmed ? 'Confirmed' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>

        {/* Safety Checklist */}
        <View style={styles.checklistSection}>
          <Text style={styles.sectionTitle}>Mutual Safety Checklist</Text>
          <Text style={styles.checklistSubtitle}>
            Complete each safety check during your in-person handover:
          </Text>

          <TouchableOpacity
            style={styles.checkItem}
            activeOpacity={0.8}
            onPress={() => toggleCheck('safeVenue')}
          >
            <Ionicons
              name={checklist.safeVenue ? 'checkbox' : 'square-outline'}
              size={22}
              color={checklist.safeVenue ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkItemText}>
              Meeting in a safe, well-lit public venue (Veterinary clinic or park).
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkItem}
            activeOpacity={0.8}
            onPress={() => toggleCheck('healthRecords')}
          >
            <Ionicons
              name={checklist.healthRecords ? 'checkbox' : 'square-outline'}
              size={22}
              color={checklist.healthRecords ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkItemText}>
              Vaccination card & veterinary medical records physically inspected.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkItem}
            activeOpacity={0.8}
            onPress={() => toggleCheck('carrierOrLeash')}
          >
            <Ionicons
              name={checklist.carrierOrLeash ? 'checkbox' : 'square-outline'}
              size={22}
              color={checklist.carrierOrLeash ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkItemText}>
              Secure pet carrier or harness/leash prepared for safe transport.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkItem}
            activeOpacity={0.8}
            onPress={() => toggleCheck('identityVerified')}
          >
            <Ionicons
              name={checklist.identityVerified ? 'checkbox' : 'square-outline'}
              size={22}
              color={checklist.identityVerified ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkItemText}>
              Both parties verified identity in person.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkItem}
            activeOpacity={0.8}
            onPress={() => toggleCheck('nonCommercialPledge')}
          >
            <Ionicons
              name={checklist.nonCommercialPledge ? 'checkbox' : 'square-outline'}
              size={22}
              color={checklist.nonCommercialPledge ? colors.primary : colors.textSecondary}
            />
            <Text style={styles.checkItemText}>
              Reaffirmed 100% free non-commercial adoption commitment.
            </Text>
          </TouchableOpacity>
        </View>

        {/* Confirmation Button */}
        <PrimaryButton
          title={
            handover?.completionStatus === 'completed'
              ? 'Adoption Officially Completed ✓'
              : 'Confirm Handover'
          }
          onPress={handleConfirm}
          disabled={handover?.completionStatus === 'completed'}
          loading={isConfirming}
          style={styles.confirmBtn}
          icon={
            <Ionicons
              name={
                handover?.completionStatus === 'completed'
                  ? 'checkmark-done'
                  : 'shield-checkmark-outline'
              }
              size={18}
              color={colors.white}
            />
          }
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  meetingCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  venueRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  venueIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  venueLabel: {
    ...typography.captionBold,
    color: colors.primary,
  },
  venueTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: 2,
  },
  venueDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
  dualStatusSection: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  statusGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  statusBox: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 4,
  },
  statusBoxConfirmed: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  statusBoxPending: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  statusBoxLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusBoxState: {
    ...typography.captionBold,
    color: colors.primaryDark,
  },
  checklistSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  checklistSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  checkItemText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 20,
  },
  confirmBtn: {
    marginTop: spacing.sm,
  },
});
