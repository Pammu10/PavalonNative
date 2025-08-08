import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Mic, MicOff } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useVoice } from '@/hooks/useVoice';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const VoiceControl = () => {
    const { isMuted, toggleMute, isEnabled } = useVoice();
    const insets = useSafeAreaInsets();

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: withSpring(isEnabled ? 1 : 0) }],
            opacity: withSpring(isEnabled ? 1 : 0)
        };
    });

    if (!isEnabled) {
        return null;
    }

    return (
        <Animated.View style={[styles.container, { bottom: insets.bottom + 90 }, animatedStyle]}>
            <TouchableOpacity style={[styles.bubble, isMuted && styles.mutedBubble]} onPress={toggleMute} activeOpacity={0.7}>
                {isMuted ? (
                    <MicOff size={28} color={Colors.dark.text} />
                ) : (
                    <Mic size={28} color={Colors.dark.text} />
                )}
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 20,
        zIndex: 1000,
    },
    bubble: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.dark.success,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
    mutedBubble: {
        backgroundColor: Colors.dark.danger,
    }
});

export default VoiceControl;
