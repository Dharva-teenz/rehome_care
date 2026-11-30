import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { borderRadius, spacing } from '../theme/spacing';

export type BadgeVariant = 'available' | 'pending' | 'inProgress' | 'adopted' | 'urgent' | 'vaccinated';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, variant = 'available' }) => {
  const getBadgeStyle = () => {
    switch (variant) {
      case 'available':
        return { bg: colors.accentSoft, text: colors.success };
      case 'vaccinated':
        return { bg: colors.accentSoft, text: colors.success };
      case 'pending':
        return { bg: colors.warningSoft, text: colors.warning };
      case 'urgent':
        return { bg: colors.errorSoft, text: colors.error };
      case 'inProgress':
        return { bg: colors.infoSoft, text: colors.info };
      case 'adopted':
        return { bg: colors.surfaceSecondary, text: colors.textSecondary };
      default:
        return { bg: colors.primaryLight, text: colors.primary };
    }
  };

  const style = getBadgeStyle();

  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  text: {
    ...typography.captionBold,
  },
});
