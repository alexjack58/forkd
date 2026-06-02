import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Colors } from '../constants/colors';
import { Recipe } from '../types';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CARD_W = SCREEN_W - 32;
const CARD_H = SCREEN_H * 0.62;
const SWIPE_THRESHOLD = 80;
const SPRING_CONFIG = { damping: 20, stiffness: 200, mass: 0.8 };

interface Props {
  recipe: Recipe;
  onSwipeRight: (recipe: Recipe) => void;
  onSwipeLeft: (recipe: Recipe) => void;
  onSwipeUp: (recipe: Recipe) => void;
  isTop: boolean;
  index: number;
}

export function SwipeCard({ recipe, onSwipeRight, onSwipeLeft, onSwipeUp, isTop, index }: Props) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const hasDecided = useSharedValue(false);

  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const handleSwipeRight = useCallback(() => {
    triggerHaptic();
    onSwipeRight(recipe);
  }, [recipe, onSwipeRight, triggerHaptic]);

  const handleSwipeLeft = useCallback(() => {
    triggerHaptic();
    onSwipeLeft(recipe);
  }, [recipe, onSwipeLeft, triggerHaptic]);

  const handleSwipeUp = useCallback(() => {
    triggerHaptic();
    onSwipeUp(recipe);
  }, [recipe, onSwipeUp, triggerHaptic]);

  const gesture = Gesture.Pan()
    .onUpdate((e) => {
      if (!isTop) return;
      tx.value = e.translationX;
      ty.value = e.translationY;
    })
    .onEnd(() => {
      if (!isTop || hasDecided.value) return;

      if (tx.value > SWIPE_THRESHOLD) {
        hasDecided.value = true;
        tx.value = withSpring(SCREEN_W * 1.5, { velocity: 800 });
        runOnJS(handleSwipeRight)();
      } else if (tx.value < -SWIPE_THRESHOLD) {
        hasDecided.value = true;
        tx.value = withSpring(-SCREEN_W * 1.5, { velocity: 800 });
        runOnJS(handleSwipeLeft)();
      } else if (ty.value < -SWIPE_THRESHOLD) {
        hasDecided.value = true;
        ty.value = withSpring(-SCREEN_H * 1.2, { velocity: 800 });
        runOnJS(handleSwipeUp)();
      } else {
        tx.value = withSpring(0, SPRING_CONFIG);
        ty.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(tx.value, [-SCREEN_W / 2, 0, SCREEN_W / 2], [-12, 0, 12], Extrapolation.CLAMP);
    const scale = isTop
      ? 1
      : interpolate(index, [0, 1, 2], [1, 0.97, 0.94], Extrapolation.CLAMP);

    return {
      transform: [
        { translateX: tx.value },
        { translateY: ty.value },
        { rotate: `${rotate}deg` },
        { scale },
      ],
    };
  });

  const rightIndicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(tx.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));

  const leftIndicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(tx.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  const upIndicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(ty.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));

  const cardOffset = index === 0 ? 0 : index === 1 ? 8 : 16;

  const macros = [
    { label: 'CAL', val: recipe.calories },
    { label: 'PROT', val: `${recipe.protein}g` },
    { label: 'CARBS', val: `${recipe.carbs}g` },
    { label: 'FAT', val: `${recipe.fat}g` },
  ];

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.card,
          cardStyle,
          { bottom: cardOffset, zIndex: 10 - index },
        ]}
      >
        <Image
          source={{ uri: recipe.image }}
          style={styles.image}
          contentFit="cover"
          transition={300}
          placeholder={{ blurhash: 'LGF5]+Yk^6#M@-5c,1J5@[or[Q6.' }}
        />

        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)']}
          style={styles.gradient}
        />

        <Animated.View style={[styles.indicator, styles.rightIndicator, rightIndicatorStyle]}>
          <Text style={styles.indicatorText}>SAVE</Text>
        </Animated.View>

        <Animated.View style={[styles.indicator, styles.leftIndicator, leftIndicatorStyle]}>
          <Text style={styles.indicatorText}>SKIP</Text>
        </Animated.View>

        <Animated.View style={[styles.indicator, styles.upIndicator, upIndicatorStyle]}>
          <Text style={styles.indicatorText}>RECIPE</Text>
        </Animated.View>

        <View style={styles.content}>
          <View style={styles.tags}>
            {recipe.diets.slice(0, 2).map((d) => (
              <View key={d} style={styles.tag}>
                <Text style={styles.tagText}>{d}</Text>
              </View>
            ))}
            <View style={[styles.tag, styles.difficultyTag]}>
              <Text style={styles.tagText}>{recipe.difficulty}</Text>
            </View>
          </View>

          <Text style={styles.title} numberOfLines={2}>{recipe.title}</Text>

          <View style={styles.meta}>
            <Text style={styles.metaText}>⏱ {recipe.readyInMinutes} min</Text>
            <Text style={styles.metaText}>👥 {recipe.servings} servings</Text>
            <Text style={styles.metaText}>💰 ${recipe.pricePerServing.toFixed(2)}/serving</Text>
          </View>

          <View style={styles.macros}>
            {macros.map(({ label, val }) => (
              <View key={label} style={styles.macroItem}>
                <Text style={styles.macroVal}>{val}</Text>
                <Text style={styles.macroLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.card,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: { elevation: 10 },
    }),
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  difficultyTag: {
    backgroundColor: 'rgba(255,107,53,0.7)',
    borderColor: Colors.primary,
  },
  tagText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  meta: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  metaText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '500',
  },
  macros: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  macroItem: {
    flex: 1,
    alignItems: 'center',
  },
  macroVal: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  macroLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  indicator: {
    position: 'absolute',
    top: 40,
    borderWidth: 3,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 20,
  },
  rightIndicator: {
    left: 20,
    borderColor: Colors.swipeRight,
    transform: [{ rotate: '-15deg' }],
  },
  leftIndicator: {
    right: 20,
    borderColor: Colors.swipeLeft,
    transform: [{ rotate: '15deg' }],
  },
  upIndicator: {
    alignSelf: 'center',
    left: '35%',
    borderColor: Colors.primary,
  },
  indicatorText: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
