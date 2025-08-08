import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator, TouchableOpacity, useWindowDimensions, ImageBackground, FlatList, ScrollView, RefreshControl, ViewStyle, Modal } from 'react-native';
import Colors from '@/constants/Colors';
import apiClient, { ServerStartupError } from '@/api/client';
import { useAuth } from '@/hooks/useAuth';
import { LeaderboardData, LeaderboardEntry, PlayerStats, DragonsBreathStats, DragonsBreathLeaderboardData, Alignment, MatchPlayerPerformance } from '@/types/types';
import { Award, BarChart3, Medal, ShieldCheck, Skull, TrendingUp, Trophy, Swords, User, Flame, Shield, Eye, Heart } from 'lucide-react-native';
import { getBackgroundImage } from '@/constants/Backgrounds';
import StyledCard from '@/components/StyledCard';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import MatchDetailsModal from '@/components/MatchDetailsModal';

// --- API HOOK ---
const useApiData = <T,>(endpoint: string) => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async (isRefreshing = false) => {
        if (!isRefreshing) setLoading(true);
        try {
            setError(null);
            const response = await apiClient.get<T>(endpoint);
            setData(response.data);
        } catch (err: any) {
            setError(err instanceof ServerStartupError ? "The server is starting up. Please refresh." : 'Could not load data.');
        } finally {
            setLoading(false);
        }
    }, [endpoint]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { data, loading, error, refetch: fetchData };
};


// --- SKELETONS ---
const Skeleton = ({ style }: { style?: any }) => <View style={[styles.skeleton, style]} />;

const StatCardSkeleton = ({ style }: { style?: ViewStyle }) => (
    <StyledCard contentContainerStyle={styles.statCardContent} style={style}>
        <Skeleton style={{ width: 32, height: 32, borderRadius: 16, marginBottom: 8 }} />
        <Skeleton style={{ height: 14, width: '80%', marginBottom: 8 }} />
        <Skeleton style={{ height: 36, width: '50%' }} />
    </StyledCard>
);

const WinRateBarSkeleton = () => (
    <View style={{ marginBottom: 15 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Skeleton style={{ height: 16, width: '40%' }} />
            <Skeleton style={{ height: 16, width: '20%' }} />
        </View>
        <Skeleton style={{ height: 10, width: '100%', borderRadius: 5 }} />
    </View>
);

const MatchHistoryRowSkeleton = () => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: Colors.dark.cardMuted, borderRadius: 10, marginBottom: 8 }}>
        <View>
            <Skeleton style={{ height: 18, width: 120, marginBottom: 4 }} />
            <Skeleton style={{ height: 12, width: 80 }} />
        </View>
        <Skeleton style={{ height: 30, width: 70, borderRadius: 15 }} />
    </View>
);

const LeaderboardPageSkeleton = () => (
    <ScrollView contentContainerStyle={styles.categoryPageContent}>
        {Array.from({length: 8}).map((_, i) => <MatchHistoryRowSkeleton key={i}/>)}
    </ScrollView>
);


// --- UI COMPONENTS ---
const StatCard = ({ title, value, icon: Icon, style }: { title: string, value: string | number, icon: any, style?: ViewStyle }) => (
    <StyledCard contentContainerStyle={styles.statCardContent} style={style}>
        <Icon color={Colors.dark.primary} size={32} />
        <Text style={styles.statTitle}>{title}</Text>
        <Text style={styles.statValue}>{value}</Text>
    </StyledCard>
);

const WinRateBar = ({ rate, alignment, totalGames }: { rate: number, alignment: Alignment, totalGames: number }) => {
    const isGood = alignment === Alignment.GOOD;
    const color = isGood ? Colors.dark.good : Colors.dark.evil;
    return (
        <View style={{ marginBottom: 15 }}>
            <View style={styles.winRateHeader}>
                <Text style={[styles.winRateLabel, { color }]}>{alignment} Win Rate</Text>
                <View style={{flexDirection: 'row', alignItems: 'baseline', gap: 6}}>
                    <Text style={styles.winRateTotalGames}>({totalGames} games)</Text>
                    <Text style={styles.winRateValue}>{rate}%</Text>
                </View>
            </View>
            <View style={styles.winRateTrack}>
                <View style={[styles.winRateFill, { width: `${rate}%`, backgroundColor: color }]} />
            </View>
        </View>
    );
};

const MatchHistoryRow = ({ match, onSelect }: { match: { id: number; role: string; playedAt: string; won: boolean }, onSelect: (id: number) => void; }) => (
    <TouchableOpacity onPress={() => onSelect(match.id)} style={[styles.matchRow, { backgroundColor: match.won ? 'rgba(56, 161, 105, 0.1)' : 'rgba(229, 62, 62, 0.1)' }]}>
        <View>
            <Text style={styles.matchRole}>{match.role}</Text>
            <Text style={styles.matchDate}>{new Date(match.playedAt).toLocaleDateString()}</Text>
        </View>
        <View style={[styles.matchResultBadge, { backgroundColor: match.won ? Colors.dark.success : Colors.dark.danger }]}>
            <Text style={styles.matchResultText}>{match.won ? "Victory" : "Defeat"}</Text>
        </View>
    </TouchableOpacity>
);

const HeadToHeadStatRow = ({ opponentStat: op }: { opponentStat: any }) => (
    <StyledCard contentContainerStyle={{ padding: 15 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={styles.h2hOpponent}>{op.opponentName}</Text>
            <Text style={styles.h2hGames}>{op.gamesPlayed} games</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ color: Colors.dark.good, fontWeight: 'bold' }}>Your Wins: {op.wins}</Text>
            <Text style={{ color: Colors.dark.evil, fontWeight: 'bold' }}>Opponent Wins: {op.gamesPlayed - op.wins}</Text>
        </View>
        <View style={styles.winRateTrack}>
            <View style={[styles.winRateFill, { width: `${op.winRate}%`, backgroundColor: Colors.dark.good }]} />
            <View style={[styles.winRateFill, { width: `${100 - op.winRate}%`, backgroundColor: Colors.dark.evil }]} />
        </View>
        <Text style={styles.h2hWinRate}>{op.winRate}% Win Rate</Text>
    </StyledCard>
);

const RankItem = ({ item, index, suffix, selfUsername }: { item: LeaderboardEntry; index: number; suffix: string; selfUsername: string | undefined; }) => {
    const isSelf = item.username === selfUsername;
    const rank = index + 1;

    const rankStyles = {
        1: { borderColor: '#FFD700', icon: Award, medalColor: '#FFD700' },
        2: { borderColor: '#C0C0C0', icon: Medal, medalColor: '#C0C0C0' },
        3: { borderColor: '#CD7F32', icon: Medal, medalColor: '#CD7F32' },
    }[rank];
    const MedalIcon = rankStyles?.icon;

    return (
        <View style={[styles.rankItem, isSelf ? styles.selfRankItem : (rankStyles && { borderColor: rankStyles.borderColor, backgroundColor: `${rankStyles.borderColor}20` })]}>
            <View style={styles.rankPlayerInfo}>
                <Text style={styles.rankNumber}>{rank}</Text>
                {MedalIcon && <MedalIcon size={24} color={rankStyles.medalColor} style={styles.rankPlayerIcon} />}
                <Text style={styles.rankPlayerName} numberOfLines={1}>{item.username}</Text>
            </View>
            <Text style={styles.rankValue}>{item.value}{suffix}</Text>
        </View>
    );
};


// --- TAB COMPONENTS ---

const MyStatsTab = () => {
    const { data: stats, loading, error, refetch } = useApiData<PlayerStats>('/stats');
    const [refreshing, setRefreshing] = useState(false);
    const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
    const tabBarHeight = useBottomTabBarHeight();

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch(true);
        setRefreshing(false);
    }, [refetch]);

    if (loading) return (
        <ScrollView contentContainerStyle={styles.tabContentContainer}>
            <StyledCard contentContainerStyle={styles.cardContent}>
                <View style={styles.gridContainer}><StatCardSkeleton style={{ flex: 1 }}/><StatCardSkeleton style={{ flex: 1 }}/><StatCardSkeleton style={{ flex: 1 }}/></View>
            </StyledCard>
            <StyledCard contentContainerStyle={styles.cardContent}>
                <Skeleton style={{ height: 20, width: '60%', alignSelf: 'center', marginBottom: 20 }} />
                <WinRateBarSkeleton /><WinRateBarSkeleton />
            </StyledCard>
            <StyledCard contentContainerStyle={styles.cardContent}>
                 <Skeleton style={{ height: 20, width: '60%', alignSelf: 'center', marginBottom: 20 }} />
                <MatchHistoryRowSkeleton /><MatchHistoryRowSkeleton /><MatchHistoryRowSkeleton />
            </StyledCard>
        </ScrollView>
    );

    if (error || !stats) return <View style={styles.centerContainer}><Text style={styles.errorText}>{error}</Text></View>;
    if (stats.totalGames === 0) return (
        <View style={styles.centerContainer}>
            <Trophy size={48} color={Colors.dark.icon} />
            <Text style={styles.emptyText}>No Pavalon games played yet.</Text>
            <Text style={styles.emptySubText}>The battlefield awaits!</Text>
        </View>
    );

    return (
        <>
            <ScrollView
                contentContainerStyle={[styles.tabContentContainer, { paddingBottom: tabBarHeight + 15 }]}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />}
            >
                <StyledCard contentContainerStyle={styles.cardContent}>
                    <View style={styles.gridContainer}>
                        <StatCard title="Total Wins" value={stats.totalWins} icon={Trophy} style={{ flex: 1 }}/>
                        <StatCard title="Total Games" value={stats.totalGames} icon={Swords} style={{ flex: 1 }}/>
                        <StatCard title="Win Rate" value={`${stats.winRate}%`} icon={TrendingUp} style={{ flex: 1 }}/>
                    </View>
                </StyledCard>
                <StyledCard contentContainerStyle={styles.cardContent}>
                    <Text style={styles.cardTitle}>Performance by Alignment</Text>
                    <WinRateBar rate={stats.goodWinRate} alignment={Alignment.GOOD} totalGames={stats.goodGames} />
                    <WinRateBar rate={stats.evilWinRate} alignment={Alignment.EVIL} totalGames={stats.evilGames} />
                </StyledCard>
                <StyledCard contentContainerStyle={styles.cardContent}>
                    <Text style={styles.cardTitle}>Recent Match History</Text>
                    {stats.recentMatches.map((match) => <MatchHistoryRow key={match.id} match={match} onSelect={setSelectedMatchId}/>)}
                </StyledCard>
            </ScrollView>
            {selectedMatchId && <MatchDetailsModal matchId={selectedMatchId} onClose={() => setSelectedMatchId(null)} />}
        </>
    );
};

const DragonsBreathStatsTab = () => {
    const { data: stats, loading, error, refetch } = useApiData<DragonsBreathStats>('/stats/dragons-breath');
     const [refreshing, setRefreshing] = useState(false);
     const tabBarHeight = useBottomTabBarHeight();

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch(true);
        setRefreshing(false);
    }, [refetch]);

    if (loading) return (
        <ScrollView contentContainerStyle={styles.tabContentContainer}>
            <StyledCard contentContainerStyle={styles.cardContent}><View style={styles.gridContainer}><StatCardSkeleton style={{ flex: 1 }}/><StatCardSkeleton style={{ flex: 1 }}/></View></StyledCard>
            <StyledCard contentContainerStyle={styles.cardContent}><Skeleton style={{ height: 20, width: '60%', alignSelf: 'center', marginBottom: 20 }} /><MatchHistoryRowSkeleton /><MatchHistoryRowSkeleton /></StyledCard>
        </ScrollView>
    );
    if (error || !stats) return <View style={styles.centerContainer}><Text style={styles.errorText}>{error}</Text></View>;
    if (stats.totalGames === 0) return (
        <View style={styles.centerContainer}>
            <Flame size={48} color={Colors.dark.icon} />
            <Text style={styles.emptyText}>No Dragon's Breath games played.</Text>
            <Text style={styles.emptySubText}>Challenge a friend in a 2-player lobby!</Text>
        </View>
    );

    return (
        <ScrollView
            contentContainerStyle={[styles.tabContentContainer, { paddingBottom: tabBarHeight + 15 }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />}
        >
            <StyledCard contentContainerStyle={styles.cardContent}>
                <Text style={styles.cardTitle}>Overall Performance</Text>
                <View style={styles.gridContainer}>
                    <StatCard title="Total Games" value={stats.totalGames} icon={Swords} style={{ flex: 1 }}/>
                    <StatCard title="Total Wins" value={stats.totalWins} icon={Trophy} style={{ flex: 1 }}/>
                </View>
            </StyledCard>
            <StyledCard contentContainerStyle={styles.cardContent}>
                <Text style={styles.cardTitle}>Head-to-Head</Text>
                {stats.opponentStats.map(op => <HeadToHeadStatRow key={op.opponentId} opponentStat={op} />)}
            </StyledCard>
             <StyledCard contentContainerStyle={styles.cardContent}>
                <Text style={styles.cardTitle}>Recent Matches</Text>
                {stats.matchHistory.map(match => (
                    <View key={match.id} style={[styles.matchRow, { backgroundColor: match.won ? 'rgba(56, 161, 105, 0.1)' : 'rgba(229, 62, 62, 0.1)' }]}>
                        <View>
                            <Text style={styles.matchRole}>vs {match.opponentName}</Text>
                            <Text style={styles.matchDate}>{new Date(match.playedAt).toLocaleString()}</Text>
                        </View>
                        <View style={[styles.matchResultBadge, { backgroundColor: match.won ? Colors.dark.success : Colors.dark.danger }]}>
                            <Text style={styles.matchResultText}>{match.won ? "Victory" : "Defeat"}</Text>
                        </View>
                    </View>
                ))}
            </StyledCard>
        </ScrollView>
    );
};

const LeaderboardCategoryPage = ({ selfUsername, leaderboardData, onRefresh, refreshing, suffix }: { selfUsername: string | undefined, leaderboardData: any[], onRefresh: () => void, refreshing: boolean, suffix: string }) => {
    const data = leaderboardData || [];
    const yourRankIndex = data.findIndex(p => p.username === selfUsername);
    const yourEntry = yourRankIndex > -1 ? data[yourRankIndex] : null;
    const tabBarHeight = useBottomTabBarHeight();

    return (
        <FlatList
            data={data}
            keyExtractor={(item) => item.username}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.categoryPageContent, { paddingBottom: tabBarHeight + 15 }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.primary} />}
            ListHeaderComponent={
                <>
                    {data.length === 0 && (
                        <View style={styles.emptyContainer}>
                            <Trophy size={60} color={Colors.dark.icon} /><Text style={styles.emptyText}>The Hall is quiet...</Text>
                        </View>
                    )}
                </>
            }
            renderItem={({ item, index }) => <RankItem item={item} index={index} suffix={suffix} selfUsername={selfUsername} />}
            ListFooterComponent={yourRankIndex >= 10 && yourEntry ? (
                <><View style={styles.separator} /><RankItem item={yourEntry} index={yourRankIndex} suffix={suffix} selfUsername={selfUsername} /></>
            ) : null}
        />
    );
};

const PAVALON_CATEGORIES = {
  totalWins: { name: 'Total Wins', icon: Trophy, suffix: '' },
  winRate: { name: 'Win Rate', icon: BarChart3, suffix: '%' },
  winStreaks: { name: 'Win Streaks', icon: TrendingUp, suffix: '' },
  topAssassins: { name: 'Top Assassins', icon: Skull, suffix: '' },
  bestGood: { name: 'Good Wins', icon: ShieldCheck, suffix: '' },
  bestEvil: { name: 'Evil Wins', icon: Skull, suffix: '' },
};
const pavalonCategoryKeys = ['totalWins', 'winRate', 'winStreaks', 'topAssassins', 'bestGood', 'bestEvil'] as (keyof typeof PAVALON_CATEGORIES)[];


const LeaderboardTab = () => {
    const { user } = useAuth();
    const { width: screenWidth } = useWindowDimensions();
    const { data, loading, error, refetch } = useApiData<LeaderboardData>('/leaderboard');
    const [refreshing, setRefreshing] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList<any>>(null);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch(true);
        setRefreshing(false);
    }, [refetch]);

    const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
        if (viewableItems.length > 0 && viewableItems[0].index !== null) setActiveIndex(viewableItems[0].index);
    }, []);

    if (loading) return <LeaderboardPageSkeleton />;
    if (error || !data) return <View style={styles.centerContainer}><Text style={styles.errorText}>{error}</Text></View>;

    return (
        <View style={{flex: 1}}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subTabsContainer}>
                {pavalonCategoryKeys.map((key, index) => (
                    <TouchableOpacity key={key} onPress={() => flatListRef.current?.scrollToIndex({ index })} style={styles.tab}>
                        <Text style={[styles.tabText, activeIndex === index && styles.activeTabText]}>{PAVALON_CATEGORIES[key].name}</Text>
                        {activeIndex === index && <View style={styles.activeTabIndicator} />}
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <FlatList
                ref={flatListRef}
                data={pavalonCategoryKeys}
                horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(item) => item}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ itemVisiblePercentThreshold: 51 }}
                renderItem={({ item }) => (
                    <View style={{ width: screenWidth }}>
                        <LeaderboardCategoryPage selfUsername={user?.username} leaderboardData={data[item]} onRefresh={onRefresh} refreshing={refreshing} suffix={PAVALON_CATEGORIES[item].suffix} />
                    </View>
                )}
            />
        </View>
    );
}

const DB_CATEGORIES = {
    mostWins: { name: "Most Wins", icon: Trophy, suffix: '' },
    mostDefuses: { name: "Master of Defusal", icon: Shield, suffix: '' },
    mostSees: { name: "The Oracle", icon: Eye, suffix: '' },
    mostAttacks: { name: "Chief Aggressor", icon: Swords, suffix: '' },
    mostFillers: { name: "Dragon Hoarder", icon: Heart, suffix: '' },
};
const dbCategoryKeys = ['mostWins', 'mostDefuses', 'mostSees', 'mostAttacks', 'mostFillers'] as (keyof typeof DB_CATEGORIES)[];

const DragonsBreathRanksTab = () => {
    const { user } = useAuth();
    const { width: screenWidth } = useWindowDimensions();
    const { data, loading, error, refetch } = useApiData<DragonsBreathLeaderboardData>('/leaderboard/dragons-breath');
    const [refreshing, setRefreshing] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList<any>>(null);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch(true);
        setRefreshing(false);
    }, [refetch]);
    
    const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
        if (viewableItems.length > 0 && viewableItems[0].index !== null) setActiveIndex(viewableItems[0].index);
    }, []);

    if (loading) return <LeaderboardPageSkeleton />;
    if (error || !data) return <View style={styles.centerContainer}><Text style={styles.errorText}>{error}</Text></View>;

    return (
        <View style={{flex: 1}}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subTabsContainer}>
                {dbCategoryKeys.map((key, index) => (
                    <TouchableOpacity key={key} onPress={() => flatListRef.current?.scrollToIndex({ index })} style={styles.tab}>
                        <Text style={[styles.tabText, activeIndex === index && styles.activeTabText]}>{DB_CATEGORIES[key].name}</Text>
                        {activeIndex === index && <View style={styles.activeTabIndicator} />}
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <FlatList
                ref={flatListRef}
                data={dbCategoryKeys}
                horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(item) => item}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ itemVisiblePercentThreshold: 51 }}
                renderItem={({ item }) => (
                    <View style={{ width: screenWidth }}>
                        <LeaderboardCategoryPage selfUsername={user?.username} leaderboardData={data[item]} onRefresh={onRefresh} refreshing={refreshing} suffix={DB_CATEGORIES[item].suffix} />
                    </View>
                )}
            />
        </View>
    );
}

// --- MAIN SCREEN ---
const TABS_CONFIG = [
    { value: "my-stats", label: "Pavalon Stats", icon: User, component: MyStatsTab },
    { value: "dragons-breath", label: "Dragon's Breath", icon: Flame, component: DragonsBreathStatsTab },
    { value: "leaderboard", label: "Pavalon Ranks", icon: Trophy, component: LeaderboardTab },
    { value: "db-ranks", label: "Dragon Ranks", icon: Award, component: DragonsBreathRanksTab },
];

const LeaderboardScreen = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState(TABS_CONFIG[0].value);
    const backgroundSource = getBackgroundImage(user?.selectedBackground);

    const ActiveComponent = TABS_CONFIG.find(tab => tab.value === activeTab)!.component;

    return (
        <ImageBackground source={backgroundSource} style={styles.background} blurRadius={3}>
            <View style={styles.overlay} />
            <SafeAreaView style={styles.container}>
                <View style={styles.mainTabsContainer}>
                    {TABS_CONFIG.map((tab, index) => (
                        <TouchableOpacity key={tab.value} onPress={() => setActiveTab(tab.value)} style={styles.mainTab}>
                            <tab.icon color={activeTab === tab.value ? Colors.dark.primary : Colors.dark.icon} size={20}/>
                            <Text style={[styles.mainTabText, activeTab === tab.value && styles.activeMainTabText]}>{tab.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <View style={{ flex: 1 }}>
                    <ActiveComponent />
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    background: { flex: 1 },
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(21, 23, 24, 0.8)' },
    container: { flex: 1 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    errorText: { color: Colors.dark.danger, fontSize: 16, textAlign: 'center', fontFamily: 'IM-Fell' },
    mainTabsContainer: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: Colors.dark.cardMuted, borderBottomWidth: 1, borderBottomColor: Colors.dark.border },
    mainTab: { alignItems: 'center', paddingVertical: 12, flex: 1, gap: 4 },
    mainTabText: { color: Colors.dark.icon, fontSize: 12, fontWeight: '600', fontFamily: 'IM-Fell' },
    activeMainTabText: { color: Colors.dark.primary },

    tabContentContainer: { paddingHorizontal: 15, paddingTop: 15, gap: 15 },
    cardContent: { padding: 15, gap: 15 },
    cardTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.dark.text, fontFamily: 'IM-Fell', textAlign: 'center' },
    gridContainer: { flexDirection: 'row', gap: 10 },
    statCardContent: { alignItems: 'center', gap: 8, padding: 10 },
    statTitle: { color: Colors.dark.icon, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
    statValue: { color: Colors.dark.text, fontSize: 28, fontWeight: 'bold', fontFamily: 'IM-Fell' },

    winRateHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
    winRateLabel: { fontSize: 16, fontWeight: 'bold', fontFamily: 'IM-Fell' },
    winRateValue: { fontSize: 18, color: Colors.dark.text, fontWeight: 'bold' },
    winRateTotalGames: { fontSize: 12, color: Colors.dark.icon },
    winRateTrack: { height: 10, backgroundColor: Colors.dark.cardMuted, borderRadius: 5, overflow: 'hidden', flexDirection: 'row' },
    winRateFill: { height: '100%', borderRadius: 5 },

    matchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: 10, marginBottom: 8 },
    matchRole: { color: Colors.dark.text, fontSize: 16, fontWeight: 'bold' },
    matchDate: { color: Colors.dark.icon, fontSize: 12, marginTop: 2 },
    matchResultBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
    matchResultText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

    h2hOpponent: { color: Colors.dark.text, fontSize: 18, fontWeight: 'bold' },
    h2hGames: { color: Colors.dark.icon, fontSize: 14 },
    h2hWinRate: { color: Colors.dark.primary, textAlign: 'center', marginTop: 8, fontWeight: 'bold' },

    subTabsContainer: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.dark.border, paddingHorizontal: 5 },
    tab: { alignItems: 'center', padding: 10 },
    tabText: { color: Colors.dark.icon, fontSize: 12, fontWeight: '600', fontFamily: 'IM-Fell', textAlign: 'center' },
    activeTabText: { color: Colors.dark.primary },
    activeTabIndicator: { height: 3, width: '60%', backgroundColor: Colors.dark.primary, marginTop: 5, borderRadius: 2 },
    
    categoryPageContent: { padding: 15 },
    
    rankItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.dark.card, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 15, marginBottom: 8, borderWidth: 2, borderColor: 'transparent' },
    selfRankItem: { borderColor: Colors.dark.primary, backgroundColor: Colors.dark.primaryMuted },
    rankNumber: { color: Colors.dark.icon, fontSize: 16, fontFamily: 'IM-Fell', fontWeight: 'bold', width: 30 },
    rankPlayerInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    rankPlayerIcon: { marginRight: 10 },
    rankPlayerName: { color: Colors.dark.text, fontSize: 16, fontFamily: 'IM-Fell', flex: 1 },
    rankValue: { color: Colors.dark.text, fontSize: 16, fontFamily: 'IM-Fell', fontWeight: 'bold' },
    
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
    emptyText: { color: Colors.dark.text, fontSize: 22, fontFamily: 'IM-Fell', marginTop: 15 },
    emptySubText: { color: Colors.dark.icon, fontSize: 16, fontFamily: 'IM-Fell', marginTop: 5 },
    separator: { height: 1, backgroundColor: Colors.dark.border, marginVertical: 15, borderStyle: 'dashed' },

    skeleton: { backgroundColor: Colors.dark.card, borderRadius: 8 },
});

export default LeaderboardScreen;