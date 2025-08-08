

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/Colors';
import { GameInvite } from '@/types/types';
import { useSocket } from '@/hooks/useSocket';
import * as Haptics from 'expo-haptics';

interface GameInviteNotificationProps {
  invite: GameInvite;
  onDismiss: () => void;
}

const GameInviteNotification: React.FC<GameInviteNotificationProps> = ({ invite, onDismiss }) => {
  const { acceptInvite, declineInvite } = useSocket();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(-200);

  useEffect(() => {
    translateY.value = withSpring(insets.top > 0 ? insets.top : 20, { damping: 20, stiffness: 150 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const timer = setTimeout(() => {
      translateY.value = withTiming(-200, { duration: 300 }, () => {
        runOnJS(onDismiss)();
      });
    }, 15000); // Auto-dismiss after 15 seconds

    return () => clearTimeout(timer);
  }, [invite, insets.top, onDismiss, translateY]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });
  
  const handleAction = (action: 'accept' | 'decline') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    translateY.value = withTiming(-200, { duration: 300 }, () => {
      if (action === 'accept') {
        runOnJS(acceptInvite)(invite.roomCode);
      } else {
        runOnJS(declineInvite)(invite.roomCode);
      }
      runOnJS(onDismiss)();
    });
  };


  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.content}>
        <Text style={styles.title}>Game Invite</Text>
        <Text style={styles.message}>
          <Text style={styles.username}>{invite.from.username}</Text> has invited you to a game.
        </Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={[styles.button, styles.declineButton]} onPress={() => handleAction('decline')}>
            <Text style={styles.buttonText}>Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.acceptButton]} onPress={() => handleAction('accept')}>
            <Text style={styles.buttonText}>Accept</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    zIndex: 9999,
  },
  content: {
    backgroundColor: Colors.dark.cardMuted,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  title: {
    color: Colors.dark.text,
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'IM-Fell',
    marginBottom: 5,
  },
  message: {
    color: Colors.dark.icon,
    fontSize: 14,
    fontFamily: 'IM-Fell',
    marginBottom: 15,
  },
  username: {
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  acceptButton: {
    backgroundColor: Colors.dark.success,
  },
  declineButton: {
    backgroundColor: Colors.dark.danger,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default GameInviteNotification;