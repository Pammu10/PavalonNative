

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import { Alignment, Player, Role } from '@/types/types';
import Colors from '@/constants/Colors';
import StyledButton from './StyledButton';
import QuestSummaryCard from './QuestSummaryCard';
import VoterStatusIndicator from './VoterStatusIndicator';
import { Image } from 'expo-image';

const ROLE_IMAGES: Record<Role, any> = {
    [Role.MERLIN]: require('../assets/images/characters/merlin.png'),
    [Role.PERCIVAL]: require('../assets/images/characters/percival.png'),
    [Role.LOYAL_SERVANT]: require('../assets/images/characters/loyal-servant.png'),
    [Role.MORGANA]: require('../assets/images/characters/morgana.png'),
    [Role.ASSASSIN]: require('../assets/images/characters/assassin.png'),
    [Role.MORDRED]: require('../assets/images/characters/mordred.png'),
    [Role.OBERON]: require('../assets/images/characters/oberon.png'),
    [Role.MINION]: require('../assets/images/characters/minion-of-mordred.png'),
};

const EndGameScreen = () => {
    const { gameState, socket } = useSocket();

    if (!gameState || !socket) return null;

    const self = gameState.players.find(p => p.id === socket.id);
    const { winner, endGameReason, players, questHistory, endGameReadyPlayers } = gameState;

    const bannerBgColor = !winner 
        ? Colors.dark.cardMuted 
        : winner === Alignment.GOOD 
            ? Colors.dark.good 
            : Colors.dark.evil;
    
    const bannerText = !winner ? "Game Unfinished" : `${winner} Team Wins!`;

    const handlePlayAgain = () => {
        socket.emit('playerReadyForNextGame');
    };

    const isReady = self ? endGameReadyPlayers.includes(self.id) : false;
    const connectedPlayers = players.filter(p => p.status === 'CONNECTED');
    
    const sortedPlayers = [...players].sort((a, b) => {
        if (a.alignment === b.alignment) {
             return (a.name || '').localeCompare(b.name || '');
        }
        return a.alignment === Alignment.EVIL ? -1 : 1; // Evil first
    });

    const RoleRow = ({ player }: { player: Player }) => {
        if (!player.role || !player.alignment) {
            return null;
        }
        const isEvil = player.alignment === Alignment.EVIL;
        const rowStyle = isEvil ? styles.evilRow : styles.goodRow;
        const roleImage = ROLE_IMAGES[player.role];
        const alignmentText = isEvil ? 'EVIL' : 'GOOD';
        const alignmentStyle = isEvil ? styles.evilText : styles.goodText;
    
        return (
            <View style={[styles.roleRow, rowStyle]}>
                <View style={styles.playerInfoContainer}>
                    <Image source={roleImage} style={styles.avatar} />
                    <View>
                        <Text style={styles.playerName}>{player.name}</Text>
                        <Text style={styles.roleName}>{player.role}</Text>
                    </View>
                </View>
                <Text style={[styles.alignmentText, alignmentStyle]}>{alignmentText}</Text>
            </View>
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <View style={[styles.winnerBanner, { backgroundColor: bannerBgColor }]}>
                <Text style={styles.winnerText}>{bannerText}</Text>
                <Text style={styles.reasonText}>{endGameReason}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Final Roles:</Text>
                <View style={styles.rolesContainer}>
                    {sortedPlayers.map(player => (
                        <RoleRow key={player.id} player={player} />
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Quest Chronicle</Text>
                {questHistory.map(quest => (
                    <React.Fragment key={quest.questNumber}>
                        {quest.status !== 'PENDING' && <QuestSummaryCard quest={quest} players={players} />}
                    </React.Fragment>
                ))}
            </View>
            
            <View style={styles.footer}>
                 <StyledButton
                    title={isReady ? 'Waiting for Others...' : 'Play Again'}
                    onPress={handlePlayAgain}
                    disabled={isReady}
                />
                 <VoterStatusIndicator
                    title="Rematch Status"
                    eligiblePlayers={connectedPlayers}
                    actedPlayerIds={endGameReadyPlayers}
                />
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
    },
    contentContainer: {
        padding: 15,
        paddingBottom: 40,
    },
    winnerBanner: {
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 20,
    },
    winnerText: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell'
    },
    reasonText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        marginTop: 5,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    section: {
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
    },
    sectionTitle: {
        color: Colors.dark.text,
        fontSize: 24,
        fontFamily: 'IM-Fell',
        marginBottom: 15,
        textAlign: 'center',
    },
    rolesContainer: {
        marginTop: 10,
    },
    roleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 10,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
    },
    goodRow: {
        backgroundColor: '#1E3A5C',
        borderColor: Colors.dark.good,
    },
    evilRow: {
        backgroundColor: '#5C1E29',
        borderColor: Colors.dark.evil,
    },
    playerInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#FFD700', // Gold
        marginRight: 15,
    },
    playerName: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    roleName: {
        color: Colors.dark.icon,
        fontSize: 14,
        fontFamily: 'IM-Fell',
        marginTop: 2,
    },
    alignmentText: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    goodText: {
        color: Colors.dark.good,
    },
    evilText: {
        color: Colors.dark.evil,
    },
    footer: {
        paddingVertical: 20,
    },
});


export default EndGameScreen;
