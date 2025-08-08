import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Alert, useWindowDimensions, ActivityIndicator, TouchableOpacity, Share, ScrollView } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import StyledButton from './StyledButton';
import PlayerTile from './PlayerTile';
import { Role, Alignment } from '@/types/types';
import StyledCard from './StyledCard';
import { Users, LogOut, Copy } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { EVIL_PLAYER_COUNT, ROLES } from '@/constants/Game';
import RoleCard from './RoleCard';

const TOGGLEABLE_SPECIAL_ROLES = [
    { role: Role.PERCIVAL, alignment: Alignment.GOOD },
    { role: Role.MORGANA, alignment: Alignment.EVIL },
    { role: Role.MORDRED, alignment: Alignment.EVIL },
    { role: Role.OBERON, alignment: Alignment.EVIL },
];

const FinalCompositionView = ({ goodRoles, evilRoles }: { goodRoles: string[], evilRoles: string[] }) => (
    <View>
        <Text style={styles.finalCompTitle}>Final Team Composition</Text>
        <StyledCard style={styles.teamCardGood} contentContainerStyle={styles.teamCardContent}>
            <View style={styles.teamHeader}>
                <View style={[styles.teamDot, { backgroundColor: Colors.dark.good }]} />
                <Text style={styles.teamTitle}>Good Team</Text>
            </View>
            <Text style={styles.roleListText}>{goodRoles.join(', ')}</Text>
            <View style={styles.separator} />
            <Text style={styles.totalPlayersText}>Total: {goodRoles.length} players</Text>
        </StyledCard>
        <StyledCard style={styles.teamCardEvil} contentContainerStyle={styles.teamCardContent}>
            <View style={styles.teamHeader}>
                <View style={[styles.teamDot, { backgroundColor: Colors.dark.evil }]} />
                <Text style={styles.teamTitle}>Evil Team</Text>
            </View>
            <Text style={styles.roleListText}>{evilRoles.join(', ')}</Text>
            <View style={styles.separator} />
            <Text style={styles.totalPlayersText}>Total: {evilRoles.length} players</Text>
        </StyledCard>
        <View style={styles.sectionSeparator} />
    </View>
);

const HostRoleSelectionView = ({ selectedRoles, onToggleRole }: { selectedRoles: Role[], onToggleRole: (role: Role) => void }) => {
    const goodRoles = TOGGLEABLE_SPECIAL_ROLES.filter(r => r.alignment === Alignment.GOOD);
    const evilRoles = TOGGLEABLE_SPECIAL_ROLES.filter(r => r.alignment === Alignment.EVIL);

    return (
        <View>
            <Text style={styles.finalCompTitle}>Add Special Roles</Text>
            
            <Text style={styles.roleSectionTitleGood}>Special Good Roles</Text>
            {goodRoles.map(({ role }) => (
                <RoleCard
                    key={role}
                    role={role}
                    isSelected={selectedRoles.includes(role)}
                    onToggle={onToggleRole}
                    disabled={false}
                />
            ))}

            <Text style={styles.roleSectionTitleEvil}>Special Evil Roles</Text>
            {evilRoles.map(({ role }) => (
                <RoleCard
                    key={role}
                    role={role}
                    isSelected={selectedRoles.includes(role)}
                    onToggle={onToggleRole}
                    disabled={false}
                />
            ))}
        </View>
    );
}

const GameLobby = () => {
    const { gameState, socket } = useSocket();
    const { width } = useWindowDimensions();
    const router = useRouter();
    const [isLeaving, setIsLeaving] = useState(false);

    if (!gameState || !socket) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Error: Game state unavailable.</Text>
            </View>
        );
    }

    const { players, roomCode, selectedRoles = [] } = gameState;
    const self = players.find(p => p.id === socket.id);
    const isHost = self?.isHost ?? false;
    const playerCount = players.length;
    const numColumns = width < 450 ? 2 : 3;
    
    const { finalGoodRoles, finalEvilRoles, isGameStartable, validationError } = useMemo(() => {
        if (playerCount < 5) return { finalGoodRoles: [], finalEvilRoles: [], isGameStartable: false, validationError: 'Requires 5+ players' };

        const requiredEvil = EVIL_PLAYER_COUNT[playerCount as keyof typeof EVIL_PLAYER_COUNT];
        const requiredGood = playerCount - requiredEvil;

        let currentRoles: Role[] = [Role.MERLIN, Role.ASSASSIN, ...selectedRoles];
        
        const selectedEvilCount = currentRoles.filter(r => ROLES[r].alignment === Alignment.EVIL).length;
        const selectedGoodCount = currentRoles.filter(r => ROLES[r].alignment === Alignment.GOOD).length;

        const minionsToAdd = requiredEvil - selectedEvilCount;
        const servantsToAdd = requiredGood - selectedGoodCount;

        if (minionsToAdd > 0) {
            currentRoles.push(...Array(minionsToAdd).fill(Role.MINION));
        }
        if (servantsToAdd > 0) {
            currentRoles.push(...Array(servantsToAdd).fill(Role.LOYAL_SERVANT));
        }

        const finalGoodRoleNames = currentRoles.filter(r => ROLES[r].alignment === Alignment.GOOD).map(r => r.toString());
        const finalEvilRoleNames = currentRoles.filter(r => ROLES[r].alignment === Alignment.EVIL).map(r => r.toString());
        
        let error = null;
        if (currentRoles.length !== playerCount) error = `Role count (${currentRoles.length}) must match player count (${playerCount}).`;
        if (minionsToAdd < 0) error = 'Too many special evil roles selected.';
        if (servantsToAdd < 0) error = 'Too many special good roles selected.';
        const hasMorgana = selectedRoles.includes(Role.MORGANA);
        const hasPercival = selectedRoles.includes(Role.PERCIVAL);
        if (hasMorgana !== hasPercival) error = 'Morgana and Percival must be played together.';

        return {
            finalGoodRoles: finalGoodRoleNames,
            finalEvilRoles: finalEvilRoleNames,
            isGameStartable: error === null,
            validationError: error,
            fullRoleList: currentRoles
        };
    }, [playerCount, selectedRoles]);

    const handleToggleRole = (role: Role) => {
        if (!isHost) return;
        const newSelection = new Set(selectedRoles);
        
        const toggle = (r: Role) => {
            if (newSelection.has(r)) newSelection.delete(r);
            else newSelection.add(r);
        };

        toggle(role);
        if (role === Role.MORGANA) toggle(Role.PERCIVAL);
        if (role === Role.PERCIVAL) toggle(Role.MORGANA);
        
        socket?.emit('updateSelectedRoles', Array.from(newSelection));
    };
    
    const handleLeaveRoom = () => {
        setIsLeaving(true);
        socket?.emit('leaveRoom');
    };
    
    const handleStartGame = () => {
        if (!isGameStartable) {
            Alert.alert("Invalid Game Setup", validationError || "Please check the role selection.");
            return;
        }
        const fullRoleList = [...finalGoodRoles, ...finalEvilRoles];
        socket?.emit('startGame', { selectedRoles: fullRoleList });
    };

    const handleKickPlayer = (playerId: string) => {
        Alert.alert(
            "Kick Player", "Are you sure you want to kick this player?",
            [{ text: "Cancel", style: "cancel" }, { text: "Kick", style: "destructive", onPress: () => socket?.emit('kickPlayer', playerId) }]
        );
    }

    const handleInvite = () => {
        router.push('/(tabs)/social');
    };

    const onCopy = async () => {
        if (roomCode) {
            await Clipboard.setStringAsync(roomCode);
            Alert.alert("Copied!", `${roomCode} has been copied to your clipboard.`);
        }
    };


    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
                <Text style={styles.title}>Game Lobby</Text>
                <Text style={styles.subtitle}>Waiting for players to join...</Text>
            </View>
            
            <View style={styles.topActionsContainer}>
                <TouchableOpacity style={styles.actionButton} onPress={handleInvite}>
                    <Users size={18} color={Colors.dark.text} />
                    <Text style={styles.actionButtonText}>Invite Friends</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.leaveButton]} onPress={handleLeaveRoom}>
                    <LogOut size={18} color={Colors.dark.text} />
                    <Text style={styles.actionButtonText}>Leave</Text>
                </TouchableOpacity>
            </View>

            <StyledCard style={styles.card}>
                <View style={styles.roomCodeContent}>
                    <Text style={styles.roomCodeLabel}>ROOM CODE</Text>
                    <TouchableOpacity style={styles.roomCodeBox} onPress={onCopy}>
                        <Text style={styles.roomCodeText}>{roomCode}</Text>
                        <Copy size={24} color={Colors.dark.game_gold} />
                    </TouchableOpacity>
                </View>
            </StyledCard>

            <Text style={styles.playersHeader}>Players ({playerCount}/10)</Text>
            <View style={styles.playerGrid}>
                {players.map(item => (
                    <View key={item.id} style={[styles.tileWrapper, { flexBasis: `${100 / numColumns}%` }]}>
                        <PlayerTile 
                            player={item}
                            onLongPress={isHost && item.id !== socket?.id ? () => handleKickPlayer(item.id) : undefined}
                        />
                    </View>
                ))}
            </View>

            {playerCount >= 5 && (
                <View style={{marginTop: 25}}>
                    <FinalCompositionView goodRoles={finalGoodRoles} evilRoles={finalEvilRoles} />
                    {isHost && (
                        <HostRoleSelectionView selectedRoles={selectedRoles} onToggleRole={handleToggleRole} />
                    )}
                </View>
            )}
            
            {isHost && (
                <View style={styles.hostActions}>
                     {playerCount === 2 && (
                        <StyledButton
                            title="Start Dragon's Breath (2P)"
                            onPress={() => socket?.emit('startDragonsBreath')}
                            style={[styles.startButton, {backgroundColor: '#B58A3F'}]}
                            textStyle={[styles.startButtonText, {color: '#FFFFFF'}]}
                            disabled={isLeaving}
                        />
                    )}
                    <StyledButton
                        title="Start Game"
                        onPress={handleStartGame}
                        disabled={!isGameStartable || isLeaving}
                        style={styles.startButton}
                        textStyle={styles.startButtonText}
                    />
                </View>
            )}

            {isLeaving && (
                <View style={styles.leavingContainer}>
                    <ActivityIndicator color={Colors.dark.primary} />
                    <Text style={styles.waitingText}>Leaving lobby...</Text>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 150,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        color: Colors.dark.danger,
        fontSize: 18,
    },
    header: {
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontFamily: 'IM-Fell',
        fontSize: 42,
        color: Colors.dark.game_gold,
        textShadowColor: 'rgba(255, 199, 0, 0.5)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    subtitle: {
        fontFamily: 'IM-Fell',
        fontSize: 16,
        color: Colors.dark.icon,
        marginTop: 4,
    },
    topActionsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 15,
        marginBottom: 20,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(55, 65, 81, 0.8)',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(107, 114, 128, 0.8)',
    },
    leaveButton: {
        backgroundColor: 'rgba(185, 28, 28, 0.8)',
        borderColor: 'rgba(220, 38, 38, 0.8)',
    },
    actionButtonText: {
        color: Colors.dark.text,
        fontSize: 14,
        fontWeight: '600',
    },
    card: {
        marginBottom: 25,
    },
    roomCodeContent: {
        alignItems: 'center',
        padding: 20,
    },
    roomCodeLabel: {
        color: Colors.dark.icon,
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    roomCodeBox: {
        backgroundColor: 'rgba(26, 28, 29, 0.7)',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        marginTop: 10,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    roomCodeText: {
        color: '#FFFFFF',
        fontSize: 28,
        fontFamily: 'IM-Fell',
        letterSpacing: 3,
        marginRight: 15,
    },
    playersHeader: {
        fontFamily: 'IM-Fell',
        fontSize: 24,
        color: Colors.dark.game_gold,
        textAlign: 'center',
        marginBottom: 15,
    },
    playerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -8,
    },
    tileWrapper: {
        padding: 8,
    },
    hostActions: {
        marginTop: 20,
    },
    startButton: {
        backgroundColor: Colors.dark.primary,
        paddingVertical: 18,
        borderRadius: 12,
        marginBottom: 10,
    },
    startButtonText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    waitingText: {
        color: Colors.dark.icon,
        fontSize: 14,
        textAlign: 'center',
        paddingVertical: 15,
        fontFamily: 'IM-Fell',
    },
    leavingContainer: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    finalCompTitle: {
        fontFamily: 'IM-Fell',
        fontSize: 28,
        color: Colors.dark.game_gold,
        textAlign: 'center',
        marginBottom: 15,
    },
    teamCardGood: {
        marginBottom: 15,
        borderColor: Colors.dark.good,
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
    },
    teamCardEvil: {
        marginBottom: 15,
        borderColor: Colors.dark.evil,
        backgroundColor: 'rgba(208, 2, 27, 0.1)',
    },
    teamCardContent: {
        padding: 20,
    },
    teamHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    teamDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 10,
    },
    teamTitle: {
        fontFamily: 'IM-Fell',
        fontSize: 22,
        color: Colors.dark.text,
    },
    roleListText: {
        fontFamily: 'IM-Fell',
        fontSize: 16,
        color: Colors.dark.icon,
        lineHeight: 24,
    },
    separator: {
        height: 1,
        backgroundColor: Colors.dark.border,
        marginVertical: 15,
    },
    totalPlayersText: {
        fontFamily: 'IM-Fell',
        fontSize: 18,
        color: Colors.dark.text,
        fontWeight: 'bold',
        textAlign: 'right',
    },
    sectionSeparator: {
        height: 1,
        backgroundColor: Colors.dark.border,
        marginVertical: 25,
    },
    roleSectionTitleGood: {
        fontFamily: 'IM-Fell',
        fontSize: 20,
        color: Colors.dark.good,
        textAlign: 'center',
        marginBottom: 15,
    },
    roleSectionTitleEvil: {
        fontFamily: 'IM-Fell',
        fontSize: 20,
        color: Colors.dark.evil,
        textAlign: 'center',
        marginBottom: 15,
    },
});

export default GameLobby;
