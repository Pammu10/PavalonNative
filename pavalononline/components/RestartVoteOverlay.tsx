

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import StyledButton from './StyledButton';
import { RefreshCw } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import VoterStatusIndicator from './VoterStatusIndicator';

const RestartVoteOverlay = () => {
    const { gameState, socket } = useSocket();
    const [timeLeft, setTimeLeft] = useState(30);

    const { restartVote } = gameState || {};
    const isVisible = !!restartVote;

    useEffect(() => {
        if (!restartVote) return;
        
        const interval = setInterval(() => {
            const endsAt = restartVote.endsAt;
            const now = Date.now();
            const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000));
            setTimeLeft(remaining);
        }, 1000);

        return () => clearInterval(interval);
    }, [restartVote]);

    if (!isVisible || !socket || !gameState || !restartVote) {
        return null;
    }

    const self = gameState.players.find(p => p.id === socket.id);
    const myVote = self ? restartVote.votes[self.id] : null;
    const connectedPlayers = gameState.players.filter(p => p.status === 'CONNECTED');
    const votedPlayerIds = Object.keys(restartVote.votes);

    const handleVote = (vote: 'yes' | 'no') => {
        socket.emit('voteOnRestart', vote);
    }

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={true}
        >
            <BlurView intensity={20} tint="dark" style={styles.blurOverlay}>
                <View style={styles.container}>
                    <RefreshCw size={32} color={Colors.dark.primary} style={{ marginBottom: 15 }}/>
                    <Text style={styles.title}>Restart Vote</Text>
                    <Text style={styles.description}>
                        {restartVote.initiatorName} has initiated a vote to restart the game.
                    </Text>
                    
                    <Text style={styles.timerText}>{timeLeft}s remaining</Text>
                    
                    {myVote ? (
                        <View style={styles.votedContainer}>
                            <Text style={styles.votedText}>You voted {myVote.toUpperCase()}</Text>
                        </View>
                    ) : (
                        <View style={styles.buttonContainer}>
                            <StyledButton title="Vote No" onPress={() => handleVote('no')} variant="danger" style={styles.button} />
                            <StyledButton title="Vote Yes" onPress={() => handleVote('yes')} style={styles.button} />
                        </View>
                    )}

                    <VoterStatusIndicator
                        title="Vote Status"
                        eligiblePlayers={connectedPlayers}
                        actedPlayerIds={votedPlayerIds}
                    />
                </View>
            </BlurView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    blurOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 70,
    },
    container: {
        backgroundColor: Colors.dark.card,
        borderRadius: 20,
        padding: 25,
        width: '90%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.dark.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.dark.text,
        fontFamily: 'IM-Fell',
    },
    description: {
        fontSize: 16,
        color: Colors.dark.icon,
        textAlign: 'center',
        marginTop: 10,
        marginBottom: 20,
        lineHeight: 22,
        fontFamily: 'IM-Fell',
    },
    timerText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.dark.primary,
        marginBottom: 25,
        fontFamily: 'IM-Fell',
    },
    votedContainer: {
        paddingVertical: 15,
        marginBottom: 15,
    },
    votedText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.dark.icon,
        paddingVertical: 20,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 15,
    },
    button: {
        flex: 1,
        marginHorizontal: 10,
    },
});

export default RestartVoteOverlay;
