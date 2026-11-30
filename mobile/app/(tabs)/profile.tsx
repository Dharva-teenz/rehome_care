import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';

export default function ProfileScreen() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { user, isGuest, logout } = useAuth();

  const handleToggleLang = () => {
    const next = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(next);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Account Profile" subtitle="Manage your profile & preferences" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Ionicons
              name={user ? 'person' : 'person-outline'}
              size={40}
              color={colors.primaryDark}
            />
          </View>
          <Text style={styles.userName}>{user ? user.fullName : 'Guest Explorer'}</Text>
          <Text style={styles.userEmail}>
            {user ? user.email : 'Browsing available pets in guest mode'}
          </Text>

          {user ? (
            <View style={styles.roleBadge}>
              <Ionicons name="shield-checkmark" size={12} color={colors.success} />
              <Text style={styles.roleBadgeText}>
                {user.roles.includes('admin') ? 'Administrator' : `Verified Member • ${user.city}`}
              </Text>
            </View>
          ) : (
            <PrimaryButton
              title="Sign In / Register"
              onPress={() => router.push('/(auth)/login')}
              style={styles.authCtaBtn}
            />
          )}
        </View>

        {/* Menu Items */}
        <View style={styles.menuCard}>
          {user && (
            <>
              {user.roles && user.roles.includes('admin') && (
                <>
                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.7}
                    onPress={() => router.push('/admin/dashboard')}
                  >
                    <View style={styles.menuLeft}>
                      <Ionicons name="shield-checkmark" size={20} color={colors.primaryDark} />
                      <Text style={[styles.menuLabel, { fontWeight: '700', color: colors.primaryDark }]}>
                        Admin Dashboard & Moderation
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                  <View style={styles.divider} />
                </>
              )}

              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => router.push('/owner/my-listings')}
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="paw-outline" size={20} color={colors.primary} />
                  <Text style={styles.menuLabel}>My Pet Listings</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
              <View style={styles.divider} />
            </>
          )}

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={handleToggleLang}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="language-outline" size={20} color={colors.primary} />
              <Text style={styles.menuLabel}>Language (மொழி)</Text>
            </View>
            <Text style={styles.menuValue}>{i18n.language === 'en' ? 'English' : 'தமிழ்'}</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
              <Text style={styles.menuLabel}>Animal Welfare Guidelines</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </View>

          <View style={styles.divider} />

          <View style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <Ionicons name="help-buoy-outline" size={20} color={colors.info} />
              <Text style={styles.menuLabel}>Help & Safety Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </View>

          {user && (
            <>
              <View style={styles.divider} />
              <TouchableOpacity
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={async () => {
                  await logout();
                  router.replace('/choose-purpose');
                }}
              >
                <View style={styles.menuLeft}>
                  <Ionicons name="log-out-outline" size={20} color={colors.error} />
                  <Text style={[styles.menuLabel, { color: colors.error }]}>Log Out</Text>
                </View>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
  },
  profileCard: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xxl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  userName: {
    ...typography.h2,
    color: colors.primaryDark,
    textAlign: 'center',
  },
  userEmail: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    marginTop: spacing.xs,
  },
  roleBadgeText: {
    ...typography.captionBold,
    color: colors.success,
  },
  authCtaBtn: {
    width: '85%',
    marginTop: spacing.sm,
    height: 44,
  },
  menuCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuLabel: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  menuValue: {
    ...typography.captionBold,
    color: colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
});
