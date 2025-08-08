import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { BlurView } from 'expo-blur';
import Colors from '@/constants/Colors';
import { MatchPlayerPerformance, Alignment, Role } from '@/types/types';
import apiClient from '@/api/client';
import { ShieldCheck, Skull, X } from 'lucide-react-native';

interface MatchDetailsModalProps {
    matchId: number;
    onClose: () => void;
}

const MatchDetailsModal: React.FC<MatchDetailsModalProps> = ({ matchId, onClose }) => {
    const [loading, setLoading] = useState(true);
    const [matchData, setMatchData] = useState<MatchPlayerPerformance[] | null>(null);

    useEffect(() => {
        const fetchMatchDetails = async () => {
            if (!matchId) return;
            setLoading(true);
            try {
                const response = await apiClient.get(`/match/${matchId}`);
                setMatchData(response.data);
            } catch (error) {
                console.error("Failed to fetch match details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMatchDetails();
    }, [matchId]);

    const winnerAlignment = matchData?.[0]?.won ? matchData[0].alignment : (matchData?.[0]?.alignment === Alignment.GOOD ? Alignment.EVIL : Alignment.GOOD);

    const renderPlayerRow = (player: MatchPlayerPerformance) => {
        const isEvil = player.alignment === Alignment.EVIL;
        return (
            <View key={player.username} style={[styles.playerRow, { backgroundColor: isEvil ? 'rgba(229, 62, 62, 0.1)' : 'rgba(59, 130, 246, 0.1)' }]}>
                <View style={styles.playerInfo}>
                    {isEvil ? <Skull size={24} color={Colors.dark.evil} /> : <ShieldCheck size={24} color={Colors.dark.good} />}
                    <View style={styles.playerTextContainer}>
                        <Text style={styles.playerName}>{player.username}</Text>
                        <Text style={styles.playerRole}>{player.role}</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={true}
            onRequestClose={onClose}
        >
            <BlurView intensity={20} tint="dark" style={styles.blurOverlay}>
                <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose}>
                    <TouchableOpacity activeOpacity={1} style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Match Chronicle</Text>
                            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                <X size={24} color={Colors.dark.icon} />
                            </TouchableOpacity>
                        </View>
                        {loading ? (
                            <ActivityIndicator size="large" color={Colors.dark.primary} style={styles.loader} />
                        ) : matchData ? (
                            <ScrollView>
                                <View style={[styles.winnerBanner, { backgroundColor: winnerAlignment === Alignment.GOOD ? Colors.dark.good : Colors.dark.evil }]}>
                                    <Text style={styles.winnerText}>{winnerAlignment} Team Won</Text>
                                </View>
                                {matchData.sort((a,b) => {
                                    if(a.alignment === b.alignment) return 0;
                                    return a.alignment === Alignment.GOOD ? -1 : 1;
                                }).map(renderPlayerRow)}
                            </ScrollView>
                        ) : (
                            <Text style={styles.errorText}>Could not load match details.</Text>
                        )}
                    </TouchableOpacity>
                </TouchableOpacity>
            </BlurView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    blurOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    modalContainer: {
        width: '90%',
        maxHeight: '80%',
        backgroundColor: Colors.dark.cardMuted,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.dark.border,
        overflow: 'hidden',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
    },
    modalTitle: {
        color: Colors.dark.text,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    closeButton: {
        position: 'absolute',
        right: 15,
        top: 15,
    },
    loader: {
        padding: 40,
    },
    errorText: {
        color: Colors.dark.danger,
        textAlign: 'center',
        padding: 40,
        fontFamily: 'IM-Fell',
    },
    winnerBanner: {
        padding: 15,
        margin: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    winnerText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15,
        marginHorizontal: 15,
        marginBottom: 10,
        borderRadius: 12,
    },
    playerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    playerTextContainer: {
        marginLeft: 15,
    },
    playerName: {
        color: Colors.dark.text,
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    playerRole: {
        color: Colors.dark.icon,
        fontSize: 12,
        fontFamily: 'IM-Fell',
        marginTop: 2,
    },
});

export default MatchDetailsModal;