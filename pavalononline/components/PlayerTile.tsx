import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Player } from '@/types/types';
import { Crown, Ghost, Mic } from 'lucide-react-native';
import { getBorderColor, getIconComponent } from '@/constants/Customization';
import Colors from '@/constants/Colors';
import { useVoice } from '@/hooks/useVoice';
import { useSocket } from '@/hooks/useSocket';

interface PlayerTileProps {
  player: Player;
  isLeader?: boolean;
  isSelected?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  isKnownAs?: 'Evil' | 'Mystic' | null;
  showRole?: string | null;
  size?: 'normal' | 'small';
}

const PlayerTile = ({
  player,
  isLeader = false,
  isSelected = false,
  onPress,
  onLongPress,
  isKnownAs = null,
  showRole = null,
  size = 'normal',
}: PlayerTileProps) => {
  const { socket } = useSocket();
  const { speakingPeers } = useVoice();
  
  const isSpeaking = speakingPeers.has(player.id);
  const isDisconnected = player.status === 'DISCONNECTED';
  const borderColor = getBorderColor(player.selectedBorder);
  const IconComponent = getIconComponent(player.selectedIcon || 'gem');

  const nameStyle = size === 'small' ? styles.nameSmall : styles.name;
  const titleStyle = size === 'small' ? styles.titleSmall : styles.title;
  const micIconSize = size === 'small' ? 12 : 14;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.container,
        size === 'small' ? { height: '100%' } : { aspectRatio: 0.7 },
        {
          borderColor: isSelected ? Colors.dark.primary : borderColor,
          borderWidth: isSelected ? 3 : 2,
        },
        isDisconnected && styles.disconnected,
        pressed && styles.pressed,
      ]}
    >
        <View style={styles.background}>
            {isDisconnected && <Ghost style={styles.disconnectedIcon} color="#9BA1A6" size={64} />}
            <IconComponent color={borderColor} size={size === 'small' ? 80 : 100} style={{ opacity: isDisconnected ? 0.2 : 0.5 }}/>
        </View>

        {player.isHost && (
            <View style={styles.hostIndicator}>
                <Crown size={16} color={Colors.dark.game_gold} />
            </View>
        )}
        
        <View style={styles.nameContainer}>
            <View style={{ width: micIconSize, alignItems: 'center' }}>
               <Mic size={micIconSize} color={Colors.dark.success} style={{ opacity: isSpeaking ? 1 : 0 }} />
            </View>
            <View style={styles.textWrapper}>
                <Text style={nameStyle} numberOfLines={size === 'small' ? 2 : 1}>
                    {player.name}
                </Text>
                {player.selectedTitle && (
                    <Text style={titleStyle} numberOfLines={size === 'small' ? 2 : 1}>
                        {player.selectedTitle}
                    </Text>
                )}
            </View>
             {/* Spacer to balance the mic icon and center the text */}
            <View style={{ width: micIconSize }} />
        </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: '#2d3748', // fallback
    justifyContent: 'flex-end',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 12,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  disconnected: {
    opacity: 0.6,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
  },
  disconnectedIcon: {
      position: 'absolute',
      opacity: 0.8
  },
  hostIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(17, 24, 39, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 50,
  },
  textWrapper: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  name: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'IM-Fell',
    textAlign: 'center',
  },
  nameSmall: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: 'IM-Fell',
    textAlign: 'center',
  },
  title: {
    color: Colors.dark.game_gold,
    fontSize: 12,
    fontFamily: 'IM-Fell',
    textAlign: 'center',
    marginTop: 2,
  },
  titleSmall: {
    color: Colors.dark.game_gold,
    fontSize: 9,
    fontFamily: 'IM-Fell',
    textAlign: 'center',
    marginTop: 1,
  },
});

export default PlayerTile;
