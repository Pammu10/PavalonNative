
import React, {useEffect} from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { MessageSquare } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import Animated, { useAnimatedStyle, withRepeat, withSequence, withTiming, cancelAnimation, useSharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatBubbleProps {
  onPress: () => void;
  hasUnread: boolean;
}

const ChatBubble = ({ onPress, hasUnread }: ChatBubbleProps) => {
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (hasUnread) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ), -1, true
      );
    } else {
      cancelAnimation(scale);
      scale.value = withTiming(1);
    }
    return () => cancelAnimation(scale);
  }, [hasUnread, scale]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };
  
  // The tab bar is positioned absolutely and has its own height (~80px) on top of the safe area inset.
  // This new bottom value ensures the bubble appears above the tab bar.
  return (
    <TouchableOpacity style={[styles.container, { bottom: insets.bottom + 90 }]} onPress={handlePress} activeOpacity={0.9}>
      <Animated.View style={[styles.bubble, animatedStyle]}>
        <MessageSquare size={28} color={Colors.dark.text} />
        {hasUnread && <View style={styles.unreadIndicator} />}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    zIndex: 1000,
  },
  bubble: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  unreadIndicator: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.dark.danger,
    borderWidth: 2,
    borderColor: Colors.dark.primary,
  },
});

export default ChatBubble;
