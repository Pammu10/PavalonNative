

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { ShieldX, HelpCircle, Swords, Check, ThumbsDown, ThumbsUp, User, BookOpen } from 'lucide-react-native';
import { Quest } from '@/types/types';
import { BlurView } from 'expo-blur';

interface QuestMarkerProps {
    quest: Quest;
    isActive: boolean;
    playerCount: number;
    onPress: () => void;
}

const QuestMarker = ({ quest, isActive, playerCount, onPress }: QuestMarkerProps) => {
    let content: React.ReactNode;
    let cardStyle: object = styles.pendingCard;
    let titleStyle: object = styles.pendingTitle;
    let knightsStyle: object = styles.pendingKnights;

    switch (quest.status) {
        case 'PASSED':
            cardStyle = styles.passedCard;
            content = <Check size={28} color="#FFFFFF" />;
            titleStyle = styles.completedTitle;
            knightsStyle = styles.completedKnights;
            break;
        case 'FAILED':
            cardStyle = styles.failedCard;
            content = <ShieldX size={28} color="#FFFFFF" />;
            titleStyle = styles.completedTitle;
            knightsStyle = styles.completedKnights;
            break;
        default: // ACTIVE or PENDING
            cardStyle = isActive ? styles.activeCard : styles.pendingCard;
            content = <HelpCircle size={28} color={isActive ? Colors.dark.text : Colors.dark.icon} />;
            titleStyle = isActive ? styles.activeTitle : styles.pendingTitle;
            knightsStyle = isActive ? styles.activeKnights : styles.pendingKnights;
    }
    
    const isFourthQuestWithFails = quest.questNumber === 4 && playerCount >= 7;

    return (
        <TouchableOpacity onPress={onPress} style={[styles.questCard, cardStyle, isActive && styles.activeShadow]}>
            <View style={styles.iconContainer}>{content}</View>
            <Text style={titleStyle}>Quest {quest.questNumber}</Text>
            <Text style={knightsStyle}>{quest.teamSize} Knights</Text>
            {isFourthQuestWithFails && <View style={styles.failsRequiredBadge}><Text style={styles.failsRequiredText}>2 Fails</Text></View>}
        </TouchableOpacity>
    );
};

const GameBoard = () => {
    const { gameState } = useSocket();
    const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);

    if (!gameState) return null;

    const { questHistory, players, currentQuest } = gameState;
    const playerCount = players.length;

    const renderModalContent = () => {
        if (!selectedQuest) return null;

        const isCompleted = selectedQuest.status === 'PASSED' || selectedQuest.status === 'FAILED';
        const isSuccess = selectedQuest.status === 'PASSED';

        return (
            <BlurView intensity={20} tint="dark" style={styles.blurOverlay}>
                <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setSelectedQuest(null)}>
                    <TouchableOpacity activeOpacity={1} style={styles.modalContainer}>
                        <View style={styles.chronicleCard}>
                             <ScrollView contentContainerStyle={styles.scrollContent}>
                                <View style={styles.modalHeader}>
                                    <BookOpen size={24} color={Colors.dark.primary} />
                                    <Text style={styles.modalTitle}>Quest {selectedQuest.questNumber} Chronicle</Text>
                                </View>
                                
                                {isCompleted ? (
                                    <>
                                        <View style={[styles.resultBanner, isSuccess ? styles.successBanner : styles.failBanner]}>
                                            <Text style={styles.resultBannerText}>QUEST {selectedQuest.status}</Text>
                                        </View>
                                        
                                        <Text style={styles.sectionTitle}>Final Mission Team</Text>
                                        <View style={styles.teamList}>
                                            {selectedQuest.team.map(p => (
                                                <Text key={p.id} style={styles.teamMember}>{p.name}</Text>
                                            ))}
                                        </View>

                                        <Text style={styles.sectionTitle}>Results</Text>
                                        <View style={styles.resultsContainer}>
                                            <View style={styles.statBox}>
                                                <ThumbsUp size={24} color={Colors.dark.success} />
                                                <Text style={styles.statValue}>{selectedQuest.results.filter(r => r.vote === 'SUCCESS').length}</Text>
                                                <Text style={styles.statLabel}>Success Votes</Text>
                                            </View>
                                            <View style={styles.statBox}>
                                                <ThumbsDown size={24} color={Colors.dark.danger} />
                                                <Text style={styles.statValue}>{selectedQuest.results.filter(r => r.vote === 'FAIL').length}</Text>
                                                <Text style={styles.statLabel}>Fail Votes</Text>
                                            </View>
                                        </View>
                                    </>
                                ) : (
                                    <>
                                        <Text style={styles.sectionTitle}>Quest Requirements</Text>
                                        <View style={styles.requirementsContainer}>
                                            <View style={styles.statBox}>
                                                <User size={24} color={Colors.dark.primary} />
                                                <Text style={styles.statValue}>{selectedQuest.teamSize}</Text>
                                                <Text style={styles.statLabel}>Team Size</Text>
                                            </View>
                                            <View style={styles.statBox}>
                                                <ShieldX size={24} color={Colors.dark.evil} />
                                                <Text style={styles.statValue}>{selectedQuest.failsRequired}</Text>
                                                <Text style={styles.statLabel}>Fails Required</Text>
                                            </View>
                                        </View>
                                    </>
                                )}
                             </ScrollView>
                             <TouchableOpacity onPress={() => setSelectedQuest(null)} style={styles.closeButton}>
                                <Text style={styles.closeButtonText}>Close Chronicle</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </TouchableOpacity>
            </BlurView>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Swords size={22} color="#FBBF24" />
                <Text style={styles.title}>Quest Progress {currentQuest} of 5</Text>
            </View>
            <ScrollView 
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.board}
            >
                {questHistory.map(quest => (
                    <QuestMarker 
                        key={quest.questNumber} 
                        quest={quest} 
                        isActive={quest.questNumber === currentQuest}
                        playerCount={playerCount}
                        onPress={() => setSelectedQuest(quest)}
                    />
                ))}
            </ScrollView>
            <Modal
                animationType="fade"
                transparent={true}
                visible={!!selectedQuest}
                onRequestClose={() => setSelectedQuest(null)}
            >
                {renderModalContent()}
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        marginBottom: 15,
    },
    title: {
        color: '#FBBF24',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
        fontFamily: 'IM-Fell',
    },
    board: {
        flexDirection: 'row',
        paddingHorizontal: 15,
        gap: 15,
    },
    questCard: {
        width: 90,
        height: 110,
        borderRadius: 12,
        alignItems: 'center',
        paddingVertical: 10,
        borderWidth: 1,
    },
    pendingCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderColor: Colors.dark.border,
    },
    activeCard: {
        backgroundColor: 'rgba(251, 191, 36, 0.15)',
        borderColor: '#FBBF24',
    },
    passedCard: {
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: Colors.dark.good,
    },
    failedCard: {
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: Colors.dark.danger,
    },
    activeShadow: {
        shadowColor: "#FBBF24",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 10,
    },
    iconContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    pendingTitle: { color: Colors.dark.icon, fontSize: 14, fontWeight: 'bold', fontFamily: 'IM-Fell' },
    activeTitle: { color: Colors.dark.text, fontSize: 14, fontWeight: 'bold', fontFamily: 'IM-Fell' },
    completedTitle: { color: Colors.dark.text, fontSize: 14, fontWeight: 'bold', fontFamily: 'IM-Fell' },
    pendingKnights: { color: Colors.dark.icon, fontSize: 12, fontFamily: 'IM-Fell' },
    activeKnights: { color: Colors.dark.text, fontSize: 12, fontFamily: 'IM-Fell' },
    completedKnights: { color: Colors.dark.text, fontSize: 12, fontFamily: 'IM-Fell' },
    failsRequiredBadge: {
        position: 'absolute',
        top: 5,
        right: 5,
        backgroundColor: Colors.dark.danger,
        borderRadius: 8,
        paddingHorizontal: 5,
        paddingVertical: 2,
    },
    failsRequiredText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    
    // Modal Styles
    blurOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: '100%',
        maxHeight: '90%',
    },
    chronicleCard: {
        backgroundColor: 'rgba(30, 32, 33, 0.95)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.dark.primary,
        shadowColor: Colors.dark.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 15,
        elevation: 20,
        overflow: 'hidden',
    },
    scrollContent: {
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
        paddingBottom: 15,
        marginBottom: 20,
    },
    modalTitle: {
        color: Colors.dark.text,
        fontSize: 22,
        fontFamily: 'IM-Fell',
        fontWeight: 'bold',
        marginLeft: 10,
    },
    resultBanner: {
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 20,
        alignItems: 'center',
    },
    successBanner: {
        backgroundColor: Colors.dark.success,
    },
    failBanner: {
        backgroundColor: Colors.dark.danger,
    },
    resultBannerText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontFamily: 'IM-Fell',
        fontWeight: 'bold',
    },
    sectionTitle: {
        color: Colors.dark.icon,
        fontSize: 16,
        fontFamily: 'IM-Fell',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 15,
        textAlign: 'center',
    },
    teamList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 25,
    },
    teamMember: {
        backgroundColor: Colors.dark.cardMuted,
        color: Colors.dark.text,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        fontSize: 14,
        fontFamily: 'IM-Fell',
        overflow: 'hidden',
    },
    resultsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: 15,
    },
    requirementsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        gap: 15,
        paddingVertical: 10,
    },
    statBox: {
        flex: 1,
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    statValue: {
        color: Colors.dark.text,
        fontSize: 32,
        fontFamily: 'IM-Fell',
        fontWeight: 'bold',
        marginVertical: 8,
    },
    statLabel: {
        color: Colors.dark.icon,
        fontSize: 14,
        fontFamily: 'IM-Fell',
    },
    closeButton: {
        backgroundColor: Colors.dark.primaryMuted,
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: Colors.dark.border,
    },
    closeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
});

export default GameBoard;