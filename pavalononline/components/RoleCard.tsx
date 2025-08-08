import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Colors from '@/constants/Colors';
import { Role, Alignment } from '@/types/types';
import { ROLES } from '@/constants/Game';

interface RoleCardProps {
  role: Role;
  isSelected: boolean;
  onToggle: (role: Role) => void;
  disabled: boolean;
}

const RoleCard = ({ role, isSelected, onToggle, disabled }: RoleCardProps) => {
  const roleInfo = ROLES[role];
  const isGood = roleInfo.alignment === Alignment.GOOD;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isSelected && (isGood ? styles.selectedGoodCard : styles.selectedEvilCard),
        disabled && styles.disabledCard
      ]}
      onPress={() => onToggle(role)}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <View style={styles.infoContainer}>
        <Text style={[styles.roleName, isGood ? styles.goodText : styles.evilText]}>{role}</Text>
        <Text style={styles.description}>{roleInfo.description}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C2A44', // Dark navy blue
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3A4B7A', // Lighter navy blue border
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  selectedGoodCard: {
    borderColor: Colors.dark.good,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
  },
  selectedEvilCard: {
    borderColor: Colors.dark.evil,
     backgroundColor: 'rgba(208, 2, 27, 0.2)',
  },
  disabledCard: {
    opacity: 0.5,
  },
  infoContainer: {
    flex: 1,
    marginRight: 10,
  },
  roleName: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'IM-Fell',
    marginBottom: 4,
  },
  goodText: {
    color: '#63B3ED', // Light Blue
  },
  evilText: {
    color: '#F56565', // Light Red
  },
  description: {
    color: Colors.dark.icon,
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'IM-Fell',
  },
});

export default React.memo(RoleCard);
