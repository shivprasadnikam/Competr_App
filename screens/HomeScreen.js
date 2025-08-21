// screens/HomeScreen.js

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TT Arena</Text>
        <Text style={styles.subtitle}>Welcome to the Table Tennis Arena</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.btnRed}
          onPress={() => navigation.navigate('MatchCreation')}
        >
          <Text style={styles.btnText}>Create Match</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnBlack}
          onPress={() => navigation.navigate('Leaderboard')}
        >
          <Text style={styles.btnText}>Leaderboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnRed}
          onPress={() => navigation.navigate('Challenge')}
        >
          <Text style={styles.btnText}>Challenges</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnBlackOutline}
          onPress={() => navigation.navigate('PlayerProfile')}
        >
          <Text style={styles.btnTextOutline}>My Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181818',
    paddingHorizontal: 24,
    paddingTop: 48,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF0000',
    marginBottom: 6,
    letterSpacing: 1.2,
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E0E0',
    marginBottom: 18,
  },
  actions: {
    width: '100%',
    gap: 16,
  },
  btnRed: {
    backgroundColor: '#D32F2F',
    paddingVertical: 18,
    borderRadius: 10,
    marginBottom: 6,
    alignItems: 'center',
    elevation: 3,
  },
  btnBlack: {
    backgroundColor: '#222222',
    paddingVertical: 18,
    borderRadius: 10,
    marginBottom: 6,
    alignItems: 'center',
    elevation: 2,
  },
  btnBlackOutline: {
    backgroundColor: 'transparent',
    borderColor: '#FF0000',
    borderWidth: 2,
    paddingVertical: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  btnText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  btnTextOutline: {
    color: '#FF0000',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
