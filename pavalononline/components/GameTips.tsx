

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import Colors from '@/constants/Colors';
import { Lightbulb } from 'lucide-react-native';

const tips = [
    "Merlin knows who is Evil, but Mordred is hidden from Merlin's sight.",
    "Percival sees both Merlin and Morgana, but doesn't know which is which. Help Percival!",
    "As Morgana, your goal is to confuse Percival and make him trust you as if you were Merlin.",
    "The Assassin's job is to identify and eliminate Merlin if Good manages to win 3 quests.",
    "In games with 7 or more players, the 4th quest requires 2 Fail votes to fail.",
    "Oberon is Evil but is unknown to other Evil players and does not know them either.",
    "Evil players can vote Success on quests to build trust, but Good players can NEVER vote Fail.",
    "Pay close attention to team proposal and voting patterns. They reveal a lot about players' alignments!",
];

const CARD_WIDTH = 280;
const CARD_MARGIN = 10;
const SNAP_INTERVAL = CARD_WIDTH + CARD_MARGIN;


const TipCard = ({ text }: { text: string }) => (
    <View style={styles.tipCard}>
        <Lightbulb color={Colors.dark.primary} size={20} style={styles.tipIcon} />
        <Text style={styles.tipText}>{text}</Text>
    </View>
);

const GameTips = () => {
    return (
        <View style={styles.container}>
             <Text style={styles.header}>Game Tips</Text>
            <FlatList
                horizontal
                data={tips}
                renderItem={({ item }) => <TipCard text={item} />}
                keyExtractor={(item, index) => `tip-${index}`}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
                snapToInterval={SNAP_INTERVAL}
                decelerationRate="fast"
                bounces={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 10,
    },
    header: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.dark.text,
        marginBottom: 10,
        paddingHorizontal: 10,
        fontFamily: 'IM-Fell',
    },
    scrollContainer: {
        paddingHorizontal: 10,
    },
    tipCard: {
        backgroundColor: Colors.dark.card,
        borderRadius: 12,
        padding: 15,
        width: CARD_WIDTH,
        marginRight: CARD_MARGIN,
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1,
        borderColor: Colors.dark.border,
    },
    tipIcon: {
        marginRight: 10,
        marginTop: 2,
    },
    tipText: {
        color: Colors.dark.icon,
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
        fontFamily: 'IM-Fell',
    },
});

export default GameTips;