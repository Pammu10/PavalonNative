
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useSocket } from '@/hooks/useSocket';
import Colors from '@/constants/Colors';

const ConnectionStatusIndicator = ({ style }: { style?: ViewStyle }) => {
    const { isConnected } = useSocket();

    return (
        <View style={[styles.container, style]}>
            <View style={[styles.dot, { backgroundColor: isConnected ? Colors.dark.success : Colors.dark.danger }]} />
            <Text style={styles.text}>{isConnected ? 'Connected' : 'Offline'}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    text: {
        color: Colors.dark.text,
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'IM-Fell',
    },
});

export default ConnectionStatusIndicator;
