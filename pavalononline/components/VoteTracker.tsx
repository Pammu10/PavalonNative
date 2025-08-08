
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { Skull } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface VoteTrackerProps {
    onPress: () => void;
}

const VoteTracker = ({ onPress }: VoteTrackerProps) => {
    const { gameState } = useSocket();
    const voteTrack = gameState?.voteTrack || 0;

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
    };

    return (
        <TouchableOpacity onPress={handlePress} style={styles.container} activeOpacity={0.8}>
            <Text style={styles.title}>VOTE TRACKER</Text>
            <View style={styles.skullsContainer}>
                {[...Array(5)].map((_, index) => (
                    <Skull
                        key={index}
                        size={32}
                        color={index < voteTrack ? Colors.dark.danger : Colors.dark.border}
                        fill={'transparent'}
                    />
                ))}
            </View>
            <Text style={styles.subtitle}>
                {voteTrack}/5 Rejections. Tap to view history.
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        paddingVertical: 15,
        backgroundColor: Colors.dark.cardMuted,
        marginTop: 15,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    title: {
        color: Colors.dark.icon,
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 10,
        fontFamily: 'IM-Fell',
    },
    skullsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
    },
    subtitle: {
        color: Colors.dark.icon,
        fontSize: 12,
        marginTop: 10,
        fontFamily: 'IM-Fell',
    }
});

export default VoteTracker;
