
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import Colors from '@/constants/Colors';
import * as Haptics from 'expo-haptics';

interface StyledButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const StyledButton = ({ title, onPress, loading = false, disabled = false, variant = 'primary', style, textStyle }: StyledButtonProps) => {
    
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const getButtonStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          button: styles.secondaryButton,
          text: styles.secondaryText,
        };
      case 'danger':
        return {
            button: styles.dangerButton,
            text: styles.primaryText,
        }
      default:
        return {
          button: styles.primaryButton,
          text: styles.primaryText,
        };
    }
  };

  const { button, text } = getButtonStyles();
  const isDisabled = loading || disabled;

  return (
    <TouchableOpacity
      style={[styles.button, button, isDisabled && styles.disabled, style]}
      onPress={handlePress}
      disabled={isDisabled}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? Colors.dark.primary : '#FFF'} />
      ) : (
        <Text style={[styles.text, text, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryButton: {
    backgroundColor: Colors.dark.primary,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  dangerButton: {
    backgroundColor: Colors.dark.danger,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'IM-Fell',
  },
  primaryText: {
    color: '#FFF',
  },
  secondaryText: {
    color: Colors.dark.primary,
  },
});

export default StyledButton;
