

import React, { createContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/hooks/useAuth';
import { GameState, Message, Friend, FriendRequest, GameInvite, User, GamePhase } from '@/types/types';
import { API_URL } from '@/api/client';
import { useRouter, usePathname } from 'expo-router';
import { Alert } from 'react-native';
import apiClient from '@/api/client';

interface SocketContextType {
  socket: Socket | null;
  gameState: GameState | null;
  isConnected: boolean;
  friends: Friend[];
  friendRequests: FriendRequest[];
  sentFriendRequests: FriendRequest[];
  gameInvites: GameInvite[];
  addFriend: (username: string) => Promise<void>;
  respondToFriendRequest: (requesterId: number, action: 'accept' | 'decline') => Promise<void>;
  removeFriend: (friendId: number) => Promise<void>;
  cancelFriendRequest: (recipientId: number) => Promise<void>;
  inviteFriendToGame: (friendId: number) => void;
  acceptInvite: (roomCode: string) => void;
  declineInvite: (roomCode: string) => void;
  refetchSocialData: () => void;
}

export const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const { token, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Social State
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [sentFriendRequests, setSentFriendRequests] = useState<FriendRequest[]>([]);
  const [gameInvites, setGameInvites] = useState<GameInvite[]>([]);
  const inviteCooldowns = useRef<Map<number, number>>(new Map());

  const refetchSocialData = useCallback(async () => {
    if (!token) return;
    try {
        const [friendsRes, requestsRes, sentRequestsRes] = await Promise.all([
            apiClient.get('/social/friends'),
            apiClient.get('/social/requests'),
            apiClient.get('/social/requests/sent'),
        ]);
        setFriends(friendsRes.data);
        setFriendRequests(requestsRes.data);
        setSentFriendRequests(sentRequestsRes.data);
    } catch (error) {
        console.error("Failed to fetch social data", error);
        Alert.alert("Error", "Could not load your social information.");
    }
  }, [token]);

  useEffect(() => {
    if (token) {
        refetchSocialData();
    } else {
        // Clear social data on logout
        setFriends([]);
        setFriendRequests([]);
        setSentFriendRequests([]);
        setGameInvites([]);
    }
  }, [token, refetchSocialData]);


  // Effect for managing the socket connection itself
  useEffect(() => {
    if (token && user) {
      console.log('[SocketProvider] Auth token and user found, creating socket...');
      const newSocket = io(API_URL, {
        auth: { token },
        reconnectionAttempts: 5,
      });

      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('[SocketProvider] ==> Socket connected:', newSocket.id);
        setIsConnected(true);
      });

      newSocket.on('connect_error', (err) => {
        console.error('[SocketProvider] ==> Connection Error:', err);
        setIsConnected(false);
      });

      newSocket.on('disconnect', (reason) => {
        console.log('[SocketProvider] ==> Socket disconnected:', reason);
        setIsConnected(false);
      });

      newSocket.on('updateGameState', (newGameState: GameState) => {
        console.log(`[SocketProvider] ==> Received 'updateGameState'. Room: ${newGameState.roomCode}, Phase: ${newGameState.phase}`);
        setGameState(newGameState);
      });

      newSocket.on('chatMessage', (message: Message) => {
        console.log(`[SocketProvider] ==> Received 'chatMessage'`);
        setGameState(prevState => {
            if (!prevState) return null;
            const newChat = [...prevState.chat, message];
            if (newChat.length > 100) {
                newChat.shift();
            }
            return {
                ...prevState,
                chat: newChat,
            };
        });
      });
      
      newSocket.on('kicked', (reason: string) => {
        console.log(`[SocketProvider] ==> Received 'kicked': ${reason}`);
        Alert.alert("Removed from Game", reason);
        setGameState(null); // This will trigger the navigation useEffect
      });

      newSocket.on('error', (message: string) => {
        console.error(`[SocketProvider] ==> Received server error: ${message}`);
        Alert.alert('Server Error', message);
      });

      // Social Listeners
      newSocket.on('social:status', ({ userId, isOnline, isInGame, gamePhase }: { userId: number, isOnline: boolean, isInGame: boolean, gamePhase?: GamePhase | null }) => {
        setFriends(prev => prev.map(f => f.id === userId ? { ...f, isOnline, isInGame, gamePhase: gamePhase ?? null } : f));
      });
      
      newSocket.on('social:request_received', (request: FriendRequest) => {
          setFriendRequests(prev => [...prev, request]);
          Alert.alert("New Friend Request", `You have a new friend request from ${request.username}.`);
      });
      
      newSocket.on('social:request_accepted', (newFriend: Friend) => {
          setFriends(prev => [...prev, newFriend]);
          setSentFriendRequests(prev => prev.filter(req => req.id !== newFriend.id));
          setFriendRequests(prev => prev.filter(req => req.id !== newFriend.id));
          Alert.alert("Friend Added", `You are now friends with ${newFriend.username}.`);
      });

      newSocket.on('social:friend_removed', ({ friendId }: { friendId: number }) => {
          setFriends(prev => prev.filter(f => f.id !== friendId));
          Alert.alert("Friend Removed", "A user has removed you from their friends list.");
      });

      newSocket.on('social:invite_received', (invite: GameInvite) => {
          setGameInvites(prev => [...prev, invite]);
      });


      return () => {
        console.log('[SocketProvider] Cleaning up socket.');
        newSocket.disconnect();
      };
    } else {
        if (socket) {
            console.log('[SocketProvider] No token/user, disconnecting existing socket.');
            socket.disconnect();
            setSocket(null);
            setIsConnected(false);
            setGameState(null);
        }
    }
  }, [token, user]);

  // Effect for handling navigation based on game state changes
  useEffect(() => {
    const logPrefix = '[SocketProvider NavEffect]';
    console.log(`${logPrefix} State changed. Current Path: ${pathname}, GameState Room: ${gameState?.roomCode}`);

    const isInGameScreen = pathname.startsWith('/game/');

    if (gameState?.roomCode && pathname === '/lobby') {
        console.log(`${logPrefix} Game state appeared while in lobby. Navigating to game...`);
        router.replace(`/game/${gameState.roomCode}`);
        return;
    }

    if (!gameState?.roomCode && isInGameScreen) {
        console.log(`${logPrefix} Game state disappeared while in game screen. Navigating to lobby...`);
        router.replace('/(tabs)/lobby');
        return;
    }
  }, [gameState?.roomCode, pathname, router]);

  // --- Social Functions ---
    const addFriend = async (username: string) => {
        try {
            const response = await apiClient.post('/social/add', { username });
            Alert.alert("Success", response.data.message);
            if (response.data.sentRequest) {
                setSentFriendRequests(prev => [...prev, response.data.sentRequest]);
            }
        } catch (err: any) {
            const message = err.response?.data?.message || 'Failed to send friend request.';
            Alert.alert("Error", message);
        }
    };
    
    const respondToFriendRequest = async (requesterId: number, action: 'accept' | 'decline') => {
        try {
            await apiClient.post('/social/respond', { requesterId, action });
            setFriendRequests(prev => prev.filter(req => req.id !== requesterId));
            if (action === 'accept') {
                Alert.alert("Success", "Friend request accepted!");
            } else {
                Alert.alert("Success", "Friend request declined.");
            }
        } catch (err: any) {
             Alert.alert("Error", err.response?.data?.message || 'Action failed.');
        }
    };

    const removeFriend = async (friendId: number) => {
        Alert.alert(
            "Remove Friend",
            "Are you sure you want to remove this friend?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Remove", style: "destructive",
                    onPress: async () => {
                        try {
                            await apiClient.delete(`/social/remove/${friendId}`);
                            setFriends(prev => prev.filter(f => f.id !== friendId));
                            Alert.alert("Success", "Friend removed.");
                        } catch (err: any) {
                             Alert.alert("Error", err.response?.data?.message || 'Failed to remove friend.');
                        }
                    }
                }
            ]
        );
    };

    const cancelFriendRequest = async (recipientId: number) => {
        try {
            await apiClient.delete(`/social/request/cancel/${recipientId}`);
            setSentFriendRequests(prev => prev.filter(req => req.id !== recipientId));
            Alert.alert("Success", "Friend request cancelled.");
        } catch (err: any) {
            const message = (err as any).response?.data?.message || 'Failed to cancel request.';
            Alert.alert("Error", message);
        }
    };
    
    const inviteFriendToGame = (friendId: number) => {
        const now = Date.now();
        const lastInviteTime = inviteCooldowns.current.get(friendId);

        if (lastInviteTime && (now - lastInviteTime) < 10000) { // 10 second cooldown
            const timeLeft = Math.ceil((10000 - (now - lastInviteTime)) / 1000);
            Alert.alert("Cooldown", `Please wait ${timeLeft}s before inviting this player again.`);
            return;
        }

        inviteCooldowns.current.set(friendId, now);
        
        if (gameState?.roomCode && gameState.phase === GamePhase.LOBBY) {
            socket?.emit('social:invite_to_game', { friendId });
            Alert.alert("Success", "Game invite sent!");
        } else {
            Alert.alert("Cannot Invite", "You must be in a game lobby to invite friends.");
        }
    };
    
    const acceptInvite = useCallback((roomCode: string) => {
      const nonSwitchablePhases = [
          GamePhase.ROLE_REVEAL, GamePhase.TEAM_SELECTION, GamePhase.TEAM_VOTE,
          GamePhase.QUEST_VOTE, GamePhase.QUEST_RESULT, GamePhase.ASSASSINATION,
      ];
      if (gameState?.roomCode && nonSwitchablePhases.includes(gameState.phase)) {
          Alert.alert("Cannot Join", "You cannot accept an invite while in an active game.");
          return;
      }
      setGameInvites(prev => prev.filter(inv => inv.roomCode !== roomCode));
      socket?.emit('joinRoom', { roomCode });
  }, [gameState?.roomCode, gameState?.phase, socket]);

  const declineInvite = useCallback((roomCode: string) => {
      setGameInvites(prev => prev.filter(inv => inv.roomCode !== roomCode));
  }, []);

  return (
    <SocketContext.Provider value={{ socket, gameState, isConnected, friends, friendRequests, sentFriendRequests, gameInvites, addFriend, respondToFriendRequest, removeFriend, cancelFriendRequest, inviteFriendToGame, acceptInvite, declineInvite, refetchSocialData }}>
      {children}
    </SocketContext.Provider>
  );
};