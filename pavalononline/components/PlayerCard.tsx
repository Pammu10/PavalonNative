import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Colors from '@/constants/Colors';
import { Crown, User, X } from 'lucide-react-native';

interface PlayerCardProps {
  name: string;
  isHost: boolean;
  isSelf: boolean;
  onKick?: () => void;
  onPress?: () => void;
  isSelected?: boolean;
}

const PlayerCard = ({ name, isHost, isSelf, onKick, onPress, isSelected }: PlayerCardProps) => {
  const cardContent = (
    <View style={[styles.card, isSelected && styles.selectedCard]}>
      <View style={styles.playerInfo}>
        <User size={20} color={Colors.dark.icon} />
        <Text style={styles.playerName}>{name} {isSelf && '(You)'}</Text>
      </View>
      <View style={styles.icons}>
        {isHost && <Crown size={20} color="#FFD700" style={styles.hostIcon} />}
        {onKick && !onPress && ( // Only show kick if not selectable
          <TouchableOpacity onPress={onKick} style={styles.kickButton}>
            <X size={20} color={Colors.dark.danger} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {cardContent}
      </TouchableOpacity>
    );
  }

  return cardContent;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.dark.card,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: Colors.dark.primary,
    backgroundColor: Colors.dark.primaryMuted,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  playerName: {
    color: Colors.dark.text,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostIcon: {
    marginRight: 10,
  },
  kickButton: {
    padding: 5,
  },
});

export default PlayerCard;