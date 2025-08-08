
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert, TextInput, ActivityIndicator, useWindowDimensions, ImageBackground, Image } from 'react-native';
import Colors from '@/constants/Colors';
import StyledButton from '@/components/StyledButton';
import { useAuth } from '@/hooks/useAuth';
import PlayerTile from '@/components/PlayerTile';
import { Player, GamePhase } from '@/types/types';
import { BORDER_COLORS, ICONS, IconOption, BorderOption, THEMES, ThemeOption } from '@/constants/Customization';
import apiClient, { ServerStartupError } from '@/api/client';
import * as Haptics from 'expo-haptics';
import { Lock } from 'lucide-react-native';
import AchievementCard from '@/components/AchievementCard';
import { useSocket } from '@/hooks/useSocket';
import { DEFAULT_ICONS } from '@/constants/Game';
import { getBackgroundImage } from '@/constants/Backgrounds';
import StyledCard from '@/components/StyledCard';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

interface ClientAchievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    rewards: { type: string; value: string; name: string }[];
    unlocked: boolean;
}

const RESTART_COOLDOWN = 120000; // 2 minutes in ms

const ProfileScreen = () => {
    const { signOut, user, updateUser, updateUsername } = useAuth();
    const { socket, gameState } = useSocket();
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    const [title, setTitle] = useState(user?.selectedTitle || '');
    const [border, setBorder] = useState(user?.selectedBorder || 'default');
    const [icon, setIcon] = useState(user?.selectedIcon || 'gem');
    const [background, setBackground] = useState(user?.selectedBackground || 'default');
    
    const [achievements, setAchievements] = useState<ClientAchievement[]>([]);
    const [cooldownTime, setCooldownTime] = useState(0);

    const [activeTab, setActiveTab] = useState(0);

    const [newUsername, setNewUsername] = useState(user?.username || '');
    const [isUpdatingUsername, setIsUpdatingUsername] = useState(false);

    const backgroundSource = getBackgroundImage(background);
    const tabBarHeight = useBottomTabBarHeight();


    const self = useMemo(() => {
        if (!gameState || !socket) return null;
        return gameState.players.find(p => p.id === socket.id);
    }, [gameState, socket]);

    useEffect(() => {
        if (!gameState?.lastRestartInitiatedAt) {
            setCooldownTime(0);
            return;
        }

        const interval = setInterval(() => {
            const elapsed = Date.now() - (gameState.lastRestartInitiatedAt || 0);
            const remaining = RESTART_COOLDOWN - elapsed;
            if (remaining <= 0) {
                 setCooldownTime(0);
                 clearInterval(interval);
            } else {
                 setCooldownTime(Math.ceil(remaining / 1000));
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [gameState?.lastRestartInitiatedAt]);

    const isHost = self?.isHost ?? false;
    const isInGame = gameState && gameState.phase !== GamePhase.LOBBY && gameState.phase !== GamePhase.END_GAME && gameState.phase !== GamePhase.HOME;
    const isRestartVoteActive = !!gameState?.restartVote;
    const isOnCooldown = cooldownTime > 0;
    
    const handleRestart = () => {
        if (socket) {
            socket.emit('initiateRestart');
        }
    };
    
    const handleKickPlayer = (playerIdToKick: string) => {
        Alert.alert(
            "Kick Player", "Are you sure you want to kick this player from the game? This will end the current game for everyone.",
            [{ text: "Cancel", style: "cancel" }, { text: "Kick", style: "destructive", onPress: () => socket?.emit('kickPlayer', playerIdToKick) }]
        );
    }

    const fetchAchievements = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await apiClient.get('/achievements');
            setAchievements(response.data);
        } catch (error) {
            console.error("Failed to fetch achievements:", error);
            Alert.alert("Error", "Could not load achievement data.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAchievements();
    }, [fetchAchievements]);

    const unlockedBorders = useMemo(() => {
        const unlocked = new Set(['default']);
        achievements.forEach(ach => {
            if (ach.unlocked) {
                ach.rewards.forEach(reward => {
                    if (reward.type === 'BORDER') unlocked.add(reward.value);
                });
            }
        });
        return unlocked;
    }, [achievements]);

    const unlockedIcons = useMemo(() => {
        const unlocked = new Set(DEFAULT_ICONS);
        achievements.forEach(ach => {
            if (ach.unlocked) {
                ach.rewards.forEach(reward => {
                    if (reward.type === 'ICON') unlocked.add(reward.value);
                });
            }
        });
        return unlocked;
    }, [achievements]);

    const unlockedBackgrounds = useMemo(() => {
        const unlocked = new Set(['default', 'goodguy', 'badguy', 'forestday', 'forestnight']);
        achievements.forEach(ach => {
            if (ach.unlocked) {
                ach.rewards.forEach(reward => {
                    if (reward.type === 'BACKGROUND') unlocked.add(reward.value);
                });
            }
        });
        return unlocked;
    }, [achievements]);

    useEffect(() => {
        if (user) {
            setTitle(user.selectedTitle || '');
            setBorder(user.selectedBorder || 'default');
            setIcon(user.selectedIcon || 'gem');
            setBackground(user.selectedBackground || 'default');
            setNewUsername(user.username || '');
        }
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await apiClient.post('/user/customize', { title, border, icon, background });
            // The updateUser call is important to make sure the saved state is the final truth
            await updateUser({ selectedTitle: title, selectedBorder: border, selectedIcon: icon, selectedBackground: background });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Your profile has been updated!');
        } catch (error: any) {
            if (error instanceof ServerStartupError) {
                Alert.alert("Connecting to Server", error.message);
            } else {
                console.error('Failed to save customization:', error);
                const message = error.response?.data?.message || 'Could not save your changes.';
                Alert.alert('Error', message);
            }
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateUsername = async () => {
        if (isInGame) return Alert.alert("Action Denied", "Cannot change username while a game is in progress.");
        if (newUsername.length < 3 || newUsername.length > 10) return Alert.alert("Invalid Username", "Username must be between 3 and 10 characters.");
        if (newUsername === user?.username) return Alert.alert("No Change", "This is already your username.");
        
        setIsUpdatingUsername(true);
        try {
            await updateUsername(newUsername);
        } catch (error) {
            // Error is already handled in AuthContext
        } finally {
            setIsUpdatingUsername(false);
        }
    };

    const handleSelection = (type: 'border' | 'icon' | 'background', value: string) => {
        Haptics.selectionAsync();
        if (type === 'border') setBorder(value);
        if (type === 'icon') setIcon(value);
        if (type === 'background') setBackground(value);
    };

    const handleLockedItemPress = useCallback((itemValue: string, itemType: 'BORDER' | 'ICON' | 'BACKGROUND') => {
        const achievement = achievements.find(ach => 
            ach.rewards.some(rew => rew.type === itemType && rew.value === itemValue)
        );
        if (achievement) {
            Alert.alert(
                'Item Locked',
                `Unlock by completing the achievement:\n\n"${achievement.name}"\n\n${achievement.description}`
            );
        }
    }, [achievements]);

    const mockPlayer: Player = {
        id: user?.id.toString() || 'preview',
        userId: user?.id || 0,
        name: user?.username || 'Player',
        role: null, alignment: null, isHost: false, hasVoted: false, status: 'CONNECTED',
        selectedTitle: title, selectedBorder: border, selectedIcon: icon, selectedBackground: background,
    };

    const renderCustomizationTabs = () => {
        const { width: screenWidth } = useWindowDimensions();
        
        const { gridItemWidth } = useMemo(() => {
            const numColumns = 4;
            const gridGap = 15;
            const gridContainerPadding = 10;
            const availableGridWidth = screenWidth - (styles.scrollContainer.paddingHorizontal * 2) - (styles.cardContent.padding * 2) - (gridContainerPadding * 2);
            const itemWidth = (availableGridWidth - (gridGap * (numColumns - 1))) / numColumns;
            return { gridItemWidth: itemWidth };
        }, [screenWidth]);

        const renderIconGridItem = (i: IconOption) => {
            const isUnlocked = unlockedIcons.has(i.value);
            return (
                <TouchableOpacity 
                    key={i.value} 
                    style={[styles.gridItem, {width: gridItemWidth}]} 
                    onPress={() => isUnlocked ? handleSelection('icon', i.value) : handleLockedItemPress(i.value, 'ICON')}
                >
                    <View style={[styles.iconBox, { borderColor: icon === i.value ? Colors.dark.primary : Colors.dark.border }, !isUnlocked && styles.lockedItem]}>
                        <i.component color={icon === i.value ? Colors.dark.primary : (isUnlocked ? Colors.dark.text : Colors.dark.border)} size={24} />
                        {!isUnlocked && <View style={styles.lockOverlay}><Lock size={20} color={Colors.dark.background} /></View>}
                    </View>
                    <Text style={styles.gridLabel} numberOfLines={1}>{i.name}</Text>
                </TouchableOpacity>
            );
        };
        
        const renderBorderGridItem = (b: BorderOption) => {
            const isUnlocked = unlockedBorders.has(b.value);
            return (
                <TouchableOpacity key={b.value} style={[styles.gridItem, {width: gridItemWidth}]} onPress={() => isUnlocked ? handleSelection('border', b.value) : handleLockedItemPress(b.value, 'BORDER')}>
                    <View style={[styles.colorSwatch, { backgroundColor: b.color, borderColor: border === b.value ? Colors.dark.primary : 'transparent' }, !isUnlocked && styles.lockedItem]}>
                        {!isUnlocked && <Lock size={20} color={Colors.dark.background} />}
                    </View>
                    <Text style={styles.gridLabel}>{b.name}</Text>
                </TouchableOpacity>
            );
        };

        const renderBackgroundGridItem = (t: ThemeOption) => {
            const isUnlocked = unlockedBackgrounds.has(t.value);
            return (
                <TouchableOpacity key={t.value} style={[styles.gridItem, {width: gridItemWidth}]} onPress={() => isUnlocked ? handleSelection('background', t.value) : handleLockedItemPress(t.value, 'BACKGROUND')}>
                    <View style={[styles.themeBox, { borderColor: background === t.value ? Colors.dark.primary : 'transparent' }, !isUnlocked && styles.lockedItem]}>
                        <Image source={t.thumbnail} style={styles.themeThumbnail} />
                        {!isUnlocked && <View style={styles.lockOverlay}><Lock size={20} color={Colors.dark.background} /></View>}
                    </View>
                    <Text style={styles.gridLabel}>{t.name}</Text>
                </TouchableOpacity>
            );
        };

        const TAB_CONFIG = [
            { key: 'borders', title: 'Borders', data: BORDER_COLORS, render: renderBorderGridItem },
            { key: 'icons', title: 'Icons', data: ICONS, render: renderIconGridItem },
            { key: 'themes', title: 'Themes', data: THEMES, render: renderBackgroundGridItem },
        ];
        
        const activeTabData = TAB_CONFIG[activeTab];

        return (
            <View>
                 <View style={styles.subTabsContainer}>
                    {TAB_CONFIG.map((tab, index) => (
                        <TouchableOpacity key={tab.key} onPress={() => setActiveTab(index)} style={styles.tab}>
                            <Text style={[styles.tabText, activeTab === index && styles.activeTabText]}>{tab.title}</Text>
                            {activeTab === index && <View style={styles.activeTabIndicator} />}
                        </TouchableOpacity>
                    ))}
                </View>
                <View style={styles.grid}>
                    {activeTabData.data.map(d => activeTabData.render(d as any))}
                </View>
            </View>
        );
    }

    return (
        <ImageBackground source={backgroundSource} style={styles.background}>
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                    
                    <StyledCard style={{ marginBottom: 20 }}>
                        <Text style={styles.cardTitle}>Settings</Text>
                        <View style={styles.cardContent}>
                             <Text style={styles.subSectionTitle}>Account</Text>
                             <TextInput
                                style={[styles.textInput, isInGame && styles.disabledInput]}
                                value={newUsername}
                                onChangeText={setNewUsername}
                                placeholder="New username"
                                placeholderTextColor={Colors.dark.icon}
                                editable={!isInGame}
                            />
                            <StyledButton
                                title="Update Username"
                                onPress={handleUpdateUsername}
                                loading={isUpdatingUsername}
                                disabled={isUpdatingUsername || newUsername === user?.username || isInGame}
                                style={{ marginTop: 10 }}
                            />
                            {isInGame && <Text style={styles.warningText}>Cannot change username while a game is in progress.</Text>}
                        </View>
                        {isHost && isInGame && (
                            <View style={styles.cardContent}>
                                <Text style={[styles.subSectionTitle, { color: Colors.dark.danger }]}>Host Controls</Text>
                                <StyledButton
                                    title={isRestartVoteActive ? "Vote in Progress" : isOnCooldown ? `Restart Cooldown (${cooldownTime}s)` : "Initiate Game Restart"}
                                    onPress={handleRestart}
                                    variant='secondary'
                                    disabled={isRestartVoteActive || isOnCooldown}
                                    style={{ marginBottom: 10 }}
                                />
                                {gameState.players.filter(p => p.id !== socket?.id).map(p => (
                                    <View key={p.id} style={styles.kickPlayerRow}>
                                        <Text style={styles.kickPlayerName}>{p.name}</Text>
                                        <StyledButton title="Kick" variant='danger' style={{width: 80, paddingVertical: 8}} textStyle={{fontSize: 14}} onPress={() => handleKickPlayer(p.id)} />
                                    </View>
                                ))}
                            </View>
                        )}
                        <View style={styles.cardContent}>
                            <StyledButton title="Sign Out" onPress={signOut} variant='danger' />
                        </View>
                    </StyledCard>

                    <StyledCard style={{ marginBottom: 20 }}>
                        <Text style={styles.cardTitle}>Profile Customization</Text>
                        <View style={styles.cardContent}>
                            <Text style={styles.subSectionTitle}>Live Preview</Text>
                            <View style={styles.previewContainer}><PlayerTile player={mockPlayer} /></View>
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.subSectionTitle}>Custom Title</Text>
                            <TextInput style={styles.textInput} placeholder="Enter your title..." placeholderTextColor={Colors.dark.icon} value={title} onChangeText={setTitle} maxLength={25}/>
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.subSectionTitle}>Customize Appearance</Text>
                            {renderCustomizationTabs()}
                        </View>
                    </StyledCard>
                    
                    <StyledCard>
                        <Text style={styles.cardTitle}>Achievements</Text>
                        <View style={styles.cardContent}>
                             {isLoading ? <ActivityIndicator color={Colors.dark.primary}/> : achievements.map(ach => <AchievementCard key={ach.id} {...ach} />)}
                        </View>
                    </StyledCard>

                </ScrollView>
                <View style={[styles.footer, { bottom: tabBarHeight }]}>
                    <StyledButton title="Save Changes" onPress={handleSave} loading={isSaving}/>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    background: { flex: 1 },
    container: { flex: 1, backgroundColor: 'transparent' },
    scrollContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 120 },
    cardContent: { padding: 15 },
    cardTitle: { fontSize: 22, fontWeight: 'bold', color: Colors.dark.text, fontFamily: 'IM-Fell', textAlign: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
    subSectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.dark.text, fontFamily: 'IM-Fell', marginBottom: 10 },
    previewContainer: { alignItems: 'center', justifyContent: 'center', height: 200, width: 150, alignSelf: 'center' },
    textInput: { backgroundColor: Colors.dark.cardMuted, color: Colors.dark.text, padding: 15, borderRadius: 12, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, fontFamily: 'IM-Fell' },
    disabledInput: { opacity: 0.6 },
    warningText: { color: Colors.dark.primary, fontSize: 12, textAlign: 'center', marginTop: 8 },
    kickPlayerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.dark.cardMuted, padding: 10, borderRadius: 8, marginBottom: 5 },
    kickPlayerName: { color: Colors.dark.text, fontFamily: 'IM-Fell' },
    subTabsContainer: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.dark.border, marginBottom: 15 },
    tab: { flex: 1, alignItems: 'center', padding: 10 },
    tabText: { color: Colors.dark.icon, fontSize: 14, fontWeight: '600', fontFamily: 'IM-Fell' },
    activeTabText: { color: Colors.dark.primary },
    activeTabIndicator: { height: 3, width: '60%', backgroundColor: Colors.dark.primary, marginTop: 5, borderRadius: 2 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, justifyContent: 'center' },
    gridItem: { alignItems: 'center', marginBottom: 10 },
    colorSwatch: { width: 60, height: 60, borderRadius: 30, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
    iconBox: { width: 60, height: 60, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.dark.cardMuted },
    themeBox: { width: 60, height: 60, borderRadius: 12, borderWidth: 3, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    themeThumbnail: { width: '100%', height: '100%' },
    lockedItem: { opacity: 0.5 },
    lockOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 10 },
    gridLabel: { color: Colors.dark.icon, fontSize: 12, marginTop: 8, textAlign: 'center', fontFamily: 'IM-Fell' },
    footer: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, backgroundColor: 'rgba(21, 23, 24, 0.9)', borderTopWidth: 1, borderTopColor: Colors.dark.border },
});

export default ProfileScreen;
