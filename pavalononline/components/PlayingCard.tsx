
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { DragonCard } from '@/types/types';
import { cardInfoMap } from '@/constants/DragonsBreath';
import Colors from '@/constants/Colors';
import { Image } from 'expo-image';
import { Info } from 'lucide-react-native';

interface PlayingCardProps {
    card?: DragonCard;
    isBack?: boolean;
    numberOverlay?: number;
    isSelected?: boolean;
    onShowInfo?: () => void;
}

const PlayingCard: React.FC<PlayingCardProps> = ({ card, isBack = false, numberOverlay, isSelected, onShowInfo }) => {
    if (isBack) {
        return (
            <View style={[styles.card, styles.cardBack]}>
                <Image
                    source={require('@/assets/images/cards/card_back.png')}
                    style={styles.image}
                    contentFit="cover"
                />
            </View>
        );
    }
    
    if (!card) return null;

    const info = cardInfoMap[card.type];

    return (
        <View style={[styles.card, { borderColor: info.borderColor }, isSelected && styles.selectedCard]}>
            <View style={styles.header}>
                <Text style={styles.cardName} numberOfLines={1}>{info.name}</Text>
            </View>
            <View style={styles.imageContainer}>
                <Image
                    source={info.image}
                    style={styles.image}
                    contentFit="cover"
                    transition={300}
                />
                 {numberOverlay && (
                    <View style={styles.numberOverlayContainer}>
                        <Text style={styles.numberOverlayText}>{numberOverlay}</Text>
                    </View>
                )}
            </View>
            {onShowInfo && (
                <TouchableOpacity style={styles.infoButton} onPress={onShowInfo}>
                    <Info size={16} color="white" />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
        borderWidth: 2,
        backgroundColor: Colors.dark.cardMuted,
        justifyContent: 'flex-start',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    selectedCard: {
        borderColor: Colors.dark.primary,
        borderWidth: 3,
        transform: [{ scale: 1.05 }],
    },
    cardBack: {
        backgroundColor: Colors.dark.card,
        borderColor: Colors.dark.border,
    },
    header: {
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 4,
        zIndex: 1,
    },
    cardName: {
        color: Colors.dark.text,
        fontWeight: 'bold',
        fontSize: 11,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    imageContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    image: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    numberOverlayContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    numberOverlayText: {
        fontSize: 80,
        fontWeight: 'bold',
        color: 'rgba(255,255,255,0.2)',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 10,
        fontFamily: 'IM-Fell',
    },
    infoButton: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 6,
        borderRadius: 20,
        zIndex: 2,
    },
});

export default PlayingCard;
