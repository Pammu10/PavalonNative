



import React from 'react';
import { View, Text, StyleSheet, Alert, useWindowDimensions } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSocket } from '@/hooks/useSocket';
import { Player, Alignment, Role } from '@/types/types';
import PlayerTile from './PlayerTile';
import StyledButton from './StyledButton';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/Colors';
import { Skull } from 'lucide-react-native';
import { Image } from 'expo-image';

// Mapping from Role enum to the static image asset, as seen in RoleRevealScreen.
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

const AssassinationScreen = () => {
    const { gameState, socket } = useSocket();
    const { width } = useWindowDimensions();
    const numColumns = width < 450 ? 2 : 3;

    if (!gameState || !socket) {
        return <View style={styles.container} />;
    }

    const self = gameState.players.find(p => p.id === socket.id);
    
    // Any player on the Evil team can see the selection screen to help decide.
    const canSeeSelection = self?.alignment === Alignment.EVIL;

    // But only the assassin can actually take the action.
    const selfIsAssassin = self?.role === Role.ASSASSIN;

    const assassin = gameState.players.find(p => p.role === Role.ASSASSIN);
    const selectedTargetId = gameState.assassinationTargetId;

    const potentialTargets = gameState.players.filter(
        p => p.alignment === Alignment.GOOD
    );

    const handlePlayerPress = (player: Player) => {
        // Only the assassin can actually select targets
        if (!selfIsAssassin) return;

        Haptics.selectionAsync();
        const newTargetId = selectedTargetId === player.id ? null : player.id;
        socket.emit('updateAssassinationTarget', newTargetId);
    };

    const handleAssassinate = () => {
        if (!socket) {
            Alert.alert('Connection Error', 'Cannot perform action, not connected to server.');
            return;
        }
        if (!selectedTargetId) {
            Alert.alert('No Target', 'You must select a target to assassinate.');
            return;
        }

        const target = gameState.players.find(p => p.id === selectedTargetId);

        if (!target) {
            Alert.alert('Target Not Found', 'The selected player is no longer available. Please select another target.');
            return;
        }

        const onConfirmAssassination = () => {
            socket.emit('assassinate', selectedTargetId);
        };

        Alert.alert(
            'Confirm Assassination',
            `Are you sure you want to assassinate ${target.name}? This action is final.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Assassinate',
                    style: 'destructive',
                    onPress: onConfirmAssassination,
                },
            ]
        );
    };

    // View for Assassin and Evil Teammates
    if (canSeeSelection) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Skull size={48} color={Colors.dark.evil} />
                    <Text style={styles.title}>The Assassin Strikes</Text>
                    <Text style={styles.subtitle}>
                        {selfIsAssassin
                            ? 'Choose one player to assassinate. If you find Merlin, Evil wins.'
                            : `${assassin?.name || 'The Assassin'} is choosing a target. Guide them.`
                        }
                    </Text>
                </View>
                <FlatList
                    data={potentialTargets}
                    renderItem={({ item }) => (
                        <View style={[styles.tileWrapper, { flex: 1 / numColumns }]}>
                            <PlayerTile
                                player={item}
                                onPress={selfIsAssassin ? () => handlePlayerPress(item) : undefined}
                                isSelected={item.id === selectedTargetId}
                            />
                        </View>
                    )}
                    keyExtractor={(item) => item.id}
                    numColumns={numColumns}
                    key={numColumns}
                    scrollEnabled={false}
                    style={styles.list}
                    contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 20 }}
                />
                {selfIsAssassin && (
                    <View style={styles.footer}>
                        <StyledButton
                            title="Confirm Assassination"
                            onPress={handleAssassinate}
                            disabled={!selectedTargetId}
                            variant='danger'
                        />
                    </View>
                )}
            </View>
        );
    }

    // Spectator view for Good players
    return (
        <View style={styles.spectatorContainer}>
             <View style={[styles.imageCard, { shadowColor: Colors.dark.evil }]}>
                <Image
                    source={ROLE_IMAGES[Role.ASSASSIN]}
                    style={styles.roleImage}
                    contentFit="cover"
                    transition={500}
                />
            </View>
            <View style={styles.header}>
                <Text style={styles.title}>The Assassin Strikes</Text>
                <Text style={styles.subtitle}>{assassin?.name || 'The Assassin'} is choosing a target...</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        justifyContent: 'space-between',
    },
    spectatorContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    imageCard: {
        width: '80%',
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
    header: {
        paddingVertical: 20,
        paddingHorizontal: 15,
        alignItems: 'center',
    },
    title: {
        color: Colors.dark.text,
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 10,
        fontFamily: 'IM-Fell',
    },
    subtitle: {
        color: Colors.dark.icon,
        fontSize: 16,
        textAlign: 'center',
        marginTop: 5,
        paddingHorizontal: 10,
        fontFamily: 'IM-Fell',
    },
    list: {
        // No flex: 1
    },
    tileWrapper: {
        padding: 5,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: Colors.dark.border,
    }
});

export default AssassinationScreen;