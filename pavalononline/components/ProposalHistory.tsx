

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { ThumbsUp, ThumbsDown, User, Gavel, X, Info } from 'lucide-react-native';
import { Player } from '@/types/types';

interface Proposal {
    leader: Player | null;
    team: Player[];
    votes: { playerId: string; vote: 'APPROVE' | 'REJECT' }[];
    isApproved: boolean;
    questNumber: number;
    proposalIndex: number;
}

interface ProposalHistoryProps {
    onClose: () => void;
}

const ProposalHistory = ({ onClose }: ProposalHistoryProps) => {
    const { gameState } = useSocket();

    const { currentQuest, rejectedProposals } = useMemo(() => {
        if (!gameState) return { currentQuest: null, rejectedProposals: [] };

        const quest = gameState.questHistory[gameState.currentQuest - 1];
        if (!quest) return { currentQuest: null, rejectedProposals: [] };

        // Only use pastVotes, which are the rejected proposals
        const proposals: Proposal[] = quest.pastVotes.map((p, index) => ({
            ...p,
            isApproved: false,
            questNumber: quest.questNumber,
            proposalIndex: index + 1, // This is the rejection index for the quest
        }));

        // Reverse to show the most recent rejection first
        return { currentQuest: quest, rejectedProposals: proposals.reverse() };
    }, [gameState]);


    if (!gameState || !currentQuest) {
        return null;
    }

    const getPlayerName = (playerId: string) => gameState.players.find(p => p.id === playerId)?.name || 'Unknown';

    const renderItem = ({ item }: { item: Proposal }) => {
        const approvers = item.votes.filter(v => v.vote === 'APPROVE').map(v => getPlayerName(v.playerId));
        const rejecters = item.votes.filter(v => v.vote === 'REJECT').map(v => getPlayerName(v.playerId));

        return (
            <View style={styles.proposalCard}>
                <View style={styles.header}>
                    <Text style={styles.headerText}>Proposal #{item.proposalIndex}</Text>
                    <Text style={styles.statusText}>Rejected</Text>
                </View>
                <View style={styles.detailRow}>
                    <Gavel size={14} color={Colors.dark.icon} style={styles.icon} />
                    <Text style={styles.detailText}>Proposed by: {item.leader?.name}</Text>
                </View>
                 <View style={styles.detailRow}>
                    <User size={14} color={Colors.dark.icon} style={styles.icon} />
                    <Text style={styles.detailText}>Team: {item.team.map(p => p.name).join(', ')}</Text>
                </View>
                <View style={styles.voteSection}>
                    <View style={styles.detailRow}>
                        <ThumbsUp size={14} color={Colors.dark.success} style={styles.icon} />
                        <Text style={styles.detailText}>Approve ({approvers.length}): {approvers.join(', ') || 'None'}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <ThumbsDown size={14} color={Colors.dark.danger} style={styles.icon} />
                        <Text style={styles.detailText}>Reject ({rejecters.length}): {rejecters.join(', ') || 'None'}</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Quest {currentQuest.questNumber} Vote History</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <X size={24} color={Colors.dark.icon} />
                </TouchableOpacity>
            </View>
            <FlatList
                data={rejectedProposals}
                renderItem={renderItem}
                keyExtractor={(item, index) => `proposal-${item.questNumber}-${item.proposalIndex}-${index}`}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Info size={48} color={Colors.dark.icon} />
                        <Text style={styles.emptyText}>No teams have been rejected for this quest yet.</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    modalContent: {
        height: '85%',
        maxHeight: 700,
        backgroundColor: Colors.dark.cardMuted,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        borderTopWidth: 1,
        borderColor: Colors.dark.border,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
        marginBottom: 15,
    },
    modalTitle: {
        color: Colors.dark.text,
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    closeButton: {
        position: 'absolute',
        right: 0,
        top: 0,
        padding: 5,
    },
    listContent: {
        paddingBottom: 40,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
        minHeight: 300,
    },
    emptyText: {
        color: Colors.dark.icon,
        fontSize: 16,
        textAlign: 'center',
        marginTop: 20,
        fontFamily: 'IM-Fell',
    },
    proposalCard: {
        backgroundColor: Colors.dark.card,
        borderRadius: 16,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: 'rgba(229, 62, 62, 0.5)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
    },
    headerText: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    statusText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.dark.danger,
        fontFamily: 'IM-Fell',
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    icon: {
        marginRight: 8,
        marginTop: 2,
    },
    detailText: {
        color: Colors.dark.icon,
        fontSize: 14,
        lineHeight: 20,
        flex: 1,
        fontFamily: 'IM-Fell',
    },
    voteSection: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: Colors.dark.border,
    },
});

export default ProposalHistory;