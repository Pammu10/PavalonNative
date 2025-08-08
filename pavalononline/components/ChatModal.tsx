import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/hooks/useAuth';
import Colors from '@/constants/Colors';
import { Message } from '@/types/types';
import { Send, X } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

interface ChatModalProps {
    onClose: () => void;
}

const ChatModal = ({ onClose }: ChatModalProps) => {
    const { gameState, socket } = useSocket();
    const { user } = useAuth();
    const [newMessage, setNewMessage] = useState('');
    const selfId = user?.id;

    if (!gameState || !socket) return null;

    // Create a memoized reversed array for the FlatList.
    // This ensures new messages are at the "top" of the data array,
    // which, when inverted visually, will appear at the bottom.
    const reversedChat = useMemo(() => {
        return [...gameState.chat].reverse();
    }, [gameState.chat]);


    const handleSendMessage = () => {
        if (newMessage.trim()) {
            socket.emit('sendMessage', newMessage.trim());
            setNewMessage('');
        }
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isSelf = item.senderUserId === selfId;
        const isSystem = item.senderId === 'system';

        const messageContent = isSystem ? (
            <View style={styles.systemMessageContainer}>
                <Text style={styles.systemMessageText}>{item.text}</Text>
            </View>
        ) : (
            <View style={isSelf ? styles.selfMessageContainer : styles.otherMessageContainer}>
                {!isSelf && <Text style={styles.senderName}>{item.senderName}</Text>}
                <Text style={isSelf ? styles.selfMessageText : styles.otherMessageText}>{item.text}</Text>
            </View>
        );
        
        // Apply inversion transform to each row to make it readable
        return (
             <View style={styles.invertedRow}>
                {messageContent}
            </View>
        )
    }

    return (
        <BlurView intensity={30} tint="dark" style={styles.blurContainer}>
            <SafeAreaView style={styles.safeArea}>
                <KeyboardAvoidingView 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.container}
                >
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Game Chat</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <X size={24} color={Colors.dark.text} />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={reversedChat}
                        renderItem={renderMessage}
                        keyExtractor={(item, index) => `${reversedChat.length - index}-${item.senderId}`}
                        style={styles.invertedList} // Use transform to invert the list
                        contentContainerStyle={styles.chatListContent}
                    />
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.textInput}
                            placeholder="Type your message..."
                            placeholderTextColor={Colors.dark.icon}
                            value={newMessage}
                            onChangeText={setNewMessage}
                            onSubmitEditing={handleSendMessage}
                            returnKeyType="send"
                            blurOnSubmit={false}
                        />
                        <TouchableOpacity onPress={handleSendMessage} style={styles.sendButton} disabled={!newMessage.trim()}>
                            <Send size={20} color={Colors.dark.text} />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </BlurView>
    );
};

const styles = StyleSheet.create({
    blurContainer: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: 'rgba(21, 23, 24, 0.85)',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.dark.border,
        backgroundColor: Colors.dark.cardMuted,
    },
    headerTitle: {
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
    invertedList: {
        flex: 1,
        transform: [{ scaleY: -1 }] // Invert the entire list
    },
    invertedRow: {
        transform: [{ scaleY: -1 }] // Invert each row back to normal
    },
    chatListContent: {
        paddingVertical: 15,
    },
    selfMessageContainer: {
        alignSelf: 'flex-end',
        backgroundColor: Colors.dark.chatOwn,
        borderRadius: 15,
        borderBottomRightRadius: 3,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginVertical: 4,
        maxWidth: '80%',
        marginRight: 15,
    },
    selfMessageText: {
        color: Colors.dark.text,
        fontSize: 15,
        fontFamily: 'IM-Fell',
    },
    otherMessageContainer: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.dark.chatOther,
        borderRadius: 15,
        borderBottomLeftRadius: 3,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginVertical: 4,
        maxWidth: '80%',
        marginLeft: 15,
    },
    senderName: {
        color: Colors.dark.primary,
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 2,
        fontFamily: 'IM-Fell',
    },
    otherMessageText: {
        color: Colors.dark.text,
        fontSize: 15,
        fontFamily: 'IM-Fell',
    },
    systemMessageContainer: {
        alignSelf: 'center',
        marginVertical: 8,
    },
    systemMessageText: {
        color: Colors.dark.system,
        fontSize: 12,
        fontFamily: 'IM-Fell',
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: Colors.dark.border,
        backgroundColor: Colors.dark.cardMuted,
        alignItems: 'center',
    },
    textInput: {
        flex: 1,
        backgroundColor: Colors.dark.background,
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: Platform.OS === 'ios' ? 12 : 8,
        color: Colors.dark.text,
        fontSize: 15,
        marginRight: 10,
        fontFamily: 'IM-Fell',
    },
    sendButton: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.dark.primary,
        width: 44,
        height: 44,
        borderRadius: 22,
    },
});

export default ChatModal;