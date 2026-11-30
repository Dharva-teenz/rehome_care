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
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { AppHeader } from '../../src/components/AppHeader';
import { StatusBadge } from '../../src/components/StatusBadge';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { SecondaryButton } from '../../src/components/SecondaryButton';
import { FormField } from '../../src/components/FormField';
import { TextInput } from '../../src/components/TextInput';
import { apiRequest } from '../../src/services/api';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius, shadows } from '../../src/theme/spacing';

export default function AdminReportsScreen() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [isResolving, setIsResolving] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    const res = await apiRequest('/admin/reports');
    if (res.success && res.data) {
      setReports(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleResolve = async (status: 'resolved' | 'dismissed') => {
    if (!selectedReport) return;
    setIsResolving(true);

    const res = await apiRequest(`/admin/reports/${selectedReport._id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        resolutionNotes: resolutionNotes.trim() || `Marked as ${status} by administrator.`,
      }),
    });

    setIsResolving(false);
    setSelectedReport(null);
    setResolutionNotes('');

    if (res.success) {
      Alert.alert('Report Updated', `Report status changed to ${status}.`);
      fetchReports();
    } else {
      Alert.alert('Error', res.message || 'Could not update report');
    }
  };

  return (
    <ScreenContainer withBottomInset>
      <AppHeader
        title="Welfare & Safety Reports"
        subtitle="Investigate community-flagged concerns"
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Fetching reports...</Text>
          </View>
        ) : reports.length === 0 ? (
          <View style={styles.centerBox}>
            <Ionicons name="shield-checkmark-outline" size={60} color={colors.success} />
            <Text style={styles.emptyTitle}>Zero Safety Reports</Text>
            <Text style={styles.emptySubtitle}>
              No animal welfare concerns or policy violation reports have been lodged.
            </Text>
          </View>
        ) : (
          reports.map((rep) => (
            <View key={rep._id} style={[styles.card, shadows.card]}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.categoryTitle}>
                    {rep.category.replace(/_/g, ' ').toUpperCase()}
                  </Text>
                  <Text style={styles.metaText}>
                    Target: {rep.targetType?.toUpperCase()} • {rep.targetId}
                  </Text>
                </View>
                <StatusBadge
                  label={rep.status.toUpperCase()}
                  variant={rep.status === 'open' ? 'urgent' : 'available'}
                />
              </View>

              <View style={styles.descBox}>
                <Text style={styles.descText}>{rep.description}</Text>
              </View>

              {rep.resolutionNotes && (
                <View style={styles.resolutionBox}>
                  <Text style={styles.resLabel}>Resolution Notes:</Text>
                  <Text style={styles.resText}>{rep.resolutionNotes}</Text>
                </View>
              )}

              {rep.status === 'open' && (
                <View style={styles.actionRow}>
                  <PrimaryButton
                    title="Investigate & Resolve"
                    onPress={() => setSelectedReport(rep)}
                    style={{ flex: 1 }}
                  />
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Resolve Modal */}
      <Modal
        visible={!!selectedReport}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedReport(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Resolve Welfare Concern</Text>
            <Text style={styles.modalDesc}>
              Document the investigation outcome and actions taken.
            </Text>

            <FormField label="Resolution Notes">
              <TextInput
                value={resolutionNotes}
                onChangeText={setResolutionNotes}
                placeholder="e.g. Verified genuine foster listing. No fee requested."
                multiline
                numberOfLines={3}
                style={{ height: 80, textAlignVertical: 'top' }}
              />
            </FormField>

            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <SecondaryButton
                title="Dismiss"
                onPress={() => handleResolve('dismissed')}
                disabled={isResolving}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Mark Resolved"
                onPress={() => handleResolve('resolved')}
                loading={isResolving}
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
    marginBottom: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  categoryTitle: {
    ...typography.bodyMedium,
    color: colors.error,
    fontWeight: '700',
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  descBox: {
    backgroundColor: colors.surfaceSecondary,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    marginVertical: spacing.sm,
  },
  descText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  resolutionBox: {
    backgroundColor: colors.accentSoft,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    marginVertical: 4,
  },
  resLabel: {
    ...typography.captionBold,
    color: colors.success,
  },
  resText: {
    ...typography.caption,
    color: colors.textPrimary,
    marginTop: 2,
  },
  actionRow: {
    marginTop: spacing.sm,
    paddingTop: spacing.xs,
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
  },
});
