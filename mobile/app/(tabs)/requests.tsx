import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { StatusBadge, BadgeVariant } from '../../src/components/StatusBadge';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

export default function RequestsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'adoptions' | 'owner_inquiries'>('adoptions');

  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [myPets, setMyPets] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const [appsRes, petsRes] = await Promise.all([
      apiRequest('/pets/me/applications'),
      apiRequest('/pets/me/listings'),
    ]);

    if (appsRes.success && appsRes.data) {
      setMyApplications(appsRes.data);
    }
    if (petsRes.success && petsRes.data) {
      setMyPets(petsRes.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  if (!user) {
    return (
      <ScreenContainer>
        <AppHeader title="Requests & Applications" subtitle="Track your adoption status and listings" />
        <View style={styles.authPromptBox}>
          <View style={styles.authIconCircle}>
            <Ionicons name="document-text-outline" size={36} color={colors.primary} />
          </View>
          <Text style={styles.authTitle}>Sign In to View Applications</Text>
          <Text style={styles.authSubtitle}>
            Please sign in to track your submitted adoption applications or review inquiries on your pets.
          </Text>
          <PrimaryButton
            title="Sign In / Register"
            onPress={() => router.push('/(auth)/login')}
            style={{ width: '80%' }}
          />
        </View>
      </ScreenContainer>
    );
  }

  const getStatusVariant = (status: string): BadgeVariant => {
    switch (status) {
      case 'approved_for_handover':
        return 'inProgress';
      case 'shortlisted':
        return 'available';
      case 'completed':
        return 'adopted';
      case 'declined':
        return 'urgent';
      default:
        return 'pending';
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Requests Hub"
        subtitle="Adoptions & Rehoming Inquiries"
      />

      {/* Segmented Controller Tab */}
      <View style={styles.segmentedRow}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'adoptions' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('adoptions')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="heart-outline"
            size={16}
            color={activeTab === 'adoptions' ? colors.primaryDark : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'adoptions' && styles.segmentTextActive,
            ]}
          >
            My Adoptions ({myApplications.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'owner_inquiries' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('owner_inquiries')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="paw-outline"
            size={16}
            color={activeTab === 'owner_inquiries' ? colors.primaryDark : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'owner_inquiries' && styles.segmentTextActive,
            ]}
          >
            Owner Reviews ({myPets.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading requests...</Text>
          </View>
        ) : activeTab === 'adoptions' ? (
          /* TAB 1: MY ADOPTION APPLICATIONS */
          myApplications.length === 0 ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="heart-dislike-outline" size={40} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No Applications Yet</Text>
              <Text style={styles.emptySubtitle}>
                You have not applied to adopt any companion yet. Explore available pets to find your friend!
              </Text>
              <PrimaryButton
                title="Explore Pets"
                onPress={() => router.push('/(tabs)/explore')}
                style={{ width: '70%', marginTop: spacing.md }}
              />
            </View>
          ) : (
            myApplications.map((app) => (
              <View key={app._id} style={[styles.card, shadows.subtle]}>
                <View style={styles.cardHeader}>
                  <Image
                    source={{
                      uri: app.petId?.images?.[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1',
                    }}
                    style={styles.cardThumb}
                    contentFit="cover"
                  />
                  <View style={styles.cardInfo}>
                    <Text style={styles.petName}>{app.petId?.name || 'Pet Companion'}</Text>
                    <Text style={styles.petSub}>
                      {app.petId?.breed} • {app.petId?.city}
                    </Text>
                    <View style={{ marginTop: 4 }}>
                      <StatusBadge
                        label={app.applicationStatus.replace(/_/g, ' ').toUpperCase()}
                        variant={getStatusVariant(app.applicationStatus)}
                      />
                    </View>
                  </View>
                </View>

                {/* Handover notification if approved */}
                {app.applicationStatus === 'approved_for_handover' && (
                  <TouchableOpacity
                    style={styles.handoverBanner}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/handover/${app._id}`)}
                  >
                    <Ionicons name="sparkles" size={16} color={colors.success} />
                    <Text style={styles.handoverBannerText}>
                      Handover Scheduled! View Checklist & Venue →
                    </Text>
                  </TouchableOpacity>
                )}

                <View style={styles.cardFooter}>
                  <Text style={styles.dateText}>
                    Submitted {new Date(app.createdAt).toLocaleDateString()}
                  </Text>
                  <Text style={styles.viewDetailText}>Status: {app.applicationStatus}</Text>
                </View>
              </View>
            ))
          )
        ) : (
          /* TAB 2: OWNER REVIEWS */
          myPets.length === 0 ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="paw-outline" size={40} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No Rehoming Listings</Text>
              <Text style={styles.emptySubtitle}>
                You have not listed any pets for rehoming. When you list a pet, applicant inquiries appear here.
              </Text>
              <PrimaryButton
                title="Add a Pet for Rehoming"
                onPress={() => router.push('/(tabs)/add-pet')}
                style={{ width: '80%', marginTop: spacing.md }}
              />
            </View>
          ) : (
            myPets.map((pet) => (
              <View key={pet._id} style={[styles.card, shadows.subtle]}>
                <View style={styles.cardHeader}>
                  <Image
                    source={{
                      uri: pet.images?.[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1',
                    }}
                    style={styles.cardThumb}
                    contentFit="cover"
                  />
                  <View style={styles.cardInfo}>
                    <Text style={styles.petName}>{pet.name}</Text>
                    <Text style={styles.petSub}>
                      {pet.species?.toUpperCase()} • {pet.breed}
                    </Text>
                    <Text style={styles.petLocation}>
                      {pet.generalArea}, {pet.city}
                    </Text>
                  </View>
                </View>

                <View style={styles.ownerActionRow}>
                  <PrimaryButton
                    title="Review Candidates"
                    onPress={() => router.push(`/owner/applications/${pet._id}`)}
                    style={{ flex: 1 }}
                    icon={<Ionicons name="people-outline" size={16} color={colors.white} />}
                  />
                </View>
              </View>
            ))
          )
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  segmentedRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSecondary,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.xl,
    padding: 4,
    marginBottom: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: borderRadius.lg,
  },
  segmentBtnActive: {
    backgroundColor: colors.white,
    shadowColor: '#075C91',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.primaryDark,
  },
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
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cardThumb: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
  },
  cardInfo: {
    flex: 1,
  },
  petName: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  petSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  petLocation: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  viewDetailText: {
    ...typography.captionBold,
    color: colors.primary,
  },
  handoverBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentSoft,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
  },
  handoverBannerText: {
    ...typography.captionBold,
    color: colors.success,
    flex: 1,
  },
  ownerActionRow: {
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  authPromptBox: {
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
  authTitle: {
    ...typography.h2,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  authSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
});
