
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Quest, Player } from '@/types/types';
import Colors from '@/constants/Colors';
import { ThumbsUp, ThumbsDown, User } from 'lucide-react-native';

interface QuestSummaryCardProps {
    quest: Quest;
    players: Player[];
}

const QuestSummaryCard = ({ quest, players }: QuestSummaryCardProps) => {

    const getPlayerName = (playerId: string) => players.find(p => p.id === playerId)?.name || 'Unknown Player';

    const allProposals = [...quest.pastVotes];
    if (quest.approvedVote) {
        allProposals.push({
            leader: quest.questLeader,
            team: quest.approvedVote.team,
            votes: quest.approvedVote.votes,
        });
    }

    if (allProposals.length === 0) {
        return null; // Don't render if nothing happened on this quest
    }

    const failVotes = quest.results.filter(r => r.vote === 'FAIL').length;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.questNumber}>Quest {quest.questNumber}</Text>
                {quest.status === 'PASSED' && <Text style={[styles.statusText, styles.statusPassed]}>SUCCESS</Text>}
                {quest.status === 'FAILED' && <Text style={[styles.statusText, styles.statusFailed]}>FAILED</Text>}
            </View>
            
            {(quest.status === 'PASSED' || quest.status === 'FAILED') && (
                 <Text style={styles.failVotesText}>
                    ({failVotes} fail vote{failVotes !== 1 ? 's' : ''})
                 </Text>
            )}

            {allProposals.map((proposal, index) => {
                if (!proposal || !proposal.votes) return null;
                const isApproved = quest.approvedVote && JSON.stringify(proposal.votes) === JSON.stringify(quest.approvedVote.votes);
                const approvals = proposal.votes.filter(v => v.vote === 'APPROVE').map(v => getPlayerName(v.playerId));
                const rejections = proposal.votes.filter(v => v.vote === 'REJECT').map(v => getPlayerName(v.playerId));

                return (
                    <View key={index} style={[styles.proposalCard, isApproved ? styles.approvedProposal : styles.rejectedProposal]}>
                        <Text style={styles.proposalHeader}>Proposal {index + 1} by {proposal.leader?.name}</Text>
                        <View style={styles.teamContainer}>
                            <User size={16} color={Colors.dark.icon} style={{marginRight: 5}} />
                            <Text style={styles.teamText}>Team: {proposal.team.map(p => p.name).join(', ')}</Text>
                        </View>
                        <View style={styles.voteContainer}>
                            <ThumbsUp size={16} color={Colors.dark.success} style={{marginRight: 5}} />
                            <Text style={styles.voteText}>Approve: {approvals.join(', ') || 'None'}</Text>
                        </View>
                         <View style={styles.voteContainer}>
                            <ThumbsDown size={16} color={Colors.dark.danger} style={{marginRight: 5}} />
                            <Text style={styles.voteText}>Reject: {rejections.join(', ') || 'None'}</Text>
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.dark.cardMuted,
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    questNumber: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.dark.text,
        fontFamily: 'IM-Fell',
    },
    statusText: {
        fontSize: 14,
        fontWeight: 'bold',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        overflow: 'hidden',
        fontFamily: 'IM-Fell',
    },
    statusPassed: {
        backgroundColor: 'rgba(56, 161, 105, 0.2)',
        color: Colors.dark.success,
    },
    statusFailed: {
        backgroundColor: 'rgba(229, 62, 62, 0.2)',
        color: Colors.dark.danger,
    },
    failVotesText: {
        color: Colors.dark.icon,
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 10,
        fontFamily: 'IM-Fell',
    },
    proposalCard: {
        borderRadius: 8,
        padding: 10,
        marginTop: 10,
        borderLeftWidth: 3,
    },
    approvedProposal: {
        backgroundColor: 'rgba(56, 161, 105, 0.1)',
        borderLeftColor: Colors.dark.success,
    },
    rejectedProposal: {
        backgroundColor: 'rgba(229, 62, 62, 0.1)',
        borderLeftColor: Colors.dark.danger,
    },
    proposalHeader: {
        color: Colors.dark.text,
        fontWeight: '600',
        marginBottom: 8,
        fontFamily: 'IM-Fell',
    },
    teamContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    teamText: {
        color: Colors.dark.icon,
        flex: 1,
        fontFamily: 'IM-Fell',
    },
    voteContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 5,
    },
    voteText: {
        color: Colors.dark.text,
        fontSize: 12,
        flex: 1,
        fontFamily: 'IM-Fell',
    },
});

export default QuestSummaryCard;
