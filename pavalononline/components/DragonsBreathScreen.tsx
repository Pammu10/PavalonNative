
import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, TouchableOpacity, Alert, ScrollView, useWindowDimensions, Dimensions } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import { Player, DragonCard, DragonCardType, GameState } from '@/types/types';
import Colors from '@/constants/Colors';
import PlayingCard from './PlayingCard';
import StyledButton from './StyledButton';
import { User, HelpCircle } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { cardInfoMap } from '@/constants/DragonsBreath';

const { width: screenWidth } = Dimensions.get('window');

// --- Layout Constants ---
const CARD_ASPECT_RATIO = 3 / 4.5;
const HAND_CARD_WIDTH = screenWidth * 0.35;
const HAND_CARD_HEIGHT = HAND_CARD_WIDTH / CARD_ASPECT_RATIO;
const SMALL_CARD_WIDTH = screenWidth * 0.22;
const SMALL_CARD_HEIGHT = SMALL_CARD_WIDTH / CARD_ASPECT_RATIO;

// --- Custom Component for Placing Dragon ---
const PlaceDragonOptions = ({ deckSize, onPlace }: { deckSize: number; onPlace: (index: number) => void }) => {

    const handlePlace = (position: 'top' | 'middle' | 'bottom') => {
        let index = 0;
        if (position === 'top') {
            index = 0;
        } else if (position === 'bottom') {
            index = deckSize;
        } else { // middle
            index = Math.floor(deckSize / 2);
        }
        onPlace(index);
    };

    return (
        <View style={styles.sliderContainer}>
            <Text style={styles.modalDescription}>Choose a position from 0 (Top) to {deckSize} (Bottom) to hide the Dragon's Breath.</Text>
            <StyledButton title={`Top (Draw Next)`} onPress={() => handlePlace('top')} style={{ marginTop: 15, width: '100%' }} />
            <StyledButton title={`Middle`} onPress={() => handlePlace('middle')} style={{ marginTop: 15, width: '100%' }} variant="secondary" />
            <StyledButton title={`Bottom (Draw Last)`} onPress={() => handlePlace('bottom')} style={{ marginTop: 15, width: '100%' }} />
        </View>
    );
};


const DragonsBreathScreen = () => {
    const { gameState, socket } = useSocket();
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
    const [infoModalCard, setInfoModalCard] = useState<DragonCard | null>(null);

    const dbState = gameState?.dragonsBreathState;
    const localPlayer = gameState?.players.find(p => p.id === socket?.id);
    const opponent = gameState?.players.find(p => p.id !== socket?.id);

    const handleSelectCard = useCallback((card: DragonCard) => {
        if (card.type === DragonCardType.DEFUSE) {
            Alert.alert("Defuse Card", "This card is played automatically when you draw a Dragon's Breath.");
            return;
        }
        setSelectedCardId(prev => prev === card.id ? null : card.id);
    }, []);

    const handlePlayCard = useCallback(() => {
        if (selectedCardId) {
            socket?.emit('playCard', selectedCardId);
            setSelectedCardId(null);
        }
    }, [socket, selectedCardId]);

    const handleDrawPress = useCallback(() => {
        socket?.emit('drawCard');
    }, [socket]);

    if (!gameState || !socket || !dbState || !localPlayer || !opponent) {
        return <View style={styles.centerContainer}><ActivityIndicator size="large" color={Colors.dark.primary} /></View>;
    }

    const isMyTurn = dbState.currentPlayerId === localPlayer.id && !dbState.winner;
    const myHand = dbState.hands[localPlayer.id] || [];
    const opponentHandSize = dbState.hands[opponent.id]?.length || 0;
    const opponentMiddleIndex = (opponentHandSize - 1) / 2;

    const renderModalContent = () => {
        if (dbState.winner) {
            const winnerName = gameState.players.find(p => p.id === dbState.winner)?.name;
            return (
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Game Over!</Text>
                    <Text style={styles.modalDescription}>{winnerName} is victorious!</Text>
                    <StyledButton title="Back to Lobby" onPress={() => socket.emit('returnToLobby')} style={{ marginTop: 20, width: '100%' }} />
                </View>
            );
        }
        if (dbState.isViewingFuture === localPlayer.id) {
            return (
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>The Future...</Text>
                    <Text style={styles.modalDescription}>Top 3 cards of the deck.</Text>
                    <View style={styles.futureCardsContainer}>
                        {dbState.futureCards.length > 0 ? dbState.futureCards.map((card, index) => (
                            <View key={card.id} style={{ width: SMALL_CARD_WIDTH, height: SMALL_CARD_HEIGHT }}>
                                <PlayingCard card={card} numberOverlay={index + 1} />
                            </View>
                        )) : <Text style={styles.modalDescription}>Deck is empty.</Text>}
                    </View>
                    <StyledButton title="Close" onPress={() => socket.emit('endFutureView')} style={{ marginTop: 20, width: '100%' }} />
                </View>
            );
        }
        if (dbState.isPlacingDragon === localPlayer.id) {
            return (
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Place the Dragon&apos;s Breath</Text>
                    <PlaceDragonOptions deckSize={dbState.deck.length} onPlace={(index) => socket.emit('placeDragonCard', index)} />
                </View>
            );
        }
        if (infoModalCard) {
            const info = cardInfoMap[infoModalCard.type];
            return (
                <TouchableOpacity style={styles.fillScreen} activeOpacity={1} onPress={() => setInfoModalCard(null)}>
                    <View style={styles.modalContent}>
                        <View style={{ width: 150, height: 150 / CARD_ASPECT_RATIO, marginBottom: 20 }}>
                            <PlayingCard card={infoModalCard} />
                        </View>
                        <Text style={[styles.modalTitle, { color: info.borderColor }]}>{info.name}</Text>
                        <Text style={styles.modalDescription}>{info.description}</Text>
                        <StyledButton title="Close" onPress={() => setInfoModalCard(null)} variant="secondary" style={{ marginTop: 20, width: '100%' }} />
                    </View>
                </TouchableOpacity>
            );
        }
        return null;
    };

    const modalContent = renderModalContent();

    return (
        <SafeAreaView style={styles.container}>
            {/* Opponent Area */}
            <View style={styles.opponentArea}>
                <View style={[styles.playerInfoBox, !isMyTurn && styles.activePlayerBox]}>
                    <User size={16} color={!isMyTurn ? Colors.dark.primary : Colors.dark.icon} />
                    <Text style={[styles.playerName, !isMyTurn && styles.activePlayerText]}>{opponent.name}</Text>
                </View>
                <View style={[styles.opponentHand, { height: SMALL_CARD_HEIGHT + 20 }]}>
                    {Array.from({ length: opponentHandSize }).map((_, i) => (
                        <View key={i} style={[styles.opponentCard, { 
                            width: SMALL_CARD_WIDTH, height: SMALL_CARD_HEIGHT, zIndex: i,
                            transform: [
                                { translateX: (i - opponentMiddleIndex) * (SMALL_CARD_WIDTH * 0.3) },
                                { translateY: Math.abs(i - opponentMiddleIndex) * 3 },
                                { rotate: `${(i - opponentMiddleIndex) * 5}deg` }
                            ]
                        }]}>
                            <PlayingCard isBack />
                        </View>
                    ))}
                </View>
            </View>

            {/* Board Area */}
            <View style={styles.boardArea}>
                <View style={styles.pileContainer}>
                    <View style={{ width: SMALL_CARD_WIDTH, height: SMALL_CARD_HEIGHT }}>
                        {dbState.discardPile.length > 0 ? (
                            <PlayingCard card={dbState.discardPile[dbState.discardPile.length - 1]} />
                        ) : (
                            <View style={[styles.emptyPile, { width: SMALL_CARD_WIDTH, height: SMALL_CARD_HEIGHT }]}><HelpCircle size={32} color={Colors.dark.border}/></View>
                        )}
                    </View>
                    <Text style={styles.pileLabel}>Discard ({dbState.discardPile.length})</Text>
                </View>
                <TouchableOpacity onPress={handleDrawPress} disabled={!isMyTurn}>
                    <View style={[styles.pileContainer, isMyTurn && styles.activePile]}>
                        <View style={{ width: SMALL_CARD_WIDTH, height: SMALL_CARD_HEIGHT }}>
                            <PlayingCard isBack />
                        </View>
                        <Text style={styles.pileLabel}>Draw ({dbState.deck.length})</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Player Hand Area */}
            <View style={styles.playerHandArea}>
                 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.handScrollContent}>
                    {myHand.map(card => (
                        <TouchableOpacity key={card.id} onPress={() => isMyTurn && handleSelectCard(card)} activeOpacity={0.8}>
                            <View style={{ width: HAND_CARD_WIDTH, height: HAND_CARD_HEIGHT, marginHorizontal: 8 }}>
                                <PlayingCard card={card} isSelected={selectedCardId === card.id} onShowInfo={() => setInfoModalCard(card)} />
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                {isMyTurn && selectedCardId && (
                     <StyledButton title="Play Card" onPress={handlePlayCard} />
                )}
            </View>

            {modalContent && (
                <View style={styles.modalOverlay}>
                    <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
                    {modalContent}
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.dark.background },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    opponentArea: { flex: 3, alignItems: 'center', justifyContent: 'flex-end', paddingTop: 10, zIndex: 1 },
    boardArea: { flex: 3, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', zIndex: 0 },
    playerHandArea: { flex: 4, zIndex: 2 },
    footer: { height: 80, padding: 15, justifyContent: 'center' },
    
    playerInfoBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: Colors.dark.cardMuted, borderRadius: 20, borderWidth: 1, borderColor: 'transparent', marginBottom: 15 },
    activePlayerBox: { borderColor: Colors.dark.primary, backgroundColor: Colors.dark.primaryMuted },
    playerName: { color: Colors.dark.icon, fontWeight: 'bold', marginLeft: 8, fontSize: 16, fontFamily: 'IM-Fell' },
    activePlayerText: { color: Colors.dark.primary },
    
    opponentHand: { justifyContent: 'center', alignItems: 'center', width: '100%' },
    opponentCard: { position: 'absolute' },

    pileContainer: { alignItems: 'center', padding: 10, borderRadius: 15 },
    activePile: { backgroundColor: Colors.dark.primaryMuted, shadowColor: Colors.dark.primary, shadowRadius: 10, shadowOpacity: 0.8 },
    emptyPile: { borderRadius: 12, backgroundColor: Colors.dark.cardMuted, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.dark.border, justifyContent: 'center', alignItems: 'center' },
    pileLabel: { color: Colors.dark.icon, marginTop: 8, fontSize: 14, fontWeight: '600', fontFamily: 'IM-Fell' },
    
    handScrollContent: { paddingHorizontal: 15, alignItems: 'center', height: '100%' },
    
    modalOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', zIndex: 50 },
    fillScreen: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: Colors.dark.card, borderRadius: 20, padding: 25, width: '90%', alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border, shadowColor: '#000', shadowRadius: 10, shadowOpacity: 0.5 },
    modalTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.dark.text, marginBottom: 10, textAlign: 'center', fontFamily: 'IM-Fell' },
    modalDescription: { fontSize: 16, color: Colors.dark.icon, textAlign: 'center', paddingHorizontal: 10, lineHeight: 22, fontFamily: 'IM-Fell' },
    
    futureCardsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 20, paddingVertical: 10 },
    
    sliderContainer: { width: '100%', alignItems: 'center', marginTop: 5 },
});

export default DragonsBreathScreen;
