import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CARD_W = SCREEN_W - 32;
const CARD_H = SCREEN_H * 0.62;

export function ShimmerCard() {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1200 }), -1, false);
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.5, 1], [0.3, 0.8, 0.3]),
  }));

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.shimmer, shimmerStyle]} />
      <View style={styles.content}>
        <View style={styles.tags}>
          <View style={[styles.tagPlaceholder, { width: 60 }]} />
          <View style={[styles.tagPlaceholder, { width: 80 }]} />
        </View>
        <View style={[styles.textPlaceholder, { width: '80%', height: 24, marginBottom: 8 }]} />
        <View style={[styles.textPlaceholder, { width: '60%', height: 24, marginBottom: 16 }]} />
        <View style={styles.macrosPlaceholder} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  shimmer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.surfaceElevated,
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
    gap: 6,
    marginBottom: 12,
  },
  tagPlaceholder: {
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
  },
  textPlaceholder: {
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
  },
  macrosPlaceholder: {
    height: 60,
    borderRadius: 12,
    backgroundColor: Colors.surfaceElevated,
  },
});
