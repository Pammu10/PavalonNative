


import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Alert, useWindowDimensions } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSocket } from '@/hooks/useSocket';
import { Player, Role, Alignment } from '@/types/types';
import PlayerTile from './PlayerTile';
import StyledButton from './StyledButton';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/Colors';

const TeamSelectionScreen = () => {
    const { gameState, socket } = useSocket();
    const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
    const { width } = useWindowDimensions();
    const numColumns = width < 450 ? 2 : 3;

    const selfId = socket?.id;
    const self = gameState?.players.find(p => p.id === selfId);
    const isLeader = gameState?.leader?.id === selfId;
    const currentQuest = gameState?.questHistory[gameState.currentQuest - 1];
    const teamSize = currentQuest?.teamSize || 0;

    const displayedTeam = isLeader ? selectedPlayerIds : (gameState?.pendingTeam || []);

    const knownPlayers = useMemo(() => {
        const knownMap = new Map<string, 'Evil' | 'Mystic'>();
        if (!gameState || !self || !self.role) return knownMap;
        const { players } = gameState;

        let visiblePlayers: Player[] = [];
        let type: 'Evil' | 'Mystic' = 'Evil';

        switch (self.role) {
            case Role.MERLIN:
                visiblePlayers = players.filter(p => p.id !== self.id && p.alignment === Alignment.EVIL && p.role !== Role.MORDRED);
                break;
            case Role.PERCIVAL:
                visiblePlayers = players.filter(p => p.role === Role.MERLIN || p.role === Role.MORGANA);
                type = 'Mystic';
                break;
            case Role.MORGANA:
            case Role.ASSASSIN:
            case Role.MINION:
            case Role.MORDRED:
                visiblePlayers = players.filter(p => p.id !== self.id && p.alignment === Alignment.EVIL && p.role !== Role.OBERON);
                break;
        }

        visiblePlayers.forEach(p => knownMap.set(p.id, type));
        return knownMap;
    }, [gameState, self]);

    useEffect(() => {
        if (isLeader) {
            setSelectedPlayerIds([]);
        }
    }, [isLeader, gameState?.leader?.id]);

    const handleUpdatePendingTeam = useCallback((ids: string[]) => {
        socket?.emit('updatePendingTeam', ids);
    }, [socket]);

    const handlePlayerPress = (player: Player) => {
        if (!isLeader) return;

        Haptics.selectionAsync();
        let newSelectedIds;
        
        if (selectedPlayerIds.includes(player.id)) {
            newSelectedIds = selectedPlayerIds.filter(id => id !== player.id);
        } else {
            if(selectedPlayerIds.length < teamSize) {
                newSelectedIds = [...selectedPlayerIds, player.id];
            } else {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                Alert.alert("Team Full", `You can only select ${teamSize} players for this quest.`);
                newSelectedIds = selectedPlayerIds;
            }
        }
        
        setSelectedPlayerIds(newSelectedIds);
        handleUpdatePendingTeam(newSelectedIds);
    };

    const handleProposeTeam = () => {
        if (selectedPlayerIds.length !== teamSize) {
            Alert.alert('Invalid Team Size', `You must select exactly ${teamSize} players.`);
            return;
        }
        socket?.emit('selectTeam', selectedPlayerIds);
    };

    if (!gameState || !currentQuest) {
        return <View style={styles.container} />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>
                    {isLeader ? 'You are the Leader' : `${gameState.leader?.name} is proposing`}
                </Text>
                <Text style={styles.selectionCount}>
                     Select {teamSize} for Quest {gameState.currentQuest} ({displayedTeam.length}/{teamSize})
                </Text>
            </View>
            <FlatList
                data={gameState.players}
                renderItem={({ item }) => (
                    <View style={[styles.tileWrapper, { flex: 1 / numColumns }]}>
                        <PlayerTile
                            player={item}
                            onPress={isLeader ? () => handlePlayerPress(item) : undefined}
                            isSelected={displayedTeam.includes(item.id)}
                            isLeader={item.id === gameState.leader?.id}
                            isKnownAs={knownPlayers.get(item.id) || null}
                        />
                    </View>
                )}
                keyExtractor={(item) => item.id}
                numColumns={numColumns}
                key={numColumns}
                style={styles.list}
                scrollEnabled={false}
                contentContainerStyle={{ paddingHorizontal: 10 }}
            />
            {isLeader && (
                <View style={styles.footer}>
                    <StyledButton
                        title="Propose Team"
                        onPress={handleProposeTeam}
                        disabled={selectedPlayerIds.length !== teamSize}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        justifyContent: 'space-between'
    },
    header: {
        paddingTop: 20,
        paddingBottom: 10,
        alignItems: 'center'
    },
    title: {
        color: Colors.dark.text,
        fontSize: 22,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    list: {
        // No flex: 1
    },
    tileWrapper: {
        padding: 5,
    },
    selectionCount: {
        color: Colors.dark.icon,
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingVertical: 10,
        fontFamily: 'IM-Fell',
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#2A2D2E',
    }
});

export default TeamSelectionScreen;