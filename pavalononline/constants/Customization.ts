import { Shield, Sword, Crown, Skull, Ghost, Cherry, Star, Feather, Eye, Castle, ShieldCheck, HeartCrack, Trophy, Swords, LucideIcon, Gem, Scroll, Zap, Axe, BookHeart, KeyRound, Sun, MoonStar, Spade } from 'lucide-react-native';
import { ImageSourcePropType } from 'react-native';

export interface BorderOption {
    name: string;
    value: string;
    color: string;
}

export interface IconOption {
    name: string;
    value: string;
    component: LucideIcon;
}

export interface ThemeOption {
    name: string;
    value: string;
    thumbnail: ImageSourcePropType;
}

export const BORDER_COLORS: BorderOption[] = [
    { name: 'Slate', value: 'default', color: '#4A5568' },
    { name: 'Crimson', value: 'crimson', color: '#E53E3E' },
    { name: 'Azure', value: 'azure', color: '#3B82F6' },
    { name: 'Amethyst', value: 'amethyst', color: '#9F7AEA' },
    { name: 'Golden', value: 'golden', color: '#D69E2E' },
    { name: 'Sakura', value: 'sakura', color: '#FED7E2' },
];

export const ICONS: IconOption[] = [
    { name: 'Gem', value: 'gem', component: Gem },
    { name: 'Shield', value: 'shield', component: Shield },
    { name: 'Swords', value: 'swords', component: Swords },
    { name: 'Sword', value: 'sword', component: Sword },
    { name: 'Trophy', value: 'trophy', component: Trophy },
    { name: 'Crown', value: 'crown', component: Crown },
    { name: 'Castle', value: 'castle', component: Castle },
    { name: 'Star', value: 'star', component: Star },
    { name: 'Eye', value: 'eye', component: Eye },
    { name: 'Feather', value: 'feather', component: Feather },
    { name: 'ShieldCheck', value: 'shieldcheck', component: ShieldCheck },
    { name: 'HeartCrack', value: 'heartcrack', component: HeartCrack },
    { name: 'Skull', value: 'skull', component: Skull },
    { name: 'Ghost', value: 'ghost', component: Ghost },
    { name: 'Cherry', value: 'cherry', component: Cherry },
    { name: 'Scroll', value: 'scroll', component: Scroll },
    { name: 'Zap', value: 'zap', component: Zap },
    { name: 'Axe', value: 'axe', component: Axe },
    { name: 'Book Heart', value: 'bookheart', component: BookHeart },
    { name: 'Key', value: 'keyround', component: KeyRound },
    { name: 'Sun', value: 'sun', component: Sun },
    { name: 'Moon Star', value: 'moonstar', component: MoonStar },
    { name: 'Spade', value: 'spade', component: Spade },
];

export const THEMES: ThemeOption[] = [
    { name: 'The Throne', value: 'default', thumbnail: require('@/assets/images/backgrounds/king.jpg') },
    { name: 'Good Knight', value: 'goodguy', thumbnail: require('@/assets/images/backgrounds/goodguy.png') },
    { name: 'Evil Knight', value: 'badguy', thumbnail: require('@/assets/images/backgrounds/badguy.png') },
    { name: 'Day Forest', value: 'forestday', thumbnail: require('@/assets/images/backgrounds/forestday.png') },
    { name: 'Night Forest', value: 'forestnight', thumbnail: require('@/assets/images/backgrounds/forestnight.png') },
    { name: 'Cherry Blossom', value: 'cherry', thumbnail: require('@/assets/images/backgrounds/cherry.png') },
    { name: 'Scrying Pool', value: 'pool', thumbnail: require('@/assets/images/backgrounds/pool.png') },
    { name: 'Siege Perilous', value: 'chair', thumbnail: require('@/assets/images/backgrounds/chair.png') },
    { name: 'Tournament', value: 'tournament', thumbnail: require('@/assets/images/backgrounds/tournament.png') },
    { name: 'Frozen Chamber', value: 'ice', thumbnail: require('@/assets/images/backgrounds/ice.png') },
    { name: 'Crimson Scar', value: 'fire', thumbnail: require('@/assets/images/backgrounds/fire.png') },
    { name: 'Umbral Sanctum', value: 'dark', thumbnail: require('@/assets/images/backgrounds/dark.png') },
    { name: 'Celestial Zenith', value: 'light', thumbnail: require('@/assets/images/backgrounds/light.png') },
    { name: 'Emberwing', value: 'reddrag', thumbnail: require('@/assets/images/backgrounds/reddrag.png') },
    { name: 'Azure Dragon', value: 'bluedrag', thumbnail: require('@/assets/images/backgrounds/bluedrag.png') },
    { name: 'Amethyst Wyrm', value: 'purpledrag', thumbnail: require('@/assets/images/backgrounds/purpledrag.png') },
];


export const getIconComponent = (iconValue?: string | null): LucideIcon => {
    // This search needs to be case-insensitive to match achievement icons like 'Skull' to values like 'skull'
    const icon = ICONS.find(i => i.value.toLowerCase() === iconValue?.toLowerCase());
    return icon ? icon.component : Gem; // Default to Gem
};

export const getBorderColor = (borderColorValue?: string | null): string => {
    const border = BORDER_COLORS.find(b => b.value === borderColorValue);
    return border ? border.color : BORDER_COLORS[0].color;
};
