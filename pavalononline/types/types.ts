// Copied from server/types.ts for client-side usage

export enum Role {
    MERLIN = 'Merlin',
    PERCIVAL = 'Percival',
    LOYAL_SERVANT = 'Loyal Servant of Arthur',
    MORGANA = 'Morgana',
    ASSASSIN = 'Assassin',
    MORDRED = 'Mordred',
    OBERON = 'Oberon',
    MINION = 'Minion of Mordred',
}

export enum Alignment {
    GOOD = 'Good',
    EVIL = 'Evil',
}

export interface Player {
    id: string; // socket.id
    userId: number;
    name: string;
    role: Role | null;
    alignment: Alignment | null;
    isHost: boolean;
    hasVoted: boolean;
    status: 'CONNECTED' | 'DISCONNECTED';
    selectedTitle?: string | null;
    selectedBorder?: string | null;
    selectedIcon?: string | null;
    selectedBackground?: string | null;
}

export enum GamePhase {
    HOME = 'HOME',
    LOBBY = 'LOBBY',
    ROLE_REVEAL = 'ROLE_REVEAL',
    TEAM_SELECTION = 'TEAM_SELECTION',
    TEAM_VOTE = 'TEAM_VOTE',
    QUEST_VOTE = 'QUEST_VOTE',
    QUEST_RESULT = 'QUEST_RESULT',
    ASSASSINATION = 'ASSASSINATION',
    END_GAME = 'END_GAME',
    DRAGONS_BREATH = 'DRAGONS_BREATH',
}

export interface Quest {
    questNumber: number;
    teamSize: number;
    status: 'PENDING' | 'ACTIVE' | 'PASSED' | 'FAILED';
    team: Player[];
    votes: { playerId: string; vote: 'APPROVE' | 'REJECT' }[];
    results: { playerId: string; vote: 'SUCCESS' | 'FAIL' }[];
    failsRequired: number;
    questLeader: Player | null;
    pastVotes: {
        leader: Player | null;
        team: Player[];
        votes: { playerId: string; vote: 'APPROVE' | 'REJECT' }[];
    }[];
    approvedVote: {
        team: Player[];
        votes: { playerId: string; vote: 'APPROVE' | 'REJECT' }[];
    } | null;
}

export interface Message {
    senderId: string;
    senderUserId: number;
    senderName: string;
    text: string;
}

export interface LogEntry {
    id: string;
    timestamp: number;
    text: string;
    type: 'leader' | 'team' | 'vote' | 'quest' | 'system' | 'assassination' | 'dragonsBreath';
}

export interface GameState {
    roomCode: string | null;
    players: Player[];
    phase: GamePhase;
    currentQuest: number;
    questHistory: Quest[];
    leader: Player | null;
    voteTrack: number;
    winner: Alignment | null;
    endGameReason: string;
    chat: Message[];
    gameLog: LogEntry[];
    readyPlayers: string[];
    endGameReadyPlayers: string[];
    reconnectingPlayer: { userId: number; name: string; endsAt: number } | null;
    restartVote: {
        initiatorId: string;
        initiatorName: string;
        votes: { [playerId: string]: 'yes' | 'no' };
        endsAt: number;
    } | null;
    lastRestartInitiatedAt: number | null;
    pendingTeam: string[] | null;
    assassinationTargetId: string | null;
    dragonsBreathState: DragonsBreathState | null;
    selectedRoles: Role[];
}

export interface User {
    id: number;
    username: string;
    is_admin?: boolean;
    selectedTitle?: string | null;
    selectedBorder?: string | null;
    selectedIcon?: string | null;
    selectedBackground?: string | null;
}

export interface LeaderboardEntry {
    username: string;
    value: number | string;
}

export interface LeaderboardData {
    totalWins: LeaderboardEntry[];
    winRate: LeaderboardEntry[];
    topAssassins: LeaderboardEntry[];
    winStreaks: LeaderboardEntry[];
    bestGood: LeaderboardEntry[];
    bestEvil: LeaderboardEntry[];
}

// --- Dragon's Breath Types ---
export enum DragonCardType {
    ATTACK = 'Attack',
    SKIP = 'Skip',
    SEE_THE_FUTURE = 'See the Future',
    SHUFFLE = 'Shuffle',
    DEFUSE = 'Defuse',
    DRAGON_BREATH = "Dragon Breath",
    EMBERDRAKE_HATCHLING = 'Emberdrake Hatchling',
    GLIMMERING_WHELP = 'Glimmering Whelp',
    SUNSTONE_DRAKE = 'Sunstone Drake',
}

export interface DragonCard {
    id: string;
    type: DragonCardType;
}

export interface DragonsBreathState {
    deck: DragonCard[];
    hands: { [playerId:string]: DragonCard[] };
    discardPile: DragonCard[];
    currentPlayerId: string;
    turnsToTake: number;
    isViewingFuture: string | null;
    futureCards: DragonCard[];
    isPlacingDragon: string | null;
    winner: string | null;
    loser: string | null;
}

// Achievement types for socket payload
export interface AchievementReward {
    type: 'TITLE' | 'BORDER' | 'ICON' | 'BACKGROUND';
    value: string;
    name: string;
}

export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    rewards: AchievementReward[];
    unlocked: boolean;
    unlocked_at?: string;
    hidden?: boolean;
}


// --- Stats & Leaderboard Types ---
export interface Match {
  id: number;
  winner: Alignment;
  role: Role;
  won: boolean;
  playedAt: string;
}

export interface MatchPlayerPerformance {
    username: string;
    role: Role;
    alignment: Alignment;
    won: boolean;
}

export interface UserAchievement {
    achievement_id: string;
    unlocked_at: string;
}

export interface PlayerStats {
    totalGames: number;
    totalWins: number;
    goodGames: number;
    goodWins: number;
    evilGames: number;
    evilWins: number;
    winRate: number;
    goodWinRate: number;
    evilWinRate: number;
    recentMatches: Match[];
    achievements: UserAchievement[];
}

export interface DragonsBreathOpponentStats {
    opponentId: number;
    opponentName: string;
    gamesPlayed: number;
    wins: number;
    winRate: number;
}

export interface DragonsBreathMatch {
    id: number;
    opponentName: string;
    won: boolean;
    playedAt: string;
}

export interface DragonsBreathStats {
    totalGames: number;
    totalWins: number;
    opponentStats: DragonsBreathOpponentStats[];
    matchHistory: DragonsBreathMatch[];
}

export interface DragonsBreathLeaderboardData {
    mostWins: LeaderboardEntry[];
    mostDefuses: LeaderboardEntry[];
    mostSees: LeaderboardEntry[];
    mostAttacks: LeaderboardEntry[];
    mostFillers: LeaderboardEntry[];
}

// --- Social Types ---
export interface Friend {
    id: number;
    username: string;
    selectedTitle: string | null;
    selectedBorder: string | null;
    selectedIcon: string | null;
    selectedBackground?: string | null;
    isOnline: boolean;
    isInGame: boolean;
    gamePhase?: GamePhase | null;
}

export interface FriendRequest {
    id: number; // user id of the requester/recipient
    username: string;
}

export interface GameInvite {
    from: User;
    roomCode: string;
}