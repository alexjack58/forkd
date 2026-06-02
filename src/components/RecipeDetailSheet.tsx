import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  SafeAreaView,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/colors';
import { Recipe } from '../types';

const { width: SCREEN_W } = Dimensions.get('window');

interface Props {
  recipe: Recipe | null;
  visible: boolean;
  onClose: () => void;
  onSave?: (recipe: Recipe) => void;
  isSaved?: boolean;
}

export function RecipeDetailSheet({ recipe, visible, onClose, onSave, isSaved }: Props) {
  const [servings, setServings] = useState(recipe?.servings ?? 2);
  const [activeTab, setActiveTab] = useState<'ingredients' | 'steps'>('ingredients');

  if (!recipe) return null;

  const multiplier = servings / recipe.servings;
  const adj = (n: number) => Math.round(n * multiplier);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
          {onSave && (
            <TouchableOpacity
              onPress={() => onSave(recipe)}
              style={[styles.saveBtn, isSaved && styles.savedBtn]}
            >
              <Text style={styles.saveBtnText}>{isSaved ? '✓ Saved' : '+ Save'}</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: recipe.image }}
              style={styles.image}
              contentFit="cover"
              transition={300}
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.imageGradient}
            />
            <View style={styles.imageContent}>
              <Text style={styles.title}>{recipe.title}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>⏱ {recipe.readyInMinutes} min</Text>
                <Text style={styles.metaText}>💰 ${recipe.pricePerServing.toFixed(2)}/srv</Text>
                <Text style={styles.metaText}>🍴 {recipe.difficulty}</Text>
              </View>
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.macroRow}>
              {[
                { label: 'Calories', val: adj(recipe.calories), color: Colors.primary },
                { label: 'Protein', val: `${adj(recipe.protein)}g`, color: '#60A5FA' },
                { label: 'Carbs', val: `${adj(recipe.carbs)}g`, color: '#34D399' },
                { label: 'Fat', val: `${adj(recipe.fat)}g`, color: '#FBBF24' },
              ].map(({ label, val, color }) => (
                <View key={label} style={styles.macroBox}>
                  <Text style={[styles.macroVal, { color }]}>{val}</Text>
                  <Text style={styles.macroLbl}>{label}</Text>
                </View>
              ))}
            </View>

            <View style={styles.servingsRow}>
              <Text style={styles.sectionTitle}>Servings</Text>
              <View style={styles.servingsControl}>
                <TouchableOpacity
                  onPress={() => setServings((s) => Math.max(1, s - 1))}
                  style={styles.servingsBtn}
                >
                  <Text style={styles.servingsBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.servingsVal}>{servings}</Text>
                <TouchableOpacity
                  onPress={() => setServings((s) => s + 1)}
                  style={styles.servingsBtn}
                >
                  <Text style={styles.servingsBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.tabs}>
              {(['ingredients', 'steps'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tab, activeTab === tab && styles.tabActive]}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {activeTab === 'ingredients' ? (
              <View style={styles.list}>
                {recipe.ingredients.map((ing, i) => (
                  <View key={i} style={styles.ingredientRow}>
                    <View style={styles.ingredientBullet} />
                    <Text style={styles.ingredientText}>
                      <Text style={styles.ingredientAmount}>
                        {Math.round(ing.amount * multiplier * 10) / 10} {ing.unit}{' '}
                      </Text>
                      {ing.name}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.list}>
                {recipe.steps.map((step) => (
                  <View key={step.number} style={styles.stepRow}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{step.number}</Text>
                    </View>
                    <Text style={styles.stepText}>{step.step}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  savedBtn: {
    backgroundColor: Colors.accent,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  imageContainer: {
    width: SCREEN_W,
    height: 280,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  imageContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
  },
  metaText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  body: {
    padding: 16,
  },
  macroRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    gap: 4,
  },
  macroBox: {
    flex: 1,
    alignItems: 'center',
  },
  macroVal: {
    fontSize: 18,
    fontWeight: '700',
  },
  macroLbl: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  servingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  servingsControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 8,
  },
  servingsBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsBtnText: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '600',
  },
  servingsVal: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: Colors.surfaceElevated,
  },
  tabText: {
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: Colors.text,
  },
  list: {
    gap: 12,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  ingredientBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 7,
  },
  ingredientText: {
    color: Colors.textSecondary,
    fontSize: 15,
    flex: 1,
  },
  ingredientAmount: {
    color: Colors.text,
    fontWeight: '600',
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  stepText: {
    color: Colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
});
