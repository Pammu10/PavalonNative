import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { GamePhase } from '@/types/types';

const GameHeader = () => {
    const { gameState, socket } = useSocket();

    if (!gameState || !socket) return null;

    const selfId = socket.id;
    const { phase, leader, currentQuest, players } = gameState;
    const currentQuestInfo = gameState.questHistory[currentQuest - 1];
    
    const getHeaderText = () => {
        const leaderName = leader?.id === selfId ? 'You' : leader?.name;

        switch(phase) {
            case GamePhase.ROLE_REVEAL:
                return "Learn your identity and purpose.";
            case GamePhase.TEAM_SELECTION:
                return leader?.id === selfId
                    ? `Assemble a team of ${currentQuestInfo.teamSize} for Quest ${currentQuest}.`
                    : `Await ${leaderName}'s team proposal.`;
            case GamePhase.TEAM_VOTE:
                return `Determine the fate of the proposed team.`;
            case GamePhase.QUEST_VOTE:
                const selfIsOnQuest = currentQuestInfo.team.some(p => p.id === selfId);
                return selfIsOnQuest
                    ? `Decide the outcome of Quest ${currentQuest}.`
                    : 'The quest team deliberates...';
            case GamePhase.QUEST_RESULT:
                return `The result of Quest ${currentQuest} is revealed...`;
            case GamePhase.ASSASSINATION:
                const assassin = players.find(p => p.role === 'Assassin');
                return assassin?.id === selfId
                    ? 'Identify and eliminate Merlin to secure victory.'
                    : `The Assassin prepares to strike...`;
            case GamePhase.END_GAME:
                return "The battle for the kingdom has concluded.";
            default:
                return "The story unfolds...";
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.sacredMissionTitle}>Your Sacred Mission</Text>
            <Text style={styles.headerText}>{getHeaderText()}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: 15,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    sacredMissionTitle: {
        color: '#FBBF24',
        fontSize: 28,
        fontFamily: 'IM-Fell',
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 4,
    },
    headerText: {
        color: Colors.dark.text,
        fontSize: 16,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
        lineHeight: 22,
    },
});

export default GameHeader;
