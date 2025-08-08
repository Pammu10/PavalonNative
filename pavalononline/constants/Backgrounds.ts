import { ImageSourcePropType } from 'react-native';

const BACKGROUND_IMAGES: Record<string, ImageSourcePropType> = {
    'default': require('@/assets/images/backgrounds/king.jpg'),
    'goodguy': require('@/assets/images/backgrounds/goodguy.png'),
    'badguy': require('@/assets/images/backgrounds/badguy.png'),
    'forestday': require('@/assets/images/backgrounds/forestday.png'),
    'forestnight': require('@/assets/images/backgrounds/forestnight.png'),
    'cherry': require('@/assets/images/backgrounds/cherry.png'),
    'pool': require('@/assets/images/backgrounds/pool.png'),
    'chair': require('@/assets/images/backgrounds/chair.png'),
    'tournament': require('@/assets/images/backgrounds/tournament.png'),
    'ice': require('@/assets/images/backgrounds/ice.png'),
    'fire': require('@/assets/images/backgrounds/fire.png'),
    'dark': require('@/assets/images/backgrounds/dark.png'),
    'light': require('@/assets/images/backgrounds/light.png'),
    'reddrag': require('@/assets/images/backgrounds/reddrag.png'),
    'bluedrag': require('@/assets/images/backgrounds/bluedrag.png'),
    'purpledrag': require('@/assets/images/backgrounds/purpledrag.png'),
};

export const getBackgroundImage = (backgroundValue?: string | null): ImageSourcePropType => {
    const key = backgroundValue || 'default';
    return BACKGROUND_IMAGES[key] || BACKGROUND_IMAGES['default'];
};
