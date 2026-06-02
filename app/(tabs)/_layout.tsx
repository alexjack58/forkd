import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../src/constants/colors';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    index: '🔥',
    meals: '🍽',
    grocery: '🛒',
    nutrition: '💪',
    creators: '✨',
    profile: '👤',
  };
  const labels: Record<string, string> = {
    index: 'Discover',
    meals: 'Meals',
    grocery: 'Grocery',
    nutrition: 'Nutrition',
    creators: 'Creators',
    profile: 'Profile',
  };
  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.iconEmoji, focused && styles.iconFocused]}>{icons[name]}</Text>
      <Text style={[styles.iconLabel, focused && styles.iconLabelFocused]}>{labels[name]}</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="index" focused={focused} /> }}
      />
      <Tabs.Screen
        name="meals"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="meals" focused={focused} /> }}
      />
      <Tabs.Screen
        name="grocery"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="grocery" focused={focused} /> }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="nutrition" focused={focused} /> }}
      />
      <Tabs.Screen
        name="creators"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="creators" focused={focused} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="profile" focused={focused} /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBarBg,
    borderTopColor: Colors.tabBarBorder,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 8,
  },
  iconContainer: {
    alignItems: 'center',
    paddingTop: 8,
  },
  iconEmoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  iconFocused: {
    opacity: 1,
  },
  iconLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  iconLabelFocused: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
