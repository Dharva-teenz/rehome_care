import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { StatusBadge, BadgeVariant } from '../../src/components/StatusBadge';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

export default function MyListingsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchMyListings = async () => {
    setLoading(true);
    const res = await apiRequest('/pets/me/listings');
    setLoading(false);
    if (res.success && res.data) {
      setPets(res.data);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleWithdraw = (id: string, name: string) => {
    Alert.alert(
      'Withdraw Listing',
      `Are you sure you want to withdraw the listing for "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            const res = await apiRequest(`/pets/${id}/withdraw`, { method: 'POST' });
            if (res.success) {
              fetchMyListings();
            } else {
              Alert.alert('Error', res.message || 'Could not withdraw listing');
            }
          },
        },
      ]
    );
  };

  const filteredPets =
    filterStatus === 'all'
      ? pets
      : pets.filter((p) => p.listingStatus === filterStatus);

  const getStatusBadgeVariant = (status: string): BadgeVariant => {
    switch (status) {
      case 'approved':
        return 'available';
      case 'pending_review':
        return 'pending';
      case 'in_progress':
        return 'inProgress';
      case 'adopted':
        return 'adopted';
      default:
        return 'pending';
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="My Pet Listings"
        subtitle="Manage your rehoming submissions"
        onBack={() => router.back()}
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/(tabs)/add-pet')}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color={colors.white} />
          </TouchableOpacity>
        }
      />

      {/* Filter Tabs */}
      <View style={styles.filterTabsRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {[
            { key: 'all', label: 'All Listings' },
            { key: 'pending_review', label: 'Pending Review' },
            { key: 'approved', label: 'Approved' },
            { key: 'draft', label: 'Drafts' },
            { key: 'withdrawn', label: 'Withdrawn' },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterPill,
                filterStatus === f.key && styles.filterPillActive,
              ]}
              onPress={() => setFilterStatus(f.key)}
            >
              <Text
                style={[
                  styles.filterText,
                  filterStatus === f.key && styles.filterTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading your listings...</Text>
          </View>
        ) : filteredPets.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="paw-outline" size={40} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No Pet Listings Found</Text>
            <Text style={styles.emptyDesc}>
              You have not submitted any pet rehoming listings yet.
            </Text>
            <PrimaryButton
              title="Add a Pet for Rehoming"
              onPress={() => router.push('/(tabs)/add-pet')}
              style={styles.emptyActionBtn}
            />
          </View>
        ) : (
          filteredPets.map((pet) => (
            <View key={pet._id} style={[styles.petCard, shadows.subtle]}>
              <View style={styles.cardTopRow}>
                <Image
                  source={{ uri: pet.images?.[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1' }}
                  style={styles.petThumb}
                  contentFit="cover"
                />
                <View style={styles.petInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.petName} numberOfLines={1}>
                      {pet.name}
                    </Text>
                    <StatusBadge
                      label={pet.listingStatus.replace('_', ' ').toUpperCase()}
                      variant={getStatusBadgeVariant(pet.listingStatus)}
                    />
                  </View>
                  <Text style={styles.petSub}>
                    {pet.species?.toUpperCase()} • {pet.breed}
                  </Text>
                  <Text style={styles.petLocation}>
                    {pet.generalArea}, {pet.city}
                  </Text>
                </View>
              </View>

              {/* Status Feedback Notice if changes requested or pending */}
              {pet.listingStatus === 'pending_review' && (
                <View style={styles.feedbackBanner}>
                  <Ionicons name="time-outline" size={14} color={colors.warning} />
                  <Text style={styles.feedbackText}>
                    Our moderators are reviewing this listing to protect animal welfare.
                  </Text>
                </View>
              )}

              {/* Actions Footer */}
              <View style={styles.actionsFooter}>
                <TouchableOpacity
                  style={styles.actionPill}
                  onPress={() => router.push('/(tabs)/requests')}
                >
                  <Ionicons name="document-text-outline" size={14} color={colors.primary} />
                  <Text style={styles.actionPillText}>Applications</Text>
                </TouchableOpacity>

                {pet.listingStatus !== 'withdrawn' && pet.listingStatus !== 'adopted' && (
                  <TouchableOpacity
                    style={styles.actionPillDanger}
                    onPress={() => handleWithdraw(pet._id, pet.name)}
                  >
                    <Ionicons name="trash-outline" size={14} color={colors.error} />
                    <Text style={styles.actionPillDangerText}>Withdraw</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabsRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.xs,
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  filterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceSecondary,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.white,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
  emptyDesc: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyActionBtn: {
    width: '80%',
  },
  petCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  petThumb: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.lg,
  },
  petInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  petName: {
    ...typography.h3,
    color: colors.textPrimary,
    flex: 1,
  },
  petSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  petLocation: {
    ...typography.caption,
    color: colors.textMuted,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.warningSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
  },
  feedbackText: {
    ...typography.caption,
    color: colors.warning,
    flex: 1,
  },
  actionsFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primaryLight,
  },
  actionPillText: {
    ...typography.captionBold,
    color: colors.primary,
  },
  actionPillDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.errorSoft,
  },
  actionPillDangerText: {
    ...typography.captionBold,
    color: colors.error,
  },
});
