import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Colors } from '../../src/constants/colors';
import { useForkdStore } from '../../src/store';

const BADGES = [
  { id: 1, emoji: '🍳', label: 'First Cook', earned: true },
  { id: 2, emoji: '🔥', label: '3-Day Streak', earned: false },
  { id: 3, emoji: '💰', label: 'Saved $50', earned: false },
  { id: 4, emoji: '🌍', label: 'World Cuisine', earned: false },
  { id: 5, emoji: '💪', label: 'Protein King', earned: false },
  { id: 6, emoji: '🥗', label: 'Veggie Week', earned: false },
];

const CUISINE_PASSPORT = [
  { flag: '🇮🇹', name: 'Italian', cooked: false },
  { flag: '🇲🇽', name: 'Mexican', cooked: false },
  { flag: '🇯🇵', name: 'Japanese', cooked: false },
  { flag: '🇬🇷', name: 'Greek', cooked: false },
  { flag: '🇮🇳', name: 'Indian', cooked: false },
  { flag: '🇹🇭', name: 'Thai', cooked: false },
];

export default function ProfileScreen() {
  const { user, savedMeals, nutritionLogs } = useForkdStore();

  const cookedCount = savedMeals.filter((m) => m.isCooked).length;
  const savings = user?.savings ?? 0;
  const streak = user?.streak ?? 0;
  const xp = user?.xp ?? 0;
  const level = Math.floor(xp / 500) + 1;
  const xpProgress = (xp % 500) / 500;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
          <Text style={styles.name}>{user?.name ?? 'Chef'}</Text>
          <Text style={styles.username}>@{user?.username ?? 'chef'}</Text>

          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>Level {level} Cook</Text>
          </View>

          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${xpProgress * 100}%` }]} />
          </View>
          <Text style={styles.xpText}>{xp % 500} / 500 XP to Level {level + 1}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{cookedCount}</Text>
            <Text style={styles.statLabel}>Cooked</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: Colors.accent }]}>🔥 {streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: Colors.gold }]}>${savings.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{savedMeals.length}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>

        {!user?.isPremium && (
          <View style={styles.premiumCard}>
            <Text style={styles.premiumTitle}>⭐ Upgrade to Premium</Text>
            <Text style={styles.premiumText}>Unlimited swipes, cook mode, price comparison, household sharing & more</Text>
            <View style={styles.premiumPricing}>
              <TouchableOpacity style={styles.premiumBtn}>
                <Text style={styles.premiumBtnText}>$9.99/mo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.premiumBtn, styles.premiumBtnYear]}>
                <Text style={styles.premiumBtnText}>$79.99/yr · Best Value</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Achievements</Text>
          <View style={styles.badgeGrid}>
            {BADGES.map((badge) => (
              <View key={badge.id} style={[styles.badge, !badge.earned && styles.badgeLocked]}>
                <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                <Text style={styles.badgeLabel}>{badge.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cuisine Passport</Text>
          <View style={styles.passportGrid}>
            {CUISINE_PASSPORT.map((c) => (
              <View key={c.name} style={[styles.passportItem, c.cooked && styles.passportItemCooked]}>
                <Text style={styles.passportFlag}>{c.flag}</Text>
                <Text style={styles.passportName}>{c.name}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Settings</Text>
          {['Fitness Goal', 'Dietary Restrictions', 'Notifications', 'Privacy Policy', 'Sign Out'].map((item) => (
            <TouchableOpacity key={item} style={styles.settingRow}>
              <Text style={styles.settingText}>{item}</Text>
              <Text style={styles.settingArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, gap: 12 },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  avatarEmoji: { fontSize: 36 },
  name: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  username: { color: Colors.textSecondary, fontSize: 14, marginTop: 2 },
  levelBadge: {
    backgroundColor: 'rgba(255,107,53,0.15)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,107,53,0.3)',
  },
  levelText: { color: Colors.primary, fontWeight: '700', fontSize: 12 },
  xpBar: {
    width: 200,
    height: 6,
    backgroundColor: Colors.surface,
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  xpText: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statVal: { color: Colors.text, fontSize: 18, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 10, marginTop: 2, textAlign: 'center' },
  premiumCard: {
    backgroundColor: 'rgba(255,215,0,0.08)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.2)',
    gap: 8,
  },
  premiumTitle: { color: Colors.gold, fontSize: 17, fontWeight: '800' },
  premiumText: { color: Colors.textSecondary, fontSize: 13, lineHeight: 18 },
  premiumPricing: { flexDirection: 'row', gap: 8, marginTop: 4 },
  premiumBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  premiumBtnYear: { backgroundColor: Colors.gold },
  premiumBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { color: Colors.text, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeLocked: { opacity: 0.35 },
  badgeEmoji: { fontSize: 24 },
  badgeLabel: { color: Colors.textSecondary, fontSize: 9, textAlign: 'center', fontWeight: '600' },
  passportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  passportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  passportItemCooked: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(76,175,80,0.1)',
  },
  passportFlag: { fontSize: 18 },
  passportName: { color: Colors.textSecondary, fontSize: 12, fontWeight: '600' },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingText: { color: Colors.text, fontSize: 15 },
  settingArrow: { color: Colors.textMuted, fontSize: 20 },
});
