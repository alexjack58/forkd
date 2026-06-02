import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { Colors } from '../../src/constants/colors';

const TRENDING = [
  { id: 1, name: 'MacroMike', saves: 12400, emoji: '💪', specialty: 'High Protein' },
  { id: 2, name: 'VeganVibes', saves: 8200, emoji: '🌱', specialty: 'Plant-Based' },
  { id: 3, name: 'KetoKing', saves: 6800, emoji: '🥩', specialty: 'Keto' },
  { id: 4, name: 'BudgetBites', saves: 5300, emoji: '💰', specialty: 'Budget Meals' },
  { id: 5, name: 'QuickCooks', saves: 4100, emoji: '⚡', specialty: 'Under 20 Min' },
];

export default function CreatorsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Creators</Text>
          <Text style={styles.headerSub}>Discover & follow food creators</Text>
        </View>

        <View style={styles.bannerCard}>
          <Text style={styles.bannerEmoji}>👨‍🍳</Text>
          <View style={styles.bannerInfo}>
            <Text style={styles.bannerTitle}>Become a Creator</Text>
            <Text style={styles.bannerText}>Share recipes and earn $0.02 per save from premium users. Payout at $25 via Stripe.</Text>
          </View>
          <TouchableOpacity style={styles.bannerBtn}>
            <Text style={styles.bannerBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Trending Creators</Text>
        {TRENDING.map((creator, i) => (
          <View key={creator.id} style={styles.creatorCard}>
            <View style={styles.rank}>
              <Text style={styles.rankText}>#{i + 1}</Text>
            </View>
            <View style={styles.creatorAvatar}>
              <Text style={styles.creatorEmoji}>{creator.emoji}</Text>
            </View>
            <View style={styles.creatorInfo}>
              <View style={styles.creatorNameRow}>
                <Text style={styles.creatorName}>{creator.name}</Text>
                {creator.saves >= 10000 && <Text style={styles.goldBadge}>🏆</Text>}
                {creator.saves >= 1000 && creator.saves < 10000 && <Text style={styles.greenBadge}>✓</Text>}
              </View>
              <Text style={styles.specialty}>{creator.specialty}</Text>
            </View>
            <View style={styles.creatorMeta}>
              <Text style={styles.savesCount}>{(creator.saves / 1000).toFixed(1)}k saves</Text>
              <TouchableOpacity style={styles.followBtn}>
                <Text style={styles.followBtnText}>Follow</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>How Creator Revenue Works</Text>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueIcon}>→</Text>
            <Text style={styles.revenueText}>A premium user saves your recipe = $0.02</Text>
          </View>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueIcon}>💳</Text>
            <Text style={styles.revenueText}>Payout via Stripe Connect at $25 minimum</Text>
          </View>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueIcon}>✓</Text>
            <Text style={styles.revenueText}>Green badge at 1k saves, Gold at 10k</Text>
          </View>
          <View style={styles.revenueRow}>
            <Text style={styles.revenueIcon}>👀</Text>
            <Text style={styles.revenueText}>Track impressions, saves, and earnings in your dashboard</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.submitBtn}>
          <Text style={styles.submitBtnText}>+ Submit a Recipe</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, gap: 12 },
  header: { marginBottom: 4 },
  headerTitle: { color: Colors.text, fontSize: 26, fontWeight: '800' },
  headerSub: { color: Colors.textSecondary, fontSize: 13, marginTop: 2 },
  bannerCard: {
    backgroundColor: 'rgba(255,107,53,0.12)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,107,53,0.3)',
  },
  bannerEmoji: { fontSize: 32 },
  bannerInfo: { flex: 1 },
  bannerTitle: { color: Colors.text, fontWeight: '700', fontSize: 15 },
  bannerText: { color: Colors.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 16 },
  bannerBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  bannerBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  sectionTitle: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  creatorCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rank: { width: 24, alignItems: 'center' },
  rankText: { color: Colors.textMuted, fontWeight: '700', fontSize: 13 },
  creatorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorEmoji: { fontSize: 22 },
  creatorInfo: { flex: 1 },
  creatorNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  creatorName: { color: Colors.text, fontWeight: '700', fontSize: 15 },
  goldBadge: { fontSize: 14 },
  greenBadge: { color: Colors.accent, fontWeight: '900', fontSize: 14 },
  specialty: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  creatorMeta: { alignItems: 'flex-end', gap: 6 },
  savesCount: { color: Colors.textSecondary, fontSize: 12 },
  followBtn: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 10,
  },
  followBtnText: { color: Colors.primary, fontWeight: '600', fontSize: 12 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { color: Colors.text, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  revenueRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 10 },
  revenueIcon: { color: Colors.primary, fontSize: 16, width: 20, textAlign: 'center' },
  revenueText: { color: Colors.textSecondary, fontSize: 14, flex: 1, lineHeight: 20 },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
