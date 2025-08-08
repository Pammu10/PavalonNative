
import { DragonCardType } from '@/types/types';
import Colors from './Colors';

export const cardInfoMap: Record<DragonCardType, { image: any, borderColor: string, name: string, description: string }> = {
    [DragonCardType.DRAGON_BREATH]: { image: require('@/assets/images/cards/dragon_breath.png'), borderColor: Colors.dark.danger, name: "Dragon's Breath", description: "If you draw this and cannot defuse it, you lose." },
    [DragonCardType.DEFUSE]: { image: require('@/assets/images/cards/defuse.png'), borderColor: Colors.dark.success, name: "Defuse", description: "Play this to survive the Dragon's Breath. You can then re-insert the Dragon's Breath card anywhere in the deck." },
    [DragonCardType.ATTACK]: { image: require('@/assets/images/cards/attack.png'), borderColor: '#F59E0B', name: "Attack", description: "End your turn without drawing. Your opponent must take two turns in a row." },
    [DragonCardType.SKIP]: { image: require('@/assets/images/cards/skip.png'), borderColor: Colors.dark.good, name: "Skip", description: "End your turn without drawing a card." },
    [DragonCardType.SEE_THE_FUTURE]: { image: require('@/assets/images/cards/see_the_future.png'), borderColor: '#8B5CF6', name: "See the Future", description: "Privately view the top 3 cards of the draw pile." },
    [DragonCardType.SHUFFLE]: { image: require('@/assets/images/cards/shuffle.png'), borderColor: '#FBBF24', name: "Shuffle", description: "Shuffle the draw pile thoroughly." },
    [DragonCardType.EMBERDRAKE_HATCHLING]: { image: require('@/assets/images/cards/cat_1.png'), borderColor: Colors.dark.icon, name: "Emberdrake Hatchling", description: "A cute but ultimately useless creature. Does nothing on its own." },
    [DragonCardType.GLIMMERING_WHELP]: { image: require('@/assets/images/cards/cat_2.png'), borderColor: Colors.dark.icon, name: "Glimmering Whelp", description: "A cute but ultimately useless creature. Does nothing on its own." },
    [DragonCardType.SUNSTONE_DRAKE]: { image: require('@/assets/images/cards/cat_3.png'), borderColor: Colors.dark.icon, name: "Sunstone Drake", description: "A cute but ultimately useless creature. Does nothing on its own." },
};
