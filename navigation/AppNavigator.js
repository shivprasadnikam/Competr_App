import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SplashScreen from '../screens/SplashScreen';        // Import SplashScreen
import HomeScreen from '../screens/HomeScreen';
import MatchCreationScreen from '../screens/MatchCreationScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import ChallengeScreen from '../screens/ChallengeScreen';
import PlayerProfileScreen from '../screens/PlayerProfileScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MatchScreen from '../screens/MatchScreen'; // New import
import MatchHistoryScreen from '../screens/MatchHistoryScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: { backgroundColor: '#fffefeff' },
        headerTintColor: '#000000ff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{ headerShown: false }}   // Hide header on splash
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="RegisterUser"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PlayerProfile"
        component={PlayerProfileScreen}
        options={{ title: 'Profile' }}
      />
      <Stack.Screen
        name="MatchCreation"
        component={MatchCreationScreen}
      />
      <Stack.Screen
        name="Match"
        component={MatchScreen}
      />
      <Stack.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
      />
      <Stack.Screen
        name="Challenge"
        component={ChallengeScreen}
      />
      <Stack.Screen
        name="MatchHistory"
        component={MatchHistoryScreen}
        options={{ title: 'Match History' }}
      />
    </Stack.Navigator>
  );
}
