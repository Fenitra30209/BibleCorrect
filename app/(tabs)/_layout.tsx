import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import Colors from '../../constants/Colors';
import '../../constants/i18n';

interface TabIconProps {
  iconName: any;
  library?: 'ionicons' | 'material';
  label: string;
  focused: boolean;
}

const AnimatedTabIcon = ({
  iconName,
  library = 'ionicons',
  label,
  focused,
}: TabIconProps) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(focused ? 1 : 0);
  const bgScale = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    if (focused) {
      scale.value = withSpring(1.2);
      translateY.value = withSpring(-5);
      rotate.value = withSpring(1);
      opacity.value = withTiming(1, { duration: 250 });
      bgScale.value = withSpring(1);
    } else {
      scale.value = withSpring(1);
      translateY.value = withSpring(0);
      rotate.value = withSpring(0);
      opacity.value = withTiming(0.6, { duration: 200 });
      bgScale.value = withSpring(0);
    }
  }, [focused]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateY: translateY.value },
      {
        rotate: `${interpolate(rotate.value, [0, 1], [0, 10])}deg`,
      },
    ],
  }));

  const bgStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bgScale.value }],
    opacity: bgScale.value,
  }));

  const color = focused ? Colors.primary : Colors.textMuted;

  return (
    <View style={styles.tabItem}>
      <Animated.View style={[styles.activeBackground, bgStyle]} />

      <Animated.View style={[iconStyle, { position: 'absolute' }]}>
        {library === 'ionicons' ? (
          <Ionicons name={iconName} size={24} color={color} />
        ) : (
          <MaterialCommunityIcons name={iconName} size={24} color={color} />
        )}
      </Animated.View>

      <Animated.Text
        style={[
          styles.label,
          {
            color,
            opacity: opacity.value,
          },
        ]}
      >
        {label}
      </Animated.Text>
    </View>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon iconName="home" label="Accueil" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="bible"
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              iconName="book-open-page-variant"
              library="material"
              label="Bible"
              focused={focused}
            />
          ),
        }}
      />

      {/* ── NOUVEL ONGLET FAVORIS ── */}
      <Tabs.Screen
        name="favorites"
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              iconName={focused ? 'bookmark' : 'bookmark-outline'}
              label="Favoris"
              focused={focused}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon iconName="search" label="Recherche" focused={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              iconName="settings-outline"
              label="Paramètres"
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    height: 72,
    borderTopWidth: 0,
    elevation: 10,
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tabItem: {
    width: 68, // légèrement réduit pour 5 onglets
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 10,
    marginTop: 28,
    fontWeight: '600',
  },
  activeBackground: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(98, 0, 238, 0.08)',
  },
});