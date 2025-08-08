
import React, { useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  runOnJS,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  useAnimatedReaction,
} from 'react-native-reanimated';
import { LucideIcon, Gavel } from 'lucide-react-native';
import Colors from '@/constants/Colors';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SwipeToVoteProps {
  onVote: (vote: 'APPROVE' | 'REJECT' | 'SUCCESS' | 'FAIL') => void;
  approveConfig: { text: string; icon: LucideIcon; type: 'APPROVE' | 'SUCCESS' };
  rejectConfig: { text: string; icon: LucideIcon; type: 'REJECT' | 'FAIL' };
  canReject?: boolean;
}

const KNOB_WIDTH = 70;
const TRACK_PADDING = 8;
const EFFECTIVE_TRACK_WIDTH = SCREEN_WIDTH * 0.85;
const SWIPE_RANGE = (EFFECTIVE_TRACK_WIDTH - KNOB_WIDTH) / 2 - TRACK_PADDING;
const VOTE_THRESHOLD = SWIPE_RANGE * 0.7;
const BREATHE_DISTANCE = 15;

const SPRING_CONFIG = {
  damping: 15,
  stiffness: 120,
  mass: 1,
};

const SwipeToVote = ({ onVote, approveConfig, rejectConfig, canReject = true }: SwipeToVoteProps) => {
  const translateX = useSharedValue(0);
  const context = useSharedValue({ x: 0 });
  const isVoting = useSharedValue(false);
  const isDragging = useSharedValue(false);
  const previousSide = useSharedValue(0);

  // --- Haptics ---
  const triggerVoteHaptic = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  const triggerDragStartHaptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  const triggerThresholdHaptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  const triggerSideChangeHaptic = () => Haptics.selectionAsync();

  // This reaction handles the haptic feedback when the user drags past the voting threshold.
  useAnimatedReaction(
    () => isDragging.value && Math.abs(translateX.value) > VOTE_THRESHOLD,
    (atThreshold, wasAtThreshold) => {
      // Fire haptic only when crossing the threshold, not while being past it.
      if (atThreshold && !wasAtThreshold) {
        runOnJS(triggerThresholdHaptic)();
      }
    },
    [] // No dependencies needed
  );

  const startBreathingAnimation = useCallback(() => {
    'worklet';
    if (isVoting.value || isDragging.value) return;

    if (canReject) {
        translateX.value = withRepeat(
          withSequence(
            withTiming(BREATHE_DISTANCE, { duration: 1500 }),
            withTiming(0, { duration: 1000 }),
            withTiming(-BREATHE_DISTANCE, { duration: 1500 }),
            withTiming(0, { duration: 1000 })
          ), -1, false);
    } else {
        translateX.value = withRepeat(
            withSequence(
                withTiming(BREATHE_DISTANCE, { duration: 1500 }),
                withTiming(0, { duration: 1000 })
            ), -1, true);
    }
  }, [canReject]);

  useEffect(() => {
    // Reset state and start animation on mount/prop change
    isVoting.value = false;
    isDragging.value = false;
    translateX.value = 0; // Ensure it starts from 0
    startBreathingAnimation();
    return () => cancelAnimation(translateX);
  }, [canReject, startBreathingAnimation]);

  const triggerVote = (voteType: 'APPROVE' | 'REJECT' | 'SUCCESS' | 'FAIL') => {
      triggerVoteHaptic();
      onVote(voteType);
  }

  // Use a memoized gesture to avoid re-creating it on every render and to configure its activation direction
  const panGesture = useMemo(() => {
    const gesture = Gesture.Pan()
        .onStart(() => {
            if(isVoting.value) return;
            cancelAnimation(translateX);
            context.value = { x: translateX.value };
            isDragging.value = true;
            runOnJS(triggerDragStartHaptic)();
            previousSide.value = translateX.value > 2 ? 1 : (translateX.value < -2 ? -1 : 0);
        })
        .onUpdate((event) => {
            if(isVoting.value) return;
            // activeOffsetX should handle directionality, but we'll keep clamping as a safeguard.
            const newTranslateX = context.value.x + event.translationX;
            let clampedTranslateX = Math.max(-SWIPE_RANGE, Math.min(SWIPE_RANGE, newTranslateX));

            if (!canReject && clampedTranslateX < 0) {
              clampedTranslateX = 0;
            }
            translateX.value = clampedTranslateX;

            const currentSide = translateX.value > 2 ? 1 : (translateX.value < -2 ? -1 : 0);
            if (currentSide !== 0 && currentSide !== previousSide.value) {
                runOnJS(triggerSideChangeHaptic)();
            }
            previousSide.value = currentSide;
        })
        .onEnd(() => {
            isDragging.value = false;
            if (isVoting.value) return;

            const vote = (type: 'APPROVE' | 'REJECT' | 'SUCCESS' | 'FAIL') => {
                isVoting.value = true;
                runOnJS(triggerVote)(type);
            };

            if (translateX.value > VOTE_THRESHOLD) {
                translateX.value = withSpring(SWIPE_RANGE, SPRING_CONFIG);
                vote(approveConfig.type);
            } else if (canReject && translateX.value < -VOTE_THRESHOLD) {
                translateX.value = withSpring(-SWIPE_RANGE, SPRING_CONFIG);
                vote(rejectConfig.type);
            } else {
                translateX.value = withSpring(0, SPRING_CONFIG, (finished) => {
                    if (finished && !isVoting.value) {
                        runOnJS(startBreathingAnimation)();
                    }
                });
            }
        });

    // This is the key fix: prevent the gesture from activating in the reject direction if not allowed.
    if (!canReject) {
        // First value is min offset in negative direction (left), second is positive (right).
        // This makes it require a huge drag to the left to activate, but a small drag to the right.
        gesture.activeOffsetX([-9999, 5]);
    } else {
        gesture.activeOffsetX([-5, 5]); // Symmetrical activation
    }
    
    return gesture;
  }, [canReject, approveConfig.type, rejectConfig.type, onVote, startBreathingAnimation]);
    
  const animatedKnobStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const animatedApproveHintStyle = useAnimatedStyle(() => {
    const isStationaryBreathing = !isDragging.value;
    return {
      opacity: interpolate(
        translateX.value,
        [0, isStationaryBreathing ? BREATHE_DISTANCE : VOTE_THRESHOLD / 2, VOTE_THRESHOLD],
        [0, 1, 1],
        Extrapolation.CLAMP
      ),
    };
  });
  
  const animatedRejectHintStyle = useAnimatedStyle(() => {
      const isStationaryBreathing = !isDragging.value;
      if (!canReject) return { opacity: 0 };
      return {
          opacity: interpolate(
              translateX.value,
              [-VOTE_THRESHOLD, isStationaryBreathing ? -BREATHE_DISTANCE : -VOTE_THRESHOLD / 2, 0],
              [1, 1, 0],
              Extrapolation.CLAMP
          ),
      };
  });


  const ApproveIcon = approveConfig.icon;
  const RejectIcon = rejectConfig.icon;

  return (
    <View style={styles.outerContainer}>
        <View style={styles.track}>
            
            {/* Hint on the LEFT side of the track (Reject) */}
            {canReject && (
                <Animated.View style={[styles.hintContainer, styles.leftHint, animatedRejectHintStyle]}>
                    <Text style={[styles.hintText, { color: Colors.dark.danger, marginRight: 10 }]}>{rejectConfig.text}</Text>
                    <RejectIcon color={Colors.dark.danger} size={28} />
                </Animated.View>
            )}
            
            {/* Hint on the RIGHT side of the track (Approve) */}
            <Animated.View style={[styles.hintContainer, styles.rightHint, animatedApproveHintStyle]}>
                <ApproveIcon color={Colors.dark.success} size={28} />
                <Text style={[styles.hintText, { color: Colors.dark.success, marginLeft: 10 }]}>{approveConfig.text}</Text>
            </Animated.View>

            <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.knobContainer, animatedKnobStyle]}>
                    <View style={styles.knob}>
                        <Gavel color={Colors.dark.primary} size={32} />
                    </View>
                </Animated.View>
            </GestureDetector>
        </View>
    </View>
  );
};

const styles = StyleSheet.create({
    outerContainer: {
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    track: {
        height: 85,
        width: EFFECTIVE_TRACK_WIDTH,
        backgroundColor: Colors.dark.cardMuted,
        borderRadius: 42.5,
        justifyContent: 'center',
        alignItems: 'center', 
        borderWidth: 1,
        borderColor: Colors.dark.border,
        paddingHorizontal: TRACK_PADDING,
    },
    hintContainer: {
        position: 'absolute',
        flexDirection: 'row',
        alignItems: 'center',
        height: '100%',
    },
    leftHint: {
        left: 25,
        flexDirection: 'row',
    },
    rightHint: {
        right: 25,
        flexDirection: 'row',
    },
    hintText: {
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'IM-Fell',
    },
    knobContainer: {
        height: KNOB_WIDTH,
        width: KNOB_WIDTH,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
    },
    knob: {
        height: KNOB_WIDTH,
        width: KNOB_WIDTH,
        backgroundColor: Colors.dark.background,
        borderRadius: KNOB_WIDTH / 2,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 12,
        borderWidth: 2,
        borderColor: Colors.dark.border,
    },
});

export default SwipeToVote;
