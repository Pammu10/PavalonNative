import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ImageBackground, ScrollView, Modal } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';
import { useLocalSearchParams } from 'expo-router';
import { GamePhase } from '@/types/types';
import GameLobby from '@/components/GameLobby';
import RoleRevealScreen from '@/components/RoleRevealScreen';
import GameBoard from '@/components/GameBoard';
import GameHeader from '@/components/GameHeader';
import TeamSelectionScreen from '@/components/TeamSelectionScreen';
import TeamVoteScreen from '@/components/TeamVoteScreen';
import QuestVoteScreen from '@/components/QuestVoteScreen';
import QuestResultScreen from '@/components/QuestResultScreen';
import EndGameScreen from '@/components/EndGameScreen';
import InGameHeader from '@/components/InGameHeader';
import AssassinationScreen from '@/components/AssassinationScreen';
import RestartVoteOverlay from '@/components/RestartVoteOverlay';
import DragonsBreathScreen from '@/components/DragonsBreathScreen';
import ChatBubble from '@/components/ChatBubble';
import { useAuth } from '@/hooks/useAuth';
import { getBackgroundImage } from '@/constants/Backgrounds';
import GameLegend from '@/components/GameLegend';
import CollapsibleCard from '@/components/CollapsibleCard';
import PlayerTile from '@/components/PlayerTile';
import VoiceControl from '@/components/VoiceControl';
import VoteTracker from '@/components/VoteTracker';
import ProposalHistory from '@/components/ProposalHistory';
import ChatModal from '@/components/ChatModal';

const GameScreen = () => {
    const { gameState, socket } = useSocket();
    const { user } = useAuth();
    const { roomCode } = useLocalSearchParams<{ roomCode: string }>();
    const backgroundSource = getBackgroundImage(user?.selectedBackground);
    const [isHistoryVisible, setIsHistoryVisible] = useState(false);
    const [isChatVisible, setIsChatVisible] = useState(false);
    const [hasUnread, setHasUnread] = useState(false);
    const chatLengthRef = useRef(gameState?.chat.length ?? 0);

    // This effect handles setting the 'hasUnread' flag for new messages.
    useEffect(() => {
        if (!gameState) return;

        // If the chat modal is not visible and new messages have arrived, set unread flag.
        if (!isChatVisible && gameState.chat.length > chatLengthRef.current) {
            setHasUnread(true);
        }

        // Always update the ref to the latest chat length.
        chatLengthRef.current = gameState.chat.length;
    }, [gameState?.chat, isChatVisible]);

    // This effect handles clearing the 'hasUnread' flag when the chat is opened.
    useEffect(() => {
        if (isChatVisible) {
            setHasUnread(false);
        }
    }, [isChatVisible]);


    if (!gameState || !socket) {
        return (
            <ImageBackground source={backgroundSource} style={styles.background}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.dark.primary} />
                    <Text style={styles.loadingText}>Joining Room {roomCode}...</Text>
                </View>
            </ImageBackground>
        );
    }

    const { players, currentQuest } = gameState;
    const currentQuestInfo = gameState.questHistory[currentQuest - 1];
    
    const getVoteCount = (votes: {playerId: string, vote: 'APPROVE' | 'REJECT'}[]) => {
        const approvals = votes.filter(v => v.vote === 'APPROVE').length;
        const rejections = votes.length - approvals;
        return `(${approvals} Approve, ${rejections} Reject)`;
    }

    const RejectedVotes = () => {
        if (!currentQuestInfo || currentQuestInfo.pastVotes.length === 0) return null;
        return (
            <View style={styles.section}>
                <VoteTracker onPress={() => setIsHistoryVisible(true)} />
            </View>
        );
    };

    const ProposedTeam = () => {
        if (!currentQuestInfo || currentQuestInfo.team.length === 0) return null;
        return (
             <View style={styles.section}>
                <CollapsibleCard 
                    title={`Proposed Team by ${gameState.leader?.name}`}
                    isApproved={true}
                    isExpandedInitially={true}
                >
                    <View style={styles.playerGrid}>
                        {currentQuestInfo.team.map(p => 
                            <View key={p.id} style={styles.playerTileWrapper}>
                                <PlayerTile player={p} size="small" />
                            </View>
                        )}
                    </View>
                </CollapsibleCard>
            </View>
        );
    };
    
    const ApprovedTeam = () => {
        if (!currentQuestInfo?.approvedVote) return null;
        const { team, votes } = currentQuestInfo.approvedVote;
        return (
            <View style={styles.section}>
                 <CollapsibleCard 
                    title={`Approved Team ${getVoteCount(votes)}`}
                    isApproved={true}
                    isExpandedInitially={true}
                >
                     <View style={styles.playerGrid}>
                        {team.map(p => 
                             <View key={p.id} style={styles.playerTileWrapper}>
                                <PlayerTile player={p} size="small"/>
                            </View>
                        )}
                    </View>
                </CollapsibleCard>
            </View>
        );
    };
    
    const renderContent = () => {
        // Full-screen phases that don't use the standard GameBoard/Header layout
        if (gameState.phase === GamePhase.LOBBY) {
            return <GameLobby />;
        }
        if (gameState.phase === GamePhase.ROLE_REVEAL) {
            return (
                <ScrollView
                    style={styles.inGameContainer}
                    contentContainerStyle={styles.scrollContentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    <RoleRevealScreen />
                </ScrollView>
            );
        }
        if (gameState.phase === GamePhase.END_GAME) {
            return <EndGameScreen />;
        }
        if (gameState.phase === GamePhase.DRAGONS_BREATH) {
            return <DragonsBreathScreen />;
        }
    
        const renderInGamePhase = () => {
            switch (gameState.phase) {
                case GamePhase.TEAM_SELECTION:
                    return (
                        <>
                            <RejectedVotes />
                            <TeamSelectionScreen />
                        </>
                    );
                case GamePhase.TEAM_VOTE:
                    return (
                        <>
                           <RejectedVotes />
                           <ProposedTeam />
                           <TeamVoteScreen />
                        </>
                    );
                case GamePhase.QUEST_VOTE:
                case GamePhase.QUEST_RESULT: // Keep showing the mission status during result suspense
                    return (
                        <>
                           <RejectedVotes />
                           <ApprovedTeam />
                           <QuestVoteScreen />
                        </>
                    );
                case GamePhase.ASSASSINATION:
                     return <AssassinationScreen />;
                default:
                    return (
                        <View style={styles.placeholderContainer}>
                            <Text style={styles.phaseText}>Unknown Phase: {gameState.phase}</Text>
                        </View>
                    );
            }
        };

        return (
            <ScrollView
                style={styles.inGameContainer}
                contentContainerStyle={styles.scrollContentContainer}
                showsVerticalScrollIndicator={false}
            >
                <GameBoard />
                <GameHeader />
                <GameLegend />

                <View style={styles.phaseContainer}>
                    {renderInGamePhase()}
                </View>
            </ScrollView>
        );
    };

    return (
        <ImageBackground source={backgroundSource} style={styles.background} resizeMode="cover">
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {gameState.phase !== GamePhase.LOBBY && <InGameHeader />}
                    <View style={{flex: 1}}>
                      {renderContent()}
                    </View>
                    
                    <VoiceControl />
                    <ChatBubble onPress={() => setIsChatVisible(true)} hasUnread={hasUnread} />
                    <QuestResultScreen />
                    <RestartVoteOverlay />

                    <Modal
                        animationType="slide"
                        transparent={true}
                        visible={isHistoryVisible}
                        onRequestClose={() => setIsHistoryVisible(false)}
                    >
                        <View style={styles.historyModalContainer}>
                            <ProposalHistory onClose={() => setIsHistoryVisible(false)} />
                        </View>
                    </Modal>
                     <Modal
                        animationType="slide"
                        transparent={true}
                        visible={isChatVisible}
                        onRequestClose={() => setIsChatVisible(false)}
                    >
                        <ChatModal onClose={() => setIsChatVisible(false)} />
                    </Modal>
                </View>
            </View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#1A1C1D',
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(21, 23, 24, 0.65)',
    },
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    loadingText: {
        marginTop: 10,
        color: Colors.dark.text,
        fontSize: 16,
        fontFamily: 'IM-Fell',
    },
    inGameContainer: {
        flex: 1,
    },
    scrollContentContainer: {
        paddingBottom: 100, // Space for chat bubble and nav bar
    },
    phaseContainer: {
        width: '100%',
        paddingBottom: 20,
    },
    placeholderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    phaseText: {
        color: Colors.dark.text,
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'IM-Fell',
    },
    section: {
        paddingHorizontal: 15,
        marginBottom: 10,
    },
    playerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        margin: -5,
    },
    playerTileWrapper: {
        width: '50%',
        padding: 5,
    },
    historyModalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    }
});

export default GameScreen;