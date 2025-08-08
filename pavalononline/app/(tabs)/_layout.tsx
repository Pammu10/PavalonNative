

import React from 'react';
import { Tabs } from 'expo-router';
import { Swords, Trophy, Users, Settings } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import ConnectionStatusIndicator from '@/components/ConnectionStatusIndicator';
import { useSocket } from '@/hooks/useSocket';
import GameInviteNotification from '@/components/GameInviteNotification';

export default function TabLayout() {
  const { gameInvites, declineInvite } = useSocket();
  const currentInvite = gameInvites.length > 0 ? gameInvites[0] : null;

  const handleDismiss = () => {
      if (currentInvite) {
          declineInvite(currentInvite.roomCode);
      }
  };

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.dark.primary,
          tabBarInactiveTintColor: Colors.dark.tabIconDefault,
          headerTintColor: Colors.dark.text,
          headerTitleStyle: {
              fontWeight: 'bold',
              fontFamily: 'IM-Fell',
          },
          headerStyle: {
            backgroundColor: Colors.dark.cardMuted,
            borderBottomWidth: 1,
            borderBottomColor: Colors.dark.border,
            shadowOpacity: 0,
          },
          tabBarStyle: {
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(21, 23, 24, 0.9)',
              borderTopWidth: 1,
              borderTopColor: Colors.dark.border,
              elevation: 0, // for android
          },
          headerRight: () => <ConnectionStatusIndicator style={{ paddingHorizontal: 15 }} />,
        }}>
        <Tabs.Screen
          name="lobby"
          options={{
            title: 'Home',
            headerShown: false,
            tabBarIcon: ({ color, size }) => <Swords color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="leaderboard"
          options={{
            title: 'Hall Of Heroes',
            tabBarIcon: ({ color, size }) => <Trophy color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="social"
          options={{
            title: 'Social',
            tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="game/[roomCode]"
          options={{
              href: null, // This hides the tab from the tab bar
              headerShown: false,
          }}
        />
      </Tabs>
      {currentInvite && (
          <GameInviteNotification invite={currentInvite} onDismiss={handleDismiss} />
      )}
    </>
  );
}