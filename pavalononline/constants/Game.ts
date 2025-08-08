import { Role, Alignment } from '@/types/types';

export const ROLES: Record<Role, { alignment: Alignment, description: string, vision: string, strategy: string }> = {
    [Role.MERLIN]: {
        alignment: Alignment.GOOD,
        description: "The great wizard who sees all evil players except Mordred. Must guide good while staying hidden.",
        vision: "You see Morgana, the Assassin, Oberon, and Minions as Evil. You do NOT see Mordred.",
        strategy: "Give subtle hints about evil players without revealing yourself. Beware of Mordred!"
    },
    [Role.PERCIVAL]: {
        alignment: Alignment.GOOD,
        description: "Sees both Merlin and Morgana but cannot distinguish between them.",
        vision: "You see Merlin and Morgana, but you don't know which is which.",
        strategy: "Watch for subtle differences in behavior to identify the real Merlin."
    },
    [Role.LOYAL_SERVANT]: {
        alignment: Alignment.GOOD,
        description: "Loyal servants of Arthur must help complete quests successfully and identify evil players.",
        vision: "You know nothing.",
        strategy: "Pay attention to voting patterns and quest failures to identify evil players."
    },
    [Role.MORGANA]: {
        alignment: Alignment.EVIL,
        description: "The false wizard who appears as Merlin to Percival. Must fail quests and confuse good.",
        vision: "You see your fellow Minions of Mordred, but not Oberon.",
        strategy: "Act like Merlin to confuse Percival while secretly coordinating with evil."
    },
    [Role.ASSASSIN]: {
        alignment: Alignment.EVIL,
        description: "You are the evil killer. If the forces of Good succeed on three quests, you have one chance to assassinate Merlin to win.",
        vision: "You see your fellow Minions of Mordred, but not Oberon.",
        strategy: "Your main job is to identify Merlin. Pay attention to who seem to have too much information."
    },
    [Role.MORDRED]: {
        alignment: Alignment.EVIL,
        description: "The hidden evil knight unknown to Merlin. Can operate in complete secrecy.",
        vision: "You see your fellow Minions of Mordred, but not Oberon.",
        strategy: "Use your invisibility to Merlin to your advantage. Lead from the shadows."
    },
    [Role.OBERON]: {
        alignment: Alignment.EVIL,
        description: "The lone wolf of evil, unknown to other evil players and vice versa.",
        vision: "You know nothing. You appear as Good to Merlin.",
        strategy: "Work alone and try to deduce who the other evil players are."
    },
    [Role.MINION]: {
        alignment: Alignment.EVIL,
        description: "Standard evil minion. Works with other evil players to fail quests.",
        vision: "You see your fellow Minions of Mordred, but not Oberon.",
        strategy: "Coordinate with other evil players and blend in with good players."
    }
};

export const EVIL_PLAYER_COUNT: Record<number, number> = {
    5: 2,
    6: 2,
    7: 3,
    8: 3,
    9: 3,
    10: 4,
};

export const ROLE_CONFIGURATIONS: Record<number, Role[]> = {
    5: [Role.MERLIN, Role.PERCIVAL, Role.LOYAL_SERVANT, Role.MORGANA, Role.ASSASSIN],
    6: [Role.MERLIN, Role.PERCIVAL, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.MORGANA, Role.ASSASSIN],
    7: [Role.MERLIN, Role.PERCIVAL, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.MORGANA, Role.ASSASSIN, Role.MINION],
    8: [Role.MERLIN, Role.PERCIVAL, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.MORGANA, Role.ASSASSIN, Role.MINION],
    9: [Role.MERLIN, Role.PERCIVAL, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.MORDRED, Role.MORGANA, Role.ASSASSIN],
    10: [Role.MERLIN, Role.PERCIVAL, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.LOYAL_SERVANT, Role.MORDRED, Role.MORGANA, Role.ASSASSIN, Role.MINION],
};

export const DEFAULT_ICONS = ['gem', 'scroll', 'ghost', 'zap', 'axe', 'bookheart', 'keyround', 'sun', 'moonstar', 'spade'];