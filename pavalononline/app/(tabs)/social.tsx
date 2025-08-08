import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, RefreshControl, ScrollView, ActivityIndicator, ImageBackground } from 'react-native';
import Colors from '@/constants/Colors';
import { Users, UserPlus, Mail, Check, X, Trash2, Send } from 'lucide-react-native';
import { useSocket } from '@/hooks/useSocket';
import { Friend, FriendRequest, GamePhase } from '@/types/types';
import StyledCard from '@/components/StyledCard';
import StyledButton from '@/components/StyledButton';
import StyledTextInput from '@/components/StyledTextInput';
import apiClient from '@/api/client';
import { useAuth } from '@/hooks/useAuth';
import { getBackgroundImage } from '@/constants/Backgrounds';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { getBorderColor, getIconComponent } from '@/constants/Customization';

type SocialTab = 'friends' | 'requests' | 'add';

const FriendItem = ({ friend }: { friend: Friend }) => {
    const { inviteFriendToGame, removeFriend, gameState } = useSocket();
    const IconComponent = getIconComponent(friend.selectedIcon);

    const getStatusText = () => {
        if (!friend.isOnline) return 'Offline';
        if (friend.isInGame) {
            if (friend.gamePhase === GamePhase.LOBBY) return 'In Lobby';
            return 'In Game';
        }
        return 'Online';
    };

    const statusColor = friend.isOnline 
        ? (friend.isInGame ? Colors.dark.primary : Colors.dark.success) 
        : Colors.dark.icon;
    
    // Condition for showing invite button
    const canInvite = friend.isOnline && gameState?.phase === GamePhase.LOBBY;

    return (
        <StyledCard style={styles.friendItemContainer} contentContainerStyle={styles.friendItemContent}>
            <View style={[styles.iconContainer, { borderColor: getBorderColor(friend.selectedBorder) }]}>
                <IconComponent color={getBorderColor(friend.selectedBorder)} size={32} />
            </View>
            <View style={styles.friendInfo}>
                <Text style={styles.friendUsername}>{friend.username}</Text>
                <View style={styles.statusContainer}>
                    <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                    <Text style={styles.friendStatus}>{getStatusText()}</Text>
                </View>
            </View>
            <View style={styles.friendActions}>
                {canInvite && (
                    <TouchableOpacity onPress={() => inviteFriendToGame(friend.id)} style={styles.inviteButton}>
                        <Send size={20} color={Colors.dark.primary} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => removeFriend(friend.id)} style={styles.removeButton}>
                    <Trash2 size={20} color={Colors.dark.danger} />
                </TouchableOpacity>
            </View>
        </StyledCard>
    );
};


const FriendsList = () => {
    const { friends, refetchSocialData } = useSocket();
    const [refreshing, setRefreshing] = useState(false);
    const tabBarHeight = useBottomTabBarHeight();
    
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetchSocialData();
        setRefreshing(false);
    }, [refetchSocialData]);

    if (friends.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Users size={48} color={Colors.dark.icon} />
                <Text style={styles.emptyText}>Your friends list is empty.</Text>
                <Text style={styles.emptySubText}>Use the 'Add Friend' tab to find people you know.</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={friends}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <FriendItem friend={item} />}
            contentContainerStyle={{ padding: 15, paddingBottom: tabBarHeight + 15 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />}
        />
    );
};

const RequestItem = ({ request, type }: { request: FriendRequest; type: 'incoming' | 'sent' }) => {
    const { respondToFriendRequest, cancelFriendRequest } = useSocket();
    return (
        <StyledCard style={styles.requestItem} contentContainerStyle={styles.requestItemContent}>
            <Text style={styles.requestUsername}>{request.username}</Text>
            {type === 'incoming' ? (
                <View style={styles.requestActions}>
                    <TouchableOpacity onPress={() => respondToFriendRequest(request.id, 'decline')} style={[styles.requestButton, styles.declineButton]}>
                        <X size={20} color="#FFF" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => respondToFriendRequest(request.id, 'accept')} style={[styles.requestButton, styles.acceptButton]}>
                        <Check size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.requestActions}>
                    <StyledButton title="Cancel" onPress={() => cancelFriendRequest(request.id)} variant="danger" style={{ paddingVertical: 8, width: 100 }} textStyle={{fontSize: 14}}/>
                </View>
            )}
        </StyledCard>
    );
}

const RequestsList = () => {
    const { friendRequests, sentFriendRequests, refetchSocialData } = useSocket();
    const [refreshing, setRefreshing] = useState(false);
    const tabBarHeight = useBottomTabBarHeight();
    
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetchSocialData();
        setRefreshing(false);
    }, [refetchSocialData]);

    return (
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 15, flexGrow: 1, paddingBottom: tabBarHeight + 15 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />}
        >
            <Text style={styles.sectionTitle}>Incoming Requests</Text>
            {friendRequests.length > 0 ? (
                friendRequests.map(req => <RequestItem key={req.id} request={req} type="incoming" />)
            ) : (
                <Text style={styles.emptySubText}>No new friend requests.</Text>
            )}

            <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Sent Requests</Text>
            {sentFriendRequests.length > 0 ? (
                sentFriendRequests.map(req => <RequestItem key={req.id} request={req} type="sent" />)
            ) : (
                <Text style={styles.emptySubText}>You haven't sent any requests.</Text>
            )}
        </ScrollView>
    );
};

interface Suggestion {
    id: number;
    username: string;
    mutual_friends: number;
}

const AddFriend = () => {
    const [username, setUsername] = useState('');
    const { addFriend, sentFriendRequests } = useSocket();
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(true);
    const tabBarHeight = useBottomTabBarHeight();

    const fetchSuggestions = useCallback(async () => {
        try {
            setLoadingSuggestions(true);
            const response = await apiClient.get<Suggestion[]>('/social/suggestions');
            const sentRequestUserIds = new Set(sentFriendRequests.map(req => req.id));
            const filteredSuggestions = response.data.filter(s => !sentRequestUserIds.has(s.id));
            setSuggestions(filteredSuggestions);
        } catch (error) {
            console.error('Failed to fetch suggestions', error);
        } finally {
            setLoadingSuggestions(false);
        }
    }, [sentFriendRequests]);

    useEffect(() => {
        fetchSuggestions();
    }, [fetchSuggestions]);

    const handleAdd = () => {
        if (username.trim()) {
            addFriend(username.trim());
            setUsername('');
        }
    };
    
    const handleAddSuggestion = async (suggestion: Suggestion) => {
        await addFriend(suggestion.username);
        setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    };


    return (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, flexGrow: 1, paddingBottom: tabBarHeight + 20 }}>
            <StyledCard contentContainerStyle={{ padding: 20 }}>
                <Text style={styles.sectionTitle}>Add by Username</Text>
                <StyledTextInput
                    placeholder="Enter username"
                    value={username}
                    onChangeText={setUsername}
                    icon={UserPlus}
                />
                <StyledButton title="Send Friend Request" onPress={handleAdd} disabled={!username.trim()}/>
            </StyledCard>
            
            <View style={{marginTop: 20}}>
                <Text style={styles.sectionTitle}>People You May Know</Text>
                {loadingSuggestions ? (
                    <ActivityIndicator color={Colors.dark.primary} style={{marginTop: 20}} />
                ) : suggestions.length > 0 ? (
                    suggestions.map(s => (
                        <StyledCard key={s.id} style={styles.suggestionItem} contentContainerStyle={styles.suggestionItemContent}>
                            <View>
                                <Text style={styles.suggestionUsername}>{s.username}</Text>
                                {s.mutual_friends > 0 && <Text style={styles.suggestionMutuals}>{s.mutual_friends} mutual friend{s.mutual_friends !== 1 ? 's' : ''}</Text>}
                            </View>
                            <TouchableOpacity onPress={() => handleAddSuggestion(s)} style={styles.suggestionAddButton}>
                                <UserPlus size={20} color={Colors.dark.primary} />
                            </TouchableOpacity>
                        </StyledCard>
                    ))
                ) : (
                    <Text style={styles.emptySubText}>No suggestions right now. Try adding friends by their username!</Text>
                )}
            </View>
        </ScrollView>
    );
};



const TABS = [
    { key: 'friends', title: 'Friends', icon: Users, component: FriendsList },
    { key: 'requests', title: 'Requests', icon: Mail, component: RequestsList },
    { key: 'add', title: 'Add Friend', icon: UserPlus, component: AddFriend },
];

const SocialScreen = () => {
  const [activeTab, setActiveTab] = useState<SocialTab>('friends');
  const ActiveComponent = TABS.find(t => t.key === activeTab)?.component || FriendsList;
  const { user } = useAuth();
  const backgroundSource = getBackgroundImage(user?.selectedBackground);

  return (
    <ImageBackground source={backgroundSource} style={styles.background} blurRadius={3}>
        <View style={styles.overlay} />
        <SafeAreaView style={styles.container}>
            <View style={styles.tabBar}>
                {TABS.map(tab => (
                    <TouchableOpacity key={tab.key} onPress={() => setActiveTab(tab.key as SocialTab)} style={styles.tabItem}>
                        <tab.icon size={24} color={activeTab === tab.key ? Colors.dark.primary : Colors.dark.icon} />
                        <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>{tab.title}</Text>
                    </TouchableOpacity>
                ))}
            </View>
            <ActiveComponent />
        </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(21, 23, 24, 0.8)' },
  container: { flex: 1, backgroundColor: 'transparent' },
  tabBar: { flexDirection: 'row', backgroundColor: 'rgba(26, 28, 29, 0.8)', borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12, gap: 4 },
  tabText: { color: Colors.dark.icon, fontSize: 12, fontWeight: '600' },
  activeTabText: { color: Colors.dark.primary },
  
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { color: Colors.dark.text, fontSize: 22, fontFamily: 'IM-Fell', marginTop: 15 },
  emptySubText: { color: Colors.dark.icon, fontSize: 16, fontFamily: 'IM-Fell', marginTop: 5, textAlign: 'center' },
  
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.dark.text, fontFamily: 'IM-Fell', marginBottom: 15 },
  
  friendItemContainer: {
      marginBottom: 10,
  },
  friendItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
  },
  iconContainer: {
      width: 60,
      height: 60,
      borderRadius: 12,
      borderWidth: 2,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: Colors.dark.card,
  },
  friendInfo: {
      flex: 1,
      marginLeft: 12,
  },
  friendUsername: {
      color: Colors.dark.text,
      fontSize: 18,
      fontFamily: 'IM-Fell',
      fontWeight: 'bold',
  },
  statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
  },
  statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: 6,
  },
  friendStatus: {
      color: Colors.dark.icon,
      fontSize: 14,
      fontFamily: 'IM-Fell',
  },
  friendActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
  },
  inviteButton: {
      padding: 10,
      backgroundColor: Colors.dark.primaryMuted,
      borderRadius: 8,
  },
  removeButton: {
      padding: 10,
      backgroundColor: Colors.dark.dangerMuted,
      borderRadius: 8,
  },
  
  requestItem: { marginBottom: 10 },
  requestItemContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15 },
  requestUsername: { color: Colors.dark.text, fontSize: 16, fontWeight: 'bold' },
  requestActions: { flexDirection: 'row', gap: 10 },
  requestButton: { padding: 10, borderRadius: 20 },
  acceptButton: { backgroundColor: Colors.dark.success },
  declineButton: { backgroundColor: Colors.dark.danger },

  suggestionItem: {
      marginBottom: 10,
  },
  suggestionItemContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 15,
  },
  suggestionUsername: {
      color: Colors.dark.text,
      fontSize: 16,
      fontWeight: 'bold',
  },
  suggestionMutuals: {
      color: Colors.dark.icon,
      fontSize: 12,
      marginTop: 2,
  },
  suggestionAddButton: {
      padding: 10,
      backgroundColor: Colors.dark.primaryMuted,
      borderRadius: 22,
  },
});

export default SocialScreen;
