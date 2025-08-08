import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import { Alignment } from '@/types/types';
import Colors from '@/constants/Colors';
import { ShieldCheck, ShieldX, CheckCircle } from 'lucide-react-native';
import SwipeToVote from './SwipeToVote';

const QuestVoteScreen = () => {
    const { gameState, socket } = useSocket();

    if (!gameState || !socket) return null;

    const self = gameState.players.find(p => p.id === socket.id);
    const currentQuest = gameState.questHistory[gameState.currentQuest - 1];
    const isOnQuest = currentQuest.team.some(p => p.id === self?.id);
    const teamOnQuest = currentQuest.team;
    const votedPlayerIds = teamOnQuest.filter(p => p.hasVoted).map(p => p.id);

    const handleVote = (vote: 'SUCCESS' | 'FAIL') => {
        socket.emit('voteOnQuest', vote as any);
    };

    if (!self) return null;
    
    return (
        <View style={styles.container}>
            <View style={styles.statusContainer}>
                <Text style={styles.missionTitle}>Mission Team Status</Text>
                {teamOnQuest.map(player => {
                    const hasVoted = votedPlayerIds.includes(player.id);
                    return (
                        <View key={player.id} style={styles.playerRow}>
                            <View style={[styles.dot, hasVoted ? styles.votedDot : styles.pendingDot]} />
                            <Text style={styles.playerName}>{player.name}</Text>
                        </View>
                    );
                })}
            </View>

            {self.hasVoted ? (
                 <View style={styles.votedContainer}>
                    <CheckCircle size={48} color={Colors.dark.icon} />
                    <Text style={styles.waitingText}>Vote Cast</Text>
                </View>
            ) : isOnQuest ? (
                <View style={styles.voteArea}>
                    <SwipeToVote
                        onVote={handleVote as any}
                        approveConfig={{ text: 'Success', icon: ShieldCheck, type: 'SUCCESS' }}
                        rejectConfig={{ text: 'Fail', icon: ShieldX, type: 'FAIL' }}
                        canReject={self.alignment === Alignment.EVIL}
                    />
                </View>
            ) : (
                 <View style={styles.votedContainer}>
                    <Text style={styles.waitingText}>Waiting for team to vote...</Text>
                </View>
            )}

            
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        width: '100%',
    },
    statusContainer: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
    },
    missionTitle: {
        color: Colors.dark.text,
        fontSize: 20,
        fontFamily: 'IM-Fell',
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 15,
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12,
    },
    pendingDot: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: Colors.dark.icon,
    },
    votedDot: {
        backgroundColor: Colors.dark.primary,
        borderColor: Colors.dark.primary,
        borderWidth: 2,
    },
    playerName: {
        color: Colors.dark.text,
        fontSize: 16,
        fontFamily: 'IM-Fell',
    },
    voteArea: {
        height: 120,
        width: '100%',
    },
    votedContainer: {
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
    },
    waitingText: {
        color: Colors.dark.icon,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
        marginTop: 10,
    }
});

export default QuestVoteScreen;
