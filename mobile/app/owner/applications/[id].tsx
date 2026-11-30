import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../../src/components/ScreenContainer';
import { AppHeader } from '../../../src/components/AppHeader';
import { StatusBadge } from '../../../src/components/StatusBadge';
import { FormField } from '../../../src/components/FormField';
import { TextInput } from '../../../src/components/TextInput';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { SecondaryButton } from '../../../src/components/SecondaryButton';
import { apiRequest } from '../../../src/services/api';
import { colors } from '../../../src/theme/colors';
import { typography } from '../../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../../src/theme/spacing';

export default function OwnerReviewApplicationsScreen() {
  const router = useRouter();
  const { id: petId } = useLocalSearchParams<{ id: string }>();

  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Propose Handover Modal state
  const [selectedAppForHandover, setSelectedAppForHandover] = useState<any | null>(null);
  const [handoverDate, setHandoverDate] = useState('Tomorrow 10:00 AM');
  const [meetingLocation, setMeetingLocation] = useState('Veterinary Hospital Public Park');
  const [isScheduling, setIsScheduling] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    const res = await apiRequest(`/pets/${petId}/applications`);
    setLoading(false);
    if (res.success && res.data) {
      setApplications(res.data);
    }
  };

  useEffect(() => {
    if (petId) {
      fetchApplications();
    }
  }, [petId]);

  const handleUpdateStatus = async (appId: string, status: string) => {
    const res = await apiRequest(`/pets/applications/${appId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    if (res.success) {
      fetchApplications();
    } else {
      Alert.alert('Error', res.message || 'Could not update status');
    }
  };

  const handleScheduleHandover = async () => {
    if (!selectedAppForHandover) return;
    setIsScheduling(true);

    const res = await apiRequest(`/pets/applications/${selectedAppForHandover._id}/handover`, {
      method: 'POST',
      body: JSON.stringify({
        agreedDate: new Date(Date.now() + 86400000).toISOString(),
        locationDescription: meetingLocation.trim(),
        safetyChecklistAcknowledged: true,
      }),
    });

    setIsScheduling(false);
    setSelectedAppForHandover(null);

    if (res.success) {
      Alert.alert(
        'Handover Proposed',
        'Handover proposal and checklist generated. The adopter has been notified to confirm.',
        [{ text: 'OK', onPress: () => fetchApplications() }]
      );
    } else {
      Alert.alert('Error', res.message || 'Failed to propose handover');
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Candidate Review"
        subtitle="Review adoption applications for your pet"
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Fetching candidate applications...</Text>
          </View>
        ) : applications.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="people-outline" size={40} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No Inquiries Yet</Text>
            <Text style={styles.emptySubtitle}>
              As soon as caring adopters submit an application for this pet, their complete verified profile will appear here.
            </Text>
          </View>
        ) : (
          applications.map((app) => (
            <View key={app._id} style={[styles.applicantCard, shadows.card]}>
              {/* Applicant Header */}
              <View style={styles.applicantHeader}>
                <View style={styles.avatarCircle}>
                  <Ionicons name="person" size={24} color={colors.primaryDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.applicantName}>
                    {app.applicantId?.fullName || 'Adopter Applicant'}
                  </Text>
                  <Text style={styles.applicantLocation}>
                    {app.applicantId?.city || 'Location provided'}
                  </Text>
                </View>
                <StatusBadge
                  label={app.applicationStatus.replace(/_/g, ' ').toUpperCase()}
                  variant={app.applicationStatus === 'approved_for_handover' ? 'inProgress' : 'available'}
                />
              </View>

              {/* Applicant Intro */}
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Household & Living Situation</Text>
                <Text style={styles.detailBody}>{app.introduction}</Text>
              </View>

              <View style={styles.specsRow}>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Housing</Text>
                  <Text style={styles.specVal}>
                    {app.livingSituation?.homeType?.toUpperCase()} ({app.livingSituation?.isOwnOrRent})
                  </Text>
                </View>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Care Hours</Text>
                  <Text style={styles.specVal}>{app.careCommitment?.dailyHoursAvailable} hrs/day</Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Prior Pet Experience</Text>
                <Text style={styles.detailBody}>{app.experience}</Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Reason for Adoption</Text>
                <Text style={styles.detailBody}>{app.reasonForAdoption}</Text>
              </View>

              {/* Decision Actions */}
              <View style={styles.decisionRow}>
                {app.applicationStatus === 'submitted' && (
                  <>
                    <SecondaryButton
                      title="Decline"
                      onPress={() => handleUpdateStatus(app._id, 'declined')}
                      style={{ flex: 1 }}
                    />
                    <PrimaryButton
                      title="Shortlist"
                      onPress={() => handleUpdateStatus(app._id, 'shortlisted')}
                      style={{ flex: 1 }}
                    />
                  </>
                )}

                {app.applicationStatus === 'shortlisted' && (
                  <PrimaryButton
                    title="Propose Handover"
                    onPress={() => setSelectedAppForHandover(app)}
                    style={{ flex: 1 }}
                    icon={<Ionicons name="calendar-outline" size={16} color={colors.white} />}
                  />
                )}

                {app.applicationStatus === 'approved_for_handover' && (
                  <TouchableOpacity
                    style={styles.viewHandoverBtn}
                    onPress={() => router.push(`/handover/${app._id}`)}
                  >
                    <Ionicons name="shield-checkmark" size={16} color={colors.success} />
                    <Text style={styles.viewHandoverText}>View Handover Checklist</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Propose Handover Modal */}
      <Modal
        visible={!!selectedAppForHandover}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedAppForHandover(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Propose Handover</Text>
              <TouchableOpacity onPress={() => setSelectedAppForHandover(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Select a safe, public location such as a veterinary clinic or park to meet the adopter.
            </Text>

            <FormField label="Meeting Date & Time" required>
              <TextInput value={handoverDate} onChangeText={setHandoverDate} />
            </FormField>

            <FormField label="Safe Public Meeting Venue" required>
              <TextInput value={meetingLocation} onChangeText={setMeetingLocation} />
            </FormField>

            <View style={styles.modalActionRow}>
              <SecondaryButton
                title="Cancel"
                onPress={() => setSelectedAppForHandover(null)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Send Proposal"
                onPress={handleScheduleHandover}
                loading={isScheduling}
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
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
  },
  loadingBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyBox: {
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
    paddingHorizontal: spacing.md,
    lineHeight: 20,
  },
  applicantCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  applicantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applicantName: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  applicantLocation: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  detailSection: {
    marginVertical: 4,
  },
  detailLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  detailBody: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  specsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  specBox: {
    flex: 1,
    backgroundColor: colors.surfaceSecondary,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
  },
  specLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  specVal: {
    ...typography.captionBold,
    color: colors.primaryDark,
    marginTop: 2,
  },
  decisionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewHandoverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.accentSoft,
    paddingVertical: 10,
    borderRadius: borderRadius.lg,
  },
  viewHandoverText: {
    ...typography.captionBold,
    color: colors.success,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 92, 145, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.primaryDark,
  },
  modalSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 18,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
