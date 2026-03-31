import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import HomeScreen from '@screens/home/HomeScreen';
import FeedScreen from '@screens/home/FeedScreen';
import SearchScreen from '@screens/search/SearchScreen';
import ProfileScreen from '@screens/profile/ProfileScreen';
import AudioDetailsScreen from '@screens/audio/AudioDetailsScreen';
import UploadAudioScreen from '@screens/audio/UploadAudioScreen';
import CreatorProfileScreen from '@screens/profile/CreatorProfileScreen';
import DashboardScreen from '@screens/admin/DashboardScreen';
import AudioPlayer from '@components/audio/AudioPlayer';

import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS} from '@styles/theme';
import useAuth from '@hooks/useAuth';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ── Stacks ──────────────────────────────────────────────────────────────────

const HomeStack = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="AudioDetails" component={AudioDetailsScreen} />
    <Stack.Screen name="CreatorProfile" component={CreatorProfileScreen} />
  </Stack.Navigator>
);

const FeedStack = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="FeedMain" component={FeedScreen} />
    <Stack.Screen name="AudioDetails" component={AudioDetailsScreen} />
    <Stack.Screen name="UploadAudio" component={UploadAudioScreen} />
    <Stack.Screen name="CreatorProfile" component={CreatorProfileScreen} />
  </Stack.Navigator>
);

const SearchStack = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="SearchMain" component={SearchScreen} />
    <Stack.Screen name="AudioDetails" component={AudioDetailsScreen} />
    <Stack.Screen name="CreatorProfile" component={CreatorProfileScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="ProfileMain" component={ProfileScreen} />
    <Stack.Screen name="UploadAudio" component={UploadAudioScreen} />
    <Stack.Screen name="AudioDetails" component={AudioDetailsScreen} />
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
    <Stack.Screen name="CreatorProfile" component={CreatorProfileScreen} />
    <Stack.Screen name="Search" component={SearchScreen} />
  </Stack.Navigator>
);

// ── Custom Tab Bar ───────────────────────────────────────────────────────────

const TABS = [
  {name: 'Home',    icon: '🏠', label: 'Home'},
  {name: 'Feed',    icon: '📻', label: 'Feed'},
  {name: 'Search',  icon: '🔍', label: 'Search'},
  {name: 'Profile', icon: '👤', label: 'Profile'},
];

const CustomTabBar = ({state, descriptors, navigation}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, {paddingBottom: insets.bottom || SPACING.sm}]}>
      {state.routes.map((route, index) => {
        const {options} = descriptors[route.key];
        const focused = state.index === index;
        const tab = TABS.find(t => t.name === route.name) || TABS[index];

        const onPress = () => {
          const event = navigation.emit({type: 'tabPress', target: route.key, canPreventDefault: true});
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.7}
            style={styles.tabItem}>
            <View style={[styles.tabIconWrap, focused && styles.tabIconWrapActive]}>
              <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{tab.icon}</Text>
            </View>
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ── Main Tab Navigator ───────────────────────────────────────────────────────

const TabNavigator = () => {
  return (
    <View style={{flex: 1}}>
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{headerShown: false}}>
        <Tab.Screen name="Home"    component={HomeStack} />
        <Tab.Screen name="Feed"    component={FeedStack} />
        <Tab.Screen name="Search"  component={SearchStack} />
        <Tab.Screen name="Profile" component={ProfileStack} />
      </Tab.Navigator>
      {/* Global mini player sits above the tab bar */}
      <AudioPlayer />
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    ...SHADOWS.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xs,
  },
  tabIconWrap: {
    width: 40,
    height: 32,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.primary + '25',
  },
  tabIcon: {
    fontSize: 20,
    opacity: 0.5,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});

export default TabNavigator;
