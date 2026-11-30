import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';

export default function AdminLayout() {
  const router = useRouter();
  const { user } = useAuth();

  const isAdmin = user && user.roles && user.roles.includes('admin');

  if (!isAdmin) {
    return (
      <View style={styles.restrictedContainer}>
        <View style={styles.iconCircle}>
          <Text style={{ fontSize: 32 }}>🛡️</Text>
        </View>
        <Text style={styles.title}>Admin Authorization Required</Text>
        <Text style={styles.subtitle}>
          This section is strictly restricted to verified platform administrators.
        </Text>
        <PrimaryButton
          title="Return to Home"
          onPress={() => router.replace('/(tabs)')}
          style={{ width: '70%', marginTop: spacing.md }}
        />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="pet-review" />
      <Stack.Screen name="reports" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  restrictedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.primaryDark,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
