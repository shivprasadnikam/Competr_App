// screens/LeaderboardScreen.js
import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';

const dummyPlayers = [
  { id: '1', name: 'Alice', rating: 1450, tier: 'Gold' },
  { id: '2', name: 'Bob', rating: 1320, tier: 'Silver' },
  { id: '3', name: 'Charlie', rating: 1200, tier: 'Bronze' },
  { id: '4', name: 'David', rating: 1105, tier: 'Bronze' },
];

export default function LeaderboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Leaderboard</Text>
      <FlatList
        data={dummyPlayers}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={styles.playerContainer}>
            <Text style={styles.rank}>{index + 1}</Text>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.tier}>{item.tier} Tier</Text>
            </View>
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181818',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF0000',
    marginBottom: 16,
    alignSelf: 'center',
  },
  playerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  rank: {
    fontSize: 20,
    color: '#FF0000',
    width: 30,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
    paddingLeft: 16,
  },
  name: {
    color: '#FFF',
    fontSize: 18,
  },
  tier: {
    color: '#E0E0E0',
    fontSize: 14,
  },
  rating: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF0000',
  },
});
