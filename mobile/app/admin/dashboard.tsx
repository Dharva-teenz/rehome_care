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
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { apiRequest } from '../../src/services/api';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

interface DashboardStats {
  totalUsers: number;
  pendingPets: number;
  availablePets: number;
  totalApplications: number;
  completedAdoptions: number;
  openReports: number;
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    pendingPets: 0,
    availablePets: 0,
    totalApplications: 0,
    completedAdoptions: 0,
    openReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    const res = await apiRequest('/admin/dashboard');
    if (res.success && res.data) {
      setStats(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Admin Control Center"
        subtitle="Platform moderation & welfare operations"
        onBack={() => router.replace('/(tabs)/profile')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Banner */}
        <View style={styles.adminBanner}>
          <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.adminBannerTitle}>Moderator Workspace</Text>
            <Text style={styles.adminBannerSubtitle}>
              Monitor listings, investigate safety reports, and enforce responsible adoption rules.
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Fetching database statistics...</Text>
          </View>
        ) : (
          <>
            {/* Real Database Metrics Grid */}
            <Text style={styles.sectionTitle}>Real-time Metrics</Text>
            <View style={styles.metricsGrid}>
              <View style={[styles.metricCard, shadows.card]}>
                <Ionicons name="hourglass-outline" size={22} color={colors.warning} />
                <Text style={styles.metricVal}>{stats.pendingPets}</Text>
                <Text style={styles.metricLabel}>Pending Pet Reviews</Text>
              </View>

              <View style={[styles.metricCard, shadows.card]}>
                <Ionicons name="paw" size={22} color={colors.success} />
                <Text style={styles.metricVal}>{stats.availablePets}</Text>
                <Text style={styles.metricLabel}>Available Pets</Text>
              </View>

              <View style={[styles.metricCard, shadows.card]}>
                <Ionicons name="alert-circle-outline" size={22} color={colors.error} />
                <Text style={styles.metricVal}>{stats.openReports}</Text>
                <Text style={styles.metricLabel}>Open Welfare Reports</Text>
              </View>

              <View style={[styles.metricCard, shadows.card]}>
                <Ionicons name="checkmark-done-circle" size={22} color={colors.primary} />
                <Text style={styles.metricVal}>{stats.completedAdoptions}</Text>
                <Text style={styles.metricLabel}>Adoptions Completed</Text>
              </View>

              <View style={[styles.metricCard, shadows.card]}>
                <Ionicons name="document-text-outline" size={22} color={colors.primaryDark} />
                <Text style={styles.metricVal}>{stats.totalApplications}</Text>
                <Text style={styles.metricLabel}>Total Applications</Text>
              </View>

              <View style={[styles.metricCard, shadows.card]}>
                <Ionicons name="people-outline" size={22} color={colors.info} />
                <Text style={styles.metricVal}>{stats.totalUsers}</Text>
                <Text style={styles.metricLabel}>Registered Users</Text>
              </View>
            </View>

            {/* Moderation Actions Navigation */}
            <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>
              Moderation Queues
            </Text>

            <TouchableOpacity
              style={[styles.actionRowCard, shadows.subtle]}
              activeOpacity={0.8}
              onPress={() => router.push('/admin/pet-review')}
            >
              <View style={[styles.actionIconBox, { backgroundColor: colors.warningSoft }]}>
                <Ionicons name="checkmark-circle-outline" size={24} color={colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.actionCardTitle}>Pet Submission Queue</Text>
                <Text style={styles.actionCardDesc}>
                  Review submitted pet details and photos before public publishing.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionRowCard, shadows.subtle]}
              activeOpacity={0.8}
              onPress={() => router.push('/admin/reports')}
            >
              <View style={[styles.actionIconBox, { backgroundColor: colors.errorSoft }]}>
                <Ionicons name="warning-outline" size={24} color={colors.error} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.actionCardTitle}>Welfare & Safety Reports</Text>
                <Text style={styles.actionCardDesc}>
                  Investigate reports on commercial sales or suspicious behavior.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
  },
  adminBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  adminBannerTitle: {
    ...typography.h3,
    color: colors.primaryDark,
  },
  adminBannerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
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
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    width: '48%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  metricVal: {
    ...typography.h1,
    fontSize: 26,
    color: colors.primaryDark,
    marginTop: spacing.xs,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  actionRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCardTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  actionCardDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
