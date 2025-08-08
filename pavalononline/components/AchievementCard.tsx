
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/Colors';
import { getIconComponent } from '@/constants/Customization';

export interface AchievementCardProps {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
}

const AchievementCard = ({ name, description, icon, unlocked }: AchievementCardProps) => {
    const IconComponent = getIconComponent(icon);
    
    return (
        <View style={[styles.card, !unlocked && styles.lockedCard]}>
            <View style={[styles.iconContainer, unlocked ? styles.unlockedIconContainer : styles.lockedIconContainer]}>
                <IconComponent color={unlocked ? Colors.dark.primary : Colors.dark.icon} size={28} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.description}>{description}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    lockedCard: {
        opacity: 0.6,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    unlockedIconContainer: {
        backgroundColor: Colors.dark.primaryMuted,
    },
    lockedIconContainer: {
        backgroundColor: Colors.dark.cardMuted,
    },
    textContainer: {
        flex: 1,
    },
    name: {
        color: Colors.dark.text,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    description: {
        color: Colors.dark.icon,
        fontSize: 12,
        marginTop: 2,
        fontFamily: 'IM-Fell',
    },
});

export default AchievementCard;
