import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Crown, Eye, Shield } from 'lucide-react-native';
import { useSocket } from '@/hooks/useSocket';
import { Role } from '@/types/types';
import Colors from '@/constants/Colors';

const LegendItem = ({ icon: Icon, text, color }: { icon: React.ElementType, text: string, color: string }) => (
    <View style={styles.legendItem}>
        <Icon color={color} size={16} />
        <Text style={[styles.legendText, { color }]}>{text}</Text>
    </View>
);

const GameLegend = () => {
    const { gameState, socket } = useSocket();
    const self = gameState?.players.find(p => p.id === socket?.id);

    if (!self) return null;

    const visionText = self.role === Role.PERCIVAL ? 'Mystic Vision' : 'Known Evil';

    return (
        <View style={styles.container}>
            <LegendItem icon={Crown} text="Host" color="#FBBF24" />
            <LegendItem icon={Shield} text="Quest Leader" color="#4A90E2" />
            <LegendItem icon={Eye} text={visionText} color="#D0021B" />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
        paddingBottom: 20,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendText: {
        fontSize: 14,
        fontFamily: 'IM-Fell',
        fontWeight: '600',
    },
});

export default GameLegend;
