import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Colors } from '../../src/constants/colors';
import { useForkdStore } from '../../src/store';

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(value / max, 1);
  return (
    <View style={bar.container}>
      <View style={bar.labelRow}>
        <Text style={bar.label}>{label}</Text>
        <Text style={bar.value}>{value}g / {max}g</Text>
      </View>
      <View style={bar.track}>
        <View style={[bar.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const bar = StyleSheet.create({
  container: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  value: { color: Colors.textMuted, fontSize: 12 },
  track: { height: 8, backgroundColor: Colors.surface, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});

function CalorieRing({ calories, target }: { calories: number; target: number }) {
  const pct = Math.min(calories / target, 1);
  const remaining = Math.max(target - calories, 0);
  const over = calories > target ? calories - target : 0;

  return (
    <View style={ring.container}>
      <View style={ring.circle}>
        <View style={[ring.fill, { borderColor: calories > target ? Colors.danger : Colors.primary }]} />
        <View style={ring.inner}>
          <Text style={ring.calories}>{calories}</Text>
          <Text style={ring.label}>calories</Text>
          <Text style={ring.remaining}>
            {over > 0 ? `${over} over` : `${remaining} left`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const ring = StyleSheet.create({
  container: { alignItems: 'center', marginVertical: 16 },
  circle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  fill: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 10,
    borderColor: Colors.primary,
  },
  inner: {
    alignItems: 'center',
  },
  calories: { color: Colors.text, fontSize: 32, fontWeight: '800' },
  label: { color: Colors.textSecondary, fontSize: 12 },
  remaining: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
});

export default function NutritionScreen() {
  const { nutritionLogs, user } = useForkdStore();

  const today = new Date().toDateString();
  const todayLogs = nutritionLogs.filter((l) => l.date === today);

  const totals = useMemo(() => ({
    calories: todayLogs.reduce((s, l) => s + l.calories, 0),
    protein: todayLogs.reduce((s, l) => s + l.protein, 0),
    carbs: todayLogs.reduce((s, l) => s + l.carbs, 0),
    fat: todayLogs.reduce((s, l) => s + l.fat, 0),
    fiber: todayLogs.reduce((s, l) => s + l.fiber, 0),
  }), [todayLogs]);

  const targets = {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65,
    fiber: 30,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Nutrition</Text>
          <Text style={styles.headerDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Calories</Text>
          <CalorieRing calories={totals.calories} target={targets.calories} />

          <View style={styles.macroGrid}>
            {[
              { label: 'Protein', val: totals.protein, color: '#60A5FA', unit: 'g' },
              { label: 'Carbs', val: totals.carbs, color: '#34D399', unit: 'g' },
              { label: 'Fat', val: totals.fat, color: '#FBBF24', unit: 'g' },
              { label: 'Fiber', val: totals.fiber, color: '#A78BFA', unit: 'g' },
            ].map(({ label, val, color, unit }) => (
              <View key={label} style={styles.macroBox}>
                <Text style={[styles.macroVal, { color }]}>{val}{unit}</Text>
                <Text style={styles.macroLbl}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Progress</Text>
          <MacroBar label="Protein" value={totals.protein} max={targets.protein} color="#60A5FA" />
          <MacroBar label="Carbs" value={totals.carbs} max={targets.carbs} color="#34D399" />
          <MacroBar label="Fat" value={totals.fat} max={targets.fat} color="#FBBF24" />
          <MacroBar label="Fiber" value={totals.fiber} max={targets.fiber} color="#A78BFA" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Log</Text>
          {todayLogs.length === 0 ? (
            <View style={styles.logEmpty}>
              <Text style={styles.logEmptyText}>
                Cook meals to auto-log nutrition. Every swipe right tracks your macros.
              </Text>
            </View>
          ) : (
            todayLogs.map((log) => (
              <View key={log.id} style={styles.logRow}>
                <View style={styles.logInfo}>
                  <Text style={styles.logLabel} numberOfLines={1}>{log.label ?? 'Meal'}</Text>
                  <Text style={styles.logMeta}>P: {log.protein}g · C: {log.carbs}g · F: {log.fat}g</Text>
                </View>
                <Text style={styles.logCal}>{log.calories} cal</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>How It Works</Text>
          <View style={styles.tipRow}>
            <Text style={styles.tipIcon}>→</Text>
            <Text style={styles.tipText}>Swipe right on a meal to save it</Text>
          </View>
          <View style={styles.tipRow}>
            <Text style={styles.tipIcon}>✓</Text>
            <Text style={styles.tipText}>Mark it as cooked to auto-log macros</Text>
          </View>
          <View style={styles.tipRow}>
            <Text style={styles.tipIcon}>📊</Text>
            <Text style={styles.tipText}>Watch your daily totals update here</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: 16,
    gap: 12,
  },
  header: {
    marginBottom: 4,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  headerDate: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  macroBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    padding: 10,
  },
  macroVal: {
    fontSize: 18,
    fontWeight: '700',
  },
  macroLbl: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  logEmpty: {
    paddingVertical: 12,
  },
  logEmptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logInfo: {
    flex: 1,
  },
  logLabel: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  logMeta: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  logCal: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  tipRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  tipIcon: {
    color: Colors.primary,
    fontSize: 16,
    width: 20,
    textAlign: 'center',
  },
  tipText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
});
