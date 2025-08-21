// screens/PlayerProfileScreen.js
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const dummyPlayer = {
  name: 'You',
  rating: 1325,
  tier: 'Silver',
  matchesPlayed: 42,
  winRate: 68, // %
};

export default function PlayerProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      {/* Optionally profile picture */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{dummyPlayer.name.charAt(0)}</Text>
      </View>
      <Text style={styles.name}>{dummyPlayer.name}</Text>
      <Text style={styles.tier}>{dummyPlayer.tier} Tier</Text>
      <Text style={styles.rating}>Rating: {dummyPlayer.rating}</Text>
      <View style={styles.stats}>
        <Text style={styles.statText}>Matches Played: {dummyPlayer.matchesPlayed}</Text>
        <Text style={styles.statText}>Win Rate: {dummyPlayer.winRate}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181818',
    alignItems: 'center',
    paddingTop: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF0000',
    marginBottom: 24,
  },
  avatar: {
    backgroundColor: '#D32F2F',
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 50,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 26,
    color: '#FFF',
    fontWeight: '600',
  },
  tier: {
    color: '#E0E0E0',
    fontSize: 18,
    marginVertical: 8,
  },
  rating: {
    color: '#FF0000',
    fontSize: 22,
    fontWeight: 'bold',
  },
  stats: {
    marginTop: 32,
  },
  statText: {
    color: '#CCC',
    fontSize: 16,
    marginBottom: 8,
  },
});
