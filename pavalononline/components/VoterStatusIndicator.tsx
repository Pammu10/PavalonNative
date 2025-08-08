
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player } from '@/types/types';
import Colors from '@/constants/Colors';

interface VoterStatusIndicatorProps {
    title: string;
    eligiblePlayers: Player[];
    actedPlayerIds: string[];
}

const VoterStatusIndicator = ({ title, eligiblePlayers, actedPlayerIds }: VoterStatusIndicatorProps) => {
    if (eligiblePlayers.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.votersList}>
                {eligiblePlayers.map(player => {
                    const hasActed = actedPlayerIds.includes(player.id);
                    return (
                        <View key={player.id} style={styles.voterChip}>
                            <View style={[styles.dot, hasActed ? styles.votedDot : styles.pendingDot]} />
                            <Text style={styles.voterName}>{player.name}</Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: 15,
        alignItems: 'center',
    },
    title: {
        color: Colors.dark.icon,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        fontFamily: 'IM-Fell',
    },
    votersList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        paddingHorizontal: 10,
    },
    voterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.dark.card,
        borderRadius: 15,
        paddingVertical: 6,
        paddingHorizontal: 12,
        margin: 4,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },
    pendingDot: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: Colors.dark.icon,
    },
    votedDot: {
        backgroundColor: Colors.dark.success,
        borderColor: Colors.dark.success,
        borderWidth: 2,
    },
    voterName: {
        color: Colors.dark.text,
        fontSize: 14,
        fontFamily: 'IM-Fell',
    },
});

export default VoterStatusIndicator;
