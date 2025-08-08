
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { ShieldCheck, ShieldX, Gavel } from 'lucide-react-native';
import { GamePhase } from '@/types/types';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, withRepeat, withSequence, cancelAnimation } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const QuestResultScreen = () => {
    const { gameState } = useSocket();
    const [countdown, setCountdown] = useState(7);
    const [showResult, setShowResult] = useState(false);

    const isVisible = gameState?.phase === GamePhase.QUEST_RESULT;
    const currentQuest = isVisible && gameState ? gameState.questHistory[gameState.currentQuest - 1] : null;

    const scale = useSharedValue(0.5);
    const opacity = useSharedValue(0);
    const pulse = useSharedValue(1);

    const isSuccess = currentQuest?.status === 'PASSED';
    
    // Countdown timer
    useEffect(() => {
        if (isVisible) {
            setCountdown(7);
            const timer = setInterval(() => {
                setCountdown(prev => (prev > 0 ? prev - 1 : 0));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [isVisible]);

    // Suspense and Reveal logic
    useEffect(() => {
        if (isVisible) {
            // Reset states for a new reveal sequence
            setShowResult(false);
            scale.value = 0.5;
            opacity.value = 0;
            
            // Start pulsing animation for the gavel
            pulse.value = withRepeat(
                withSequence(
                    withTiming(1.1, { duration: 800 }),
                    withTiming(1, { duration: 800 })
                ),
                -1, true
            );

            const revealTimer = setTimeout(() => {
                setShowResult(true);
                cancelAnimation(pulse);
                pulse.value = withTiming(1); // Reset pulse

                // Trigger result card animation
                scale.value = withSpring(1, { damping: 12, stiffness: 120 });
                opacity.value = withSpring(1);
                
                // Trigger haptics based on result
                if (isSuccess) {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                } else {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                }
            }, 3000); // 3-second suspense phase

            return () => {
                clearTimeout(revealTimer);
                cancelAnimation(pulse);
            };
        }
    }, [isVisible, isSuccess]);

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    const animatedGavelStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulse.value }],
    }));


    if (!isVisible || !currentQuest || (currentQuest.status !== 'PASSED' && currentQuest.status !== 'FAILED')) {
        return null;
    }

    const failVotes = currentQuest.results.filter(r => r.vote === 'FAIL').length;

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={true}
        >
            <View style={styles.modalOverlay}>
                {!showResult ? (
                    <View style={styles.suspenseContainer}>
                        <Animated.View style={animatedGavelStyle}>
                            <Gavel size={96} color={Colors.dark.icon} />
                        </Animated.View>
                        <Text style={styles.suspenseText}>Tallying Votes...</Text>
                    </View>
                ) : (
                    <Animated.View style={[styles.resultContainer, animatedCardStyle]}>
                        <View style={[styles.card, isSuccess ? styles.successCard : styles.failCard]}>
                            {isSuccess ? 
                                <ShieldCheck size={80} color={Colors.dark.success} /> : 
                                <ShieldX size={80} color={Colors.dark.danger} />
                            }
                            <Text style={styles.title}>Quest {isSuccess ? 'Passed' : 'Failed'}</Text>
                            
                            <Text style={styles.subtitle}>
                                {failVotes > 0 
                                    ? `${failVotes} fail vote${failVotes > 1 ? 's were' : ' was'} submitted.`
                                    : `The quest succeeded with no fail votes.`
                                }
                            </Text>
                        </View>
                        <Text style={styles.countdownText}>
                            Next phase in {countdown}...
                        </Text>
                    </Animated.View>
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 60,
        backgroundColor: 'black',
    },
    suspenseContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    suspenseText: {
        color: Colors.dark.text,
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        fontFamily: 'IM-Fell',
    },
    resultContainer: {
        width: '95%',
        alignItems: 'center',
    },
    card: {
        width: '100%',
        padding: 30,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 2,
        backgroundColor: Colors.dark.card,
    },
    successCard: {
        borderColor: Colors.dark.success,
        shadowColor: Colors.dark.success,
        shadowOpacity: 0.5,
        shadowRadius: 15,
        elevation: 10,
    },
    failCard: {
        borderColor: Colors.dark.danger,
        shadowColor: Colors.dark.danger,
        shadowOpacity: 0.5,
        shadowRadius: 15,
        elevation: 10,
    },
    title: {
        color: Colors.dark.text,
        fontSize: 36,
        fontWeight: 'bold',
        marginTop: 20,
        fontFamily: 'IM-Fell',
    },
    subtitle: {
        color: Colors.dark.icon,
        fontSize: 18,
        marginTop: 10,
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    countdownText: {
        color: Colors.dark.text,
        fontSize: 14,
        marginTop: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
        overflow: 'hidden',
        fontFamily: 'IM-Fell',
    },
});

export default QuestResultScreen;
