
import React from 'react';
import { View, StyleSheet, Pressable, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Colors from '@/constants/Colors';

interface StyledCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  onPress?: () => void;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
}

const StyledCard: React.FC<StyledCardProps> = ({ children, style, contentContainerStyle, onPress, intensity = 20, tint = 'dark' }) => {
  const cardStyle = [styles.card, style];

  const content = (
    <BlurView intensity={intensity} tint={tint} style={[styles.blurView, contentContainerStyle]}>
      {children}
    </BlurView>
  );

  if (onPress) {
    return (
      <Pressable style={({ pressed }) => [cardStyle, pressed && styles.pressed]} onPress={onPress}>
        {content}
      </Pressable>
    );
  }

  return (
    <View style={cardStyle}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 0,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    backgroundColor: 'rgba(32, 35, 36, 0.5)',
  },
  blurView: {
    flex: 1,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
});

export default StyledCard;
