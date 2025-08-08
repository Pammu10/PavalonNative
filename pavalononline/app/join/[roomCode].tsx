
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter, usePathname } from 'expo-router';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/hooks/useAuth';
import Colors from '@/constants/Colors';
import { Image } from 'expo-image';

const JoinRoomScreen = () => {
    const { roomCode } = useLocalSearchParams<{ roomCode: string }>();
    const pathname = usePathname();
    const router = useRouter();
    const { socket, isConnected, gameState } = useSocket();
    const { user, isLoading, setRedirectPath } = useAuth();
    const [status, setStatus] = useState('Initializing...');

    useEffect(() => {
        if (isLoading) {
            setStatus('Authenticating...');
            return;
        }

        if (!user) {
            setStatus('Redirecting to login...');
            setRedirectPath(pathname);
            router.replace('/login');
            return;
        }

        if (!isConnected) {
            setStatus('Connecting to server...');
            return;
        }

        // If we are already in a game, don't try to join another one.
        // The main socket context will navigate us to the correct screen.
        if (gameState?.roomCode) {
             setStatus(`Already in room ${gameState.roomCode}.`);
             // Let the main navigator handle it.
             router.replace(`/game/${gameState.roomCode}`);
             return;
        }

        setStatus(`Joining room ${roomCode}...`);
        socket?.emit('joinRoom', { roomCode });
        // The main SocketContext will handle the navigation to the game screen
        // once the 'updateGameState' event is received.

    }, [isLoading, user, isConnected, gameState, roomCode, socket]);

    return (
        <SafeAreaView style={styles.container}>
             <Image source={require('../../assets/images/splash-icon.png')} style={styles.logo} contentFit='contain'/>
             <ActivityIndicator size="large" color={Colors.dark.primary} style={{ marginBottom: 20 }} />
             <Text style={styles.statusText}>{status}</Text>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 40,
    },
    statusText: {
        color: Colors.dark.text,
        fontSize: 16,
        marginTop: 15,
        fontFamily: 'IM-Fell',
    }
});

export default JoinRoomScreen;
