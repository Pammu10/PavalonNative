import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation, Platform, UIManager } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import Colors from '@/constants/Colors';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CollapsibleCardProps {
    title: string;
    isApproved: boolean;
    children: React.ReactNode;
    isExpandedInitially?: boolean;
}

const CollapsibleCard = ({ title, isApproved, children, isExpandedInitially = false }: CollapsibleCardProps) => {
    const [isExpanded, setIsExpanded] = useState(isExpandedInitially);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    };

    const cardStyle = isApproved ? styles.approvedCard : styles.rejectedCard;
    const textAndIconColor = isApproved ? Colors.dark.good : Colors.dark.danger;
    
    return (
        <View style={[styles.container, cardStyle]}>
            <TouchableOpacity style={styles.header} onPress={toggleExpand} activeOpacity={0.8}>
                <Text style={[styles.title, { color: textAndIconColor }]}>{title}</Text>
                <ChevronDown 
                    color={textAndIconColor} 
                    size={24} 
                    style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }]}}
                />
            </TouchableOpacity>
            {isExpanded && (
                <View style={styles.content}>
                    {children}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 12,
        marginBottom: 10,
        overflow: 'hidden',
    },
    approvedCard: {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: Colors.dark.good,
        borderWidth: 1,
    },
    rejectedCard: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderColor: Colors.dark.danger,
        borderWidth: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    content: {
        padding: 15,
        paddingTop: 0,
    },
});


export default CollapsibleCard;
