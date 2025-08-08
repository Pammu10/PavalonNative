
import React, { createContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { mediaDevices, RTCPeerConnection, RTCSessionDescription, RTCIceCandidate, RTCView, MediaStream } from 'react-native-webrtc';
import { useSocket } from '@/hooks/useSocket';
import { Platform, PermissionsAndroid } from 'react-native';

interface VoiceContextType {
    isMuted: boolean;
    speakingPeers: Set<string>;
    toggleMute: () => void;
    isEnabled: boolean;
}

export const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

const STUN_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

export const VoiceProvider = ({ children }: { children: ReactNode }) => {
    const { socket, gameState } = useSocket();
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const peerConnections = useRef<Map<string, RTCPeerConnection>>(new Map());
    const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
    const [isMuted, setIsMuted] = useState(false);
    const [speakingPeers, setSpeakingPeers] = useState<Set<string>>(new Set());
    const [isEnabled, setIsEnabled] = useState(false);
    const audioTrackRef = useRef<any>(null);
    const isVoiceEnabled = useRef(false);

    const cleanup = useCallback(() => {
        console.log('[Voice] Cleaning up all voice connections.');
        isVoiceEnabled.current = false;
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        setLocalStream(null);
        peerConnections.current.forEach(pc => pc.close());
        peerConnections.current.clear();
        setRemoteStreams(new Map());
        setIsEnabled(false);
    }, [localStream]);

    // Get Mic permission and local stream
    useEffect(() => {
        const inGame = gameState?.roomCode && gameState.players.length > 0;

        const initializeVoice = async () => {
            console.log('[Voice] Joining game, initializing voice...');
            isVoiceEnabled.current = true;

            try {
                if (Platform.OS === 'android') {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
                        {
                            title: "Microphone Permission",
                            message: "Pavalon needs access to your microphone for in-game voice chat.",
                            buttonNeutral: "Ask Me Later",
                            buttonNegative: "Cancel",
                            buttonPositive: "OK"
                        }
                    );
                    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                        console.log('[Voice] Microphone permission denied');
                        alert('Microphone permission is required for voice chat.');
                        isVoiceEnabled.current = false;
                        return;
                    }
                }

                const stream = await mediaDevices.getUserMedia({ audio: true, video: false });
                setLocalStream(stream);
                audioTrackRef.current = stream.getAudioTracks()[0];
                audioTrackRef.current.enabled = !isMuted;
                setIsEnabled(true);

            } catch (error) {
                console.error('[Voice] Error getting user media:', error);
                alert('Microphone permission is required for voice chat.');
                isVoiceEnabled.current = false;
            }
        };

        if (inGame && !localStream) {
            initializeVoice();
        } else if (!inGame && localStream) {
            console.log('[Voice] Left game, cleaning up.');
            cleanup();
        }

        return () => {
            if (isVoiceEnabled.current) {
                cleanup();
            }
        };
    }, [gameState?.roomCode, gameState?.players.length, isMuted, localStream, cleanup]);


    const toggleMute = useCallback(() => {
        if (audioTrackRef.current) {
            const nextMuted = !isMuted;
            audioTrackRef.current.enabled = !nextMuted;
            setIsMuted(nextMuted);
        }
    }, [isMuted]);

    const createPeerConnection = useCallback((socketId: string) => {
        try {
            const pc = new RTCPeerConnection(STUN_SERVERS);
            
            pc.addEventListener('icecandidate', (event) => {
                if (event && event.candidate) {
                    socket?.emit('voice:ice-candidate', { targetId: socketId, candidate: event.candidate });
                }
            });
            
            pc.addEventListener('track', (event) => {
                console.log(`[Voice] Received remote stream from ${socketId}`);
                setRemoteStreams(prev => new Map(prev).set(socketId, event.streams[0]));
            });

            if (localStream) {
                localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
            }
            
            peerConnections.current.set(socketId, pc);
            return pc;
        } catch (error) {
            console.error(`[Voice] Failed to create peer connection for ${socketId}:`, error);
            return null;
        }
    }, [localStream, socket]);

    // Main connection management effect
    useEffect(() => {
        if (!localStream || !socket || !gameState?.players) return;

        const currentPeers = peerConnections.current.keys();
        const playersMap = new Map(gameState.players.map(p => [p.id, p]));
        
        // Remove connections for players who left
        for(const peerId of currentPeers) {
            if(!playersMap.has(peerId) || peerId === socket.id) {
                peerConnections.current.get(peerId)?.close();
                peerConnections.current.delete(peerId);
                setRemoteStreams(prev => {
                    const next = new Map(prev);
                    next.delete(peerId);
                    return next;
                });
            }
        }
    }, [gameState?.players, localStream, socket?.id, createPeerConnection]);

    const handleNewUser = useCallback(async ({ socketId }: { socketId: string }) => {
        if (peerConnections.current.has(socketId) || !localStream || socketId === socket?.id) return;
        
        console.log(`[Voice] New user ${socketId} joined, creating offer...`);
        const pc = createPeerConnection(socketId);
        if(pc){
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket?.emit('voice:offer', { targetId: socketId, sdp: pc.localDescription });
        }
    }, [createPeerConnection, localStream, socket]);
    
    const handleOffer = useCallback(async ({ fromId, sdp }) => {
        if (!localStream) return;
        console.log(`[Voice] Received offer from ${fromId}`);
        const pc = createPeerConnection(fromId);
        if(pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket?.emit('voice:answer', { targetId: fromId, sdp: pc.localDescription });
        }
    }, [createPeerConnection, localStream, socket]);

    const handleAnswer = useCallback(async ({ fromId, sdp }) => {
        console.log(`[Voice] Received answer from ${fromId}`);
        const pc = peerConnections.current.get(fromId);
        if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        }
    }, []);

    const handleIceCandidate = useCallback(async ({ fromId, candidate }) => {
        const pc = peerConnections.current.get(fromId);
        if (pc && candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
    }, []);
    
    const handleUserLeft = useCallback(({ socketId }: { socketId: string }) => {
        console.log(`[Voice] User ${socketId} left, cleaning up peer connection.`);
        peerConnections.current.get(socketId)?.close();
        peerConnections.current.delete(socketId);
        setRemoteStreams(prev => {
            const next = new Map(prev);
            next.delete(socketId);
            return next;
        });
    }, []);

    // Signaling handlers
    useEffect(() => {
        if (!socket) return;
        socket.on('voice:user-joined', handleNewUser);
        socket.on('voice:offer', handleOffer);
        socket.on('voice:answer', handleAnswer);
        socket.on('voice:ice-candidate', handleIceCandidate);
        socket.on('voice:user-left', handleUserLeft);
        return () => {
            socket.off('voice:user-joined', handleNewUser);
            socket.off('voice:offer', handleOffer);
            socket.off('voice:answer', handleAnswer);
            socket.off('voice:ice-candidate', handleIceCandidate);
            socket.off('voice:user-left', handleUserLeft);
        };
    }, [socket, handleNewUser, handleOffer, handleAnswer, handleIceCandidate, handleUserLeft]);

    // Speaking detection
    useEffect(() => {
        const interval = setInterval(async () => {
            const newSpeakingPeers = new Set<string>();
            for (const [socketId, pc] of peerConnections.current.entries()) {
                if (pc.signalingState !== 'closed') {
                    const stats = await pc.getStats();
                    stats.forEach(report => {
                        if (report.type === 'inbound-rtp' && report.kind === 'audio') {
                            if (report.audioLevel > 0.1) { // audioLevel is between 0 and 1
                                newSpeakingPeers.add(socketId);
                            }
                        }
                    });
                }
            }
            setSpeakingPeers(newSpeakingPeers);
        }, 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <VoiceContext.Provider value={{ isMuted, toggleMute, speakingPeers, isEnabled }}>
            {children}
            {Array.from(remoteStreams.values()).map((stream, index) => (
                <RTCView key={index} streamURL={stream.toURL()} style={{ width: 0, height: 0 }} />
            ))}
        </VoiceContext.Provider>
    );
};