import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { CheckCircle, ThumbsDown, ThumbsUp } from 'lucide-react-native';
import SwipeToVote from './SwipeToVote';
import VoterStatusIndicator from './VoterStatusIndicator';

const TeamVoteScreen = () => {
    const { gameState, socket } = useSocket();

    if (!gameState || !socket) return null;

    const self = gameState.players.find(p => p.id === socket.id);
    const currentQuest = gameState.questHistory[gameState.currentQuest - 1];
    const connectedPlayers = gameState.players.filter(p => p.status === 'CONNECTED');
    const votedPlayerIds = connectedPlayers.filter(p => p.hasVoted).map(p => p.id);

    const handleVote = (vote: 'APPROVE' | 'REJECT') => {
        socket.emit('voteOnTeam', vote);
    };

    const renderVoteStatus = () => {
        if (!self?.hasVoted) {
            return (
                <SwipeToVote
                    onVote={handleVote}
                    approveConfig={{ text: 'Approve', icon: ThumbsUp, type: 'APPROVE' }}
                    rejectConfig={{ text: 'Reject', icon: ThumbsDown, type: 'REJECT' }}
                />
            );
        }

        const myVote = currentQuest.votes.find(v => v.playerId === self.id)?.vote;

        if (myVote === 'APPROVE') {
            return (
                <View style={styles.votedContainer}>
                    <ThumbsUp size={48} color={Colors.dark.success} />
                    <Text style={[styles.waitingText, { color: Colors.dark.success }]}>Approved</Text>
                </View>
            );
        }

        if (myVote === 'REJECT') {
            return (
                <View style={styles.votedContainer}>
                    <ThumbsDown size={48} color={Colors.dark.danger} />
                    <Text style={[styles.waitingText, { color: Colors.dark.danger }]}>Rejected</Text>
                </View>
            );
        }

        // Fallback for the brief moment before the vote is registered in the state
        return (
            <View style={styles.votedContainer}>
                <CheckCircle size={48} color={Colors.dark.icon} />
                <Text style={styles.waitingText}>Vote Cast</Text>
            </View>
        );
    };


    return (
        <View style={styles.container}>
            <View style={styles.voteArea}>
                {renderVoteStatus()}
            </View>

            <VoterStatusIndicator
                title="Vote Status"
                eligiblePlayers={connectedPlayers}
                actedPlayerIds={votedPlayerIds}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-between',
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    voteArea: {
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
    },
    votedContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        flexGrow: 1,
    },
    waitingText: {
        color: Colors.dark.icon,
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 15,
        fontFamily: 'IM-Fell',
    },
});

export default TeamVoteScreen;
