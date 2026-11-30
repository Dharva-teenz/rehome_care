import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { FormField } from '../../src/components/FormField';
import { TextInput } from '../../src/components/TextInput';
import { apiRequest } from '../../src/services/api';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

export default function AdminPetReviewScreen() {
  const router = useRouter();
  const [pendingPets, setPendingPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Reject modal state
  const [selectedPetForReject, setSelectedPetForReject] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  const fetchPending = async () => {
    setLoading(true);
    const res = await apiRequest('/admin/pets/pending');
    if (res.success && res.data) {
      setPendingPets(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id: string, name: string) => {
    Alert.alert('Approve Listing', `Publish "${name}" to the public adoption discovery?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          const res = await apiRequest(`/admin/pets/${id}/approve`, { method: 'POST' });
          if (res.success) {
            Alert.alert('Approved', `"${name}" is now live.`);
            fetchPending();
          } else {
            Alert.alert('Error', res.message || 'Approval failed');
          }
        },
      },
    ]);
  };

  const handleConfirmReject = async () => {
    if (!rejectReason.trim() || rejectReason.length < 5) {
      Alert.alert('Reason Required', 'Please provide clear feedback for the owner (min 5 chars).');
      return;
    }

    setIsRejecting(true);
    const res = await apiRequest(`/admin/pets/${selectedPetForReject._id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason: rejectReason.trim() }),
    });
    setIsRejecting(false);
    setSelectedPetForReject(null);
    setRejectReason('');

    if (res.success) {
      Alert.alert('Rejected', 'Feedback sent to owner.');
      fetchPending();
    } else {
      Alert.alert('Error', res.message || 'Rejection failed');
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Pet Moderation Queue"
        subtitle="Review submitted rehoming requests"
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading queue...</Text>
          </View>
        ) : pendingPets.length === 0 ? (
          <View style={styles.centerBox}>
            <Ionicons name="checkmark-done-circle-outline" size={60} color={colors.success} />
            <Text style={styles.emptyTitle}>Queue Clear!</Text>
            <Text style={styles.emptySubtitle}>
              No pet submissions currently awaiting review. All listings are up to date.
            </Text>
          </View>
        ) : (
          pendingPets.map((pet) => (
            <View key={pet._id} style={[styles.card, shadows.card]}>
              <View style={styles.cardHeader}>
                <Image
                  source={{ uri: pet.images?.[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1' }}
                  style={styles.cardImage}
                  contentFit="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.petName}>{pet.name}</Text>
                  <Text style={styles.petBreed}>
                    {pet.species?.toUpperCase()} • {pet.breed}
                  </Text>
                  <Text style={styles.petLocation}>
                    {pet.generalArea}, {pet.city}
                  </Text>
                  <Text style={styles.petDate}>
                    Submitted {new Date(pet.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {/* Health and Reason Specs */}
              <View style={styles.specsRow}>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Vaccinated</Text>
                  <Text style={styles.specVal}>
                    {pet.healthDetails?.isVaccinated ? 'Yes' : 'No'}
                  </Text>
                </View>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Neutered</Text>
                  <Text style={styles.specVal}>
                    {pet.healthDetails?.isSterilized ? 'Yes' : 'No'}
                  </Text>
                </View>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Urgency</Text>
                  <Text style={styles.specVal}>{pet.urgency?.toUpperCase()}</Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Description</Text>
                <Text style={styles.detailText}>{pet.description}</Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Rehoming Reason</Text>
                <Text style={styles.detailText}>{pet.rehomingReason}</Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionsRow}>
                <SecondaryButton
                  title="Reject"
                  onPress={() => setSelectedPetForReject(pet)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  title="Approve & Publish"
                  onPress={() => handleApprove(pet._id, pet.name)}
                  style={{ flex: 1.5 }}
                  icon={<Ionicons name="checkmark" size={16} color={colors.white} />}
                />
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Reject Modal */}
      <Modal
        visible={!!selectedPetForReject}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPetForReject(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reject Listing & Provide Feedback</Text>
            <Text style={styles.modalDesc}>
              State the reason for rejecting or requesting changes (e.g. blurry photos, welfare concerns, missing info).
            </Text>

            <FormField label="Reason for Owner" required>
              <TextInput
                value={rejectReason}
                onChangeText={setRejectReason}
                placeholder="e.g. Please upload clear photos showing the pet's full face..."
                multiline
                numberOfLines={3}
                style={{ height: 80, textAlignVertical: 'top' }}
              />
            </FormField>

            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <SecondaryButton
                title="Cancel"
                onPress={() => setSelectedPetForReject(null)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Confirm Rejection"
                onPress={handleConfirmReject}
                loading={isRejecting}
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
  centerBox: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.success,
    marginTop: spacing.sm,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cardImage: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.xl,
  },
  petName: {
    ...typography.h2,
    color: colors.primaryDark,
  },
  petBreed: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginTop: 2,
  },
  petLocation: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  petDate: {
    ...typography.caption,
    color: colors.primary,
    marginTop: 2,
  },
  specsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  specBox: {
    flex: 1,
    backgroundColor: colors.surfaceSecondary,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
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
  detailSection: {
    marginBottom: spacing.sm,
  },
  detailLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  detailText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
  modalTitle: {
    ...typography.h2,
    color: colors.primaryDark,
    marginBottom: 4,
  },
  modalDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
});
