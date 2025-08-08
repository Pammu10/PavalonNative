

import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, Share, ScrollView } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import * as Linking from 'expo-linking';
import { useSocket } from '@/hooks/useSocket';
import { ROLES } from '@/constants/Game';
import Colors from '@/constants/Colors';
import * as Haptics from 'expo-haptics';
import { Eye, Share2 } from 'lucide-react-native';
import { GamePhase, Player, Role, Alignment } from '@/types/types';
import ConnectionStatusIndicator from './ConnectionStatusIndicator';
import PlayerTile from './PlayerTile';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';


const InGameHeader = () => {
    const insets = useSafeAreaInsets();
    const [isVisionExpanded, setIsVisionExpanded] = useState(false);
    const { gameState, socket } = useSocket();

    const handleVisionToggle = () => {
        setIsVisionExpanded(!isVisionExpanded);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };
    

    if (!gameState || !socket) {
        return <View style={[styles.headerContainer, { paddingTop: insets.top + 10, paddingBottom: 12 }]} />;
    }

    const self = gameState.players.find(p => p.id === socket.id);
    const roleInfo = self?.role ? ROLES[self.role] : null;
    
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

    const visiblePlayers = useMemo(() => getVisiblePlayers(), [gameState, self]);

    const onShare = async () => {
        if (gameState?.roomCode) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            try {
                const url = Linking.createURL(`join/${gameState.roomCode}`);
                await Share.share({
                    message: `Join my Pavalon game!\nRoom Code: ${gameState.roomCode}\n\nOr click the link to join automatically:\n${url}`,
                    url: url
                });
            } catch (error: any) {
                Alert.alert("Sharing Failed", "Could not open the share dialog.");
            }
        }
    };

    const renderRightContent = () => {
        if (gameState.phase === GamePhase.LOBBY) {
            return <ConnectionStatusIndicator />;
        }
        
        if (roleInfo) {
            return (
                <TouchableOpacity style={styles.visionButton} onPress={handleVisionToggle}>
                    <Eye size={24} color={Colors.dark.primary} />
                    <Text style={styles.visionButtonText}>{isVisionExpanded ? 'Hide' : 'Vision'}</Text>
                </TouchableOpacity>
            );
        }

        return null;
    }

    return (
        <>
            <View style={[styles.headerContainer, { paddingTop: insets.top + 10 }]}>
                <TouchableOpacity style={styles.left} onPress={onShare} activeOpacity={0.7}>
                    <Text style={styles.roomCodeLabel}>ROOM CODE</Text>
                    <View style={styles.roomCodeContainer}>
                      <Text style={styles.roomCode}>{gameState.roomCode}</Text>
                      <Share2 size={12} color={Colors.dark.icon} style={{ marginLeft: 5 }} />
                    </View>
                </TouchableOpacity>
                <View style={styles.center}>
                    <Text style={styles.playerName} numberOfLines={1}>{self?.name || 'Player'}</Text>
                    <Text style={styles.playerRole} numberOfLines={1}>{self?.role || 'No Role Assigned'}</Text>
                </View>
                <View style={styles.right}>
                    {renderRightContent()}
                </View>
            </View>

            <Modal
                animationType="fade"
                transparent={true}
                visible={isVisionExpanded}
                onRequestClose={handleVisionToggle}
            >
                <BlurView intensity={20} tint="dark" style={styles.modalBlurView}>
                    <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={handleVisionToggle}>
                        <TouchableOpacity activeOpacity={1}>
                             <View style={styles.modalContent}>
                                <ScrollView contentContainerStyle={styles.visionContent}>
                                    <Text style={styles.modalTitle}>{self?.role} Vision</Text>
                                    <Text style={styles.modalText}>{roleInfo?.vision}</Text>
                                    
                                    <View style={styles.visionPlayerContainer}>
                                        {visiblePlayers.length > 0 ? (
                                            <FlatList
                                                data={visiblePlayers}
                                                horizontal
                                                showsHorizontalScrollIndicator={false}
                                                renderItem={({ item }) => (
                                                    <View style={styles.tileWrapper}>
                                                        <PlayerTile
                                                            player={item}
                                                            isKnownAs={self?.role === Role.PERCIVAL ? 'Mystic' : 'Evil'}
                                                        />
                                                    </View>
                                                )}
                                                keyExtractor={item => item.id}
                                                contentContainerStyle={{ paddingHorizontal: 10 }}
                                            />
                                        ) : (
                                            <Text style={styles.noOneSeenText}>You see no one.</Text>
                                        )}
                                    </View>
                                </ScrollView>
                                <View style={styles.closeButtonContainer}>
                                    <TouchableOpacity onPress={handleVisionToggle} style={styles.closeButton}>
                                        <Text style={styles.closeButtonText}>Close Vision</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </BlurView>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingBottom: 12,
        backgroundColor: Colors.dark.cardMuted,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
        zIndex: 10,
    },
    left: {
        alignItems: 'flex-start',
        minWidth: 90,
    },
    center: {
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 10,
    },
    right: {
        alignItems: 'flex-end',
        minWidth: 90,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    roomCodeLabel: {
        color: Colors.dark.icon,
        fontSize: 10,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    roomCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    roomCode: {
        color: Colors.dark.text,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    playerName: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    playerRole: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'IM-Fell',
    },
    visionButton: {
        alignItems: 'center',
    },
    visionButtonText: {
        color: Colors.dark.primary,
        fontSize: 10,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    modalBlurView: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 40,
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '95%',
        maxHeight: '90%',
        backgroundColor: Colors.dark.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.dark.border,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 10,
    },
    visionContent: {
        paddingHorizontal: 20,
        paddingTop: 25,
        paddingBottom: 20,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.dark.text,
        marginBottom: 10,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    modalText: {
        color: Colors.dark.icon,
        fontSize: 14,
        lineHeight: 20,
        textAlign: 'center',
        marginBottom: 20,
        fontFamily: 'IM-Fell',
    },
    visionPlayerContainer: {
        height: 150,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tileWrapper: {
        width: 100,
        height: 133,
        marginHorizontal: 5,
    },
    noOneSeenText: {
        color: Colors.dark.text,
        fontSize: 16,
        fontFamily: 'IM-Fell',
    },
    closeButtonContainer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: Colors.dark.border,
        alignItems: 'center',
    },
    closeButton: {
        backgroundColor: Colors.dark.primaryMuted,
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 30,
    },
    closeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
});

export default InGameHeader;