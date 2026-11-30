import React, { useState } from 'react';
import {
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { borderRadius, spacing } from '../theme/spacing';

interface TextInputProps extends RNTextInputProps {
  hasError?: boolean;
  containerStyle?: ViewStyle;
}

export const TextInput: React.FC<TextInputProps> = ({
  hasError = false,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <RNTextInput
      style={[
        styles.input,
        isFocused && styles.focused,
        hasError && styles.error,
        style,
      ]}
      placeholderTextColor={colors.textMuted}
      onFocus={(e) => {
        setIsFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setIsFocused(false);
        onBlur?.(e);
      }}
      {...rest}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    height: 50,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.textPrimary,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  error: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
});
