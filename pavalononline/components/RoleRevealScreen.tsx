


import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSocket } from '@/hooks/useSocket';
import { Player, Role, Alignment } from '@/types/types';
import { ROLES } from '@/constants/Game';
import Colors from '@/constants/Colors';
import StyledButton from './StyledButton';
import { Eye, Lightbulb } from 'lucide-react-native';
import PlayerTile from './PlayerTile';
import { Image } from 'expo-image';
import VoterStatusIndicator from './VoterStatusIndicator';

// Mapping from Role enum to the static image asset.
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


const RoleRevealScreen = () => {
    const { gameState, socket } = useSocket();
    const self = gameState?.players.find(p => p.id === socket?.id);
    const selfRole = self?.role;
    const { width } = useWindowDimensions();
    const numColumns = width < 450 ? 2 : 3;

    if (!gameState || !self || !selfRole) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Waiting for role assignment...</Text>
            </View>
        );
    }
    
    const roleInfo = ROLES[selfRole];
    const isGood = roleInfo.alignment === Alignment.GOOD;
    const roleImage = ROLE_IMAGES[selfRole];
    const roleColor = isGood ? Colors.dark.good : Colors.dark.evil;

    const getVisiblePlayers = (): Player[] => {
        if (!gameState || !self || !self.role) return [];
        const { players } = gameState;

        switch (self.role) {
            case Role.MERLIN:
                return players.filter(p =>
                    p.id !== self.id &&
                    p.alignment === Alignment.EVIL &&
                    p.role !== Role.MORDRED
                );
            case Role.PERCIVAL:
                return players.filter(p => p.role === Role.MERLIN || p.role === Role.MORGANA);
            case Role.MORGANA:
            case Role.ASSASSIN:
            case Role.MINION:
            case Role.MORDRED:
                return players.filter(p =>
                    p.id !== self.id &&
                    p.alignment === Alignment.EVIL &&
                    p.role !== Role.OBERON
                );
            default:
                return [];
        }
    };

    const visiblePlayers = getVisiblePlayers();
    
    const handleReady = () => {
        socket?.emit('playerReady');
    };

    const isReady = gameState.readyPlayers.includes(self.id);

    return (
        <View style={styles.container}>
            
            <View style={[styles.imageCard, { shadowColor: roleColor }]}>
                <Image
                    source={roleImage}
                    style={styles.roleImage}
                    contentFit="cover"
                    transition={500}
                />
            </View>

            <View style={styles.roleCard}>
                <Text style={styles.roleTitle}>{selfRole}</Text>
                <Text style={[styles.roleAlignment, { color: roleColor }]}>{roleInfo.alignment} Alliance</Text>
                <Text style={styles.description}>{roleInfo.description}</Text>
            </View>
            
            <View style={styles.visionCard}>
                <View style={styles.visionHeader}>
                    <Lightbulb color={Colors.dark.icon} size={20} />
                    <Text style={styles.visionTitle}>Strategic Advice</Text>
                </View>
                <View style={styles.visionBody}>
                    <Text style={styles.visionText}>{roleInfo.strategy}</Text>
                </View>
            </View>

            <View style={styles.visionCard}>
                <View style={styles.visionHeader}>
                    <Eye color={Colors.dark.icon} size={20} />
                    <Text style={styles.visionTitle}>Your Vision</Text>
                </View>
                <View style={styles.visionBody}>
                    <Text style={styles.visionText}>{roleInfo.vision}</Text>
                    {visiblePlayers.length > 0 ? (
                        <FlatList
                            data={visiblePlayers}
                            renderItem={({ item }) => (
                                <View style={[styles.tileWrapper, { flex: 1 / numColumns }]}>
                                    <PlayerTile
                                        player={item}
                                        isKnownAs={selfRole === Role.PERCIVAL ? 'Mystic' : 'Evil'}
                                    />
                                </View>
                            )}
                            keyExtractor={item => item.id}
                            numColumns={numColumns}
                            key={numColumns}
                            scrollEnabled={false}
                        />
                    ) : (
                         <Text style={styles.visionPlayerName}>You see no one.</Text>
                    )}
                </View>
            </View>

            <View style={styles.footer}>
                <StyledButton title={isReady ? "Waiting for Others..." : "I Understand My Role"} onPress={handleReady} disabled={isReady} />
                <VoterStatusIndicator
                    title="Ready Status"
                    eligiblePlayers={gameState.players}
                    actedPlayerIds={gameState.readyPlayers}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        padding: 15,
        paddingBottom: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.dark.text,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    imageCard: {
        width: '90%',
        aspectRatio: 3 / 4,
        alignSelf: 'center',
        borderRadius: 20,
        marginBottom: 30,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.8,
        shadowRadius: 20,
        elevation: 20,
        backgroundColor: Colors.dark.card,
    },
    roleImage: {
        width: '100%',
        height: '100%',
        borderRadius: 20,
    },
    roleCard: {
        backgroundColor: Colors.dark.card,
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    roleTitle: {
        fontFamily: 'IM-Fell',
        fontSize: 36,
        fontWeight: 'bold',
        color: Colors.dark.text,
    },
    roleAlignment: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 4,
        marginBottom: 15,
        fontFamily: 'IM-Fell',
    },
    description: {
        color: Colors.dark.text,
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        fontFamily: 'IM-Fell',
    },
    visionCard: {
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    visionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
    },
    visionTitle: {
        color: Colors.dark.text,
        fontSize: 20,
        fontWeight: 'bold',
        marginLeft: 10,
        fontFamily: 'IM-Fell',
    },
    visionBody: {
        padding: 15,
    },
    visionText: {
        color: Colors.dark.icon,
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 15,
        fontFamily: 'IM-Fell',
    },
    tileWrapper: {
        padding: 5,
    },
    visionPlayerName: {
        color: Colors.dark.text,
        fontSize: 16,
        textAlign: 'center',
        paddingVertical: 20,
        fontFamily: 'IM-Fell',
    },
    footer: {
        marginTop: 'auto',
        paddingTop: 20,
    },
});

export default RoleRevealScreen;