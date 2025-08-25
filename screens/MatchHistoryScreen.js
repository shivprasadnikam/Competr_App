import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Animated } from 'react-native';

export default function MatchHistoryScreen({ navigation }) {
  const [pulseAnim] = useState(new Animated.Value(1));
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  // Sample match history data - in a real app, this would come from API/storage
  const [matchHistory] = useState([
    {
      id: '1',
      date: '2024-08-24',
      time: '14:30',
      players: ['John Doe', 'Jane Smith'],
      scores: [11, 8],
      matchType: 'SINGLES',
      duration: '12 min',
      winner: 0,
    },
    {
      id: '2',
      date: '2024-08-23',
      time: '16:45',
      players: ['Team Alpha', 'Team Beta'],
      scores: [21, 19],
      matchType: 'DOUBLES',
      duration: '18 min',
      winner: 0,
    },
    {
      id: '3',
      date: '2024-08-22',
      time: '10:15',
      players: ['Mike Johnson', 'Sarah Wilson'],
      scores: [9, 11],
      matchType: 'SINGLES',
      duration: '15 min',
      winner: 1,
    },
    {
      id: '4',
      date: '2024-08-21',
      time: '19:20',
      players: ['Team Rocket', 'Team Thunder'],
      scores: [21, 17],
      matchType: 'DOUBLES',
      duration: '22 min',
      winner: 0,
    },
    {
      id: '5',
      date: '2024-08-20',
      time: '13:00',
      players: ['Alex Brown', 'Chris Davis'],
      scores: [11, 13],
      matchType: 'SINGLES',
      duration: '16 min',
      winner: 1,
    },
  ]);

  // Pulse animation for header
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const filterOptions = ['ALL', 'SINGLES', 'DOUBLES'];

  const filteredMatches = matchHistory.filter(match => 
    selectedFilter === 'ALL' || match.matchType === selectedFilter
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const renderMatchItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.matchCard}
      activeOpacity={0.8}
      onPress={() => {
        // Navigate to match details or replay
        console.log('Match selected:', item.id);
      }}
    >
      <View style={styles.matchHeader}>
        <View style={styles.matchInfo}>
          <Text style={styles.matchDate}>{formatDate(item.date)}</Text>
          <Text style={styles.matchTime}>{item.time}</Text>
        </View>
        <View style={[styles.matchTypeBadge, 
          item.matchType === 'SINGLES' ? styles.singlesBadge : styles.doublesBadge
        ]}>
          <Text style={styles.matchTypeText}>{item.matchType}</Text>
        </View>
      </View>

      <View style={styles.playersContainer}>
        <View style={[styles.playerSection, item.winner === 0 && styles.winnerSection]}>
          <Text style={[styles.playerName, item.winner === 0 && styles.winnerName]}>
            {item.players[0]}
          </Text>
          <Text style={[styles.playerScore, item.winner === 0 && styles.winnerScore]}>
            {item.scores[0]}
          </Text>
        </View>

        <View style={styles.vsContainer}>
          <Text style={styles.vsText}>VS</Text>
        </View>

        <View style={[styles.playerSection, item.winner === 1 && styles.winnerSection]}>
          <Text style={[styles.playerName, item.winner === 1 && styles.winnerName]}>
            {item.players[1]}
          </Text>
          <Text style={[styles.playerScore, item.winner === 1 && styles.winnerScore]}>
            {item.scores[1]}
          </Text>
        </View>
      </View>

      <View style={styles.matchFooter}>
        <Text style={styles.durationText}>Duration: {item.duration}</Text>
        <Text style={styles.winnerText}>
          Winner: {item.players[item.winner]}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Animated.View style={[styles.headerContent, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.headerTitle}>🏓 Match History</Text>
          <Text style={styles.headerSubtitle}>{filteredMatches.length} matches found</Text>
        </Animated.View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {filterOptions.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterButton,
              selectedFilter === filter ? styles.filterButtonActive : styles.filterButtonInactive
            ]}
            onPress={() => setSelectedFilter(filter)}
            activeOpacity={0.8}
          >
            <Text style={[
              styles.filterButtonText,
              selectedFilter === filter ? styles.filterButtonTextActive : styles.filterButtonTextInactive
            ]}>
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Match List */}
      <FlatList
        data={filteredMatches}
        renderItem={renderMatchItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No matches found</Text>
            <Text style={styles.emptySubtext}>Start playing to see your match history!</Text>
          </View>
        }
      />

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.newMatchButton} 
          onPress={() => navigation.navigate('MatchCreation')}
          activeOpacity={0.8}
        >
          <Text style={styles.newMatchButtonText}>Start New Match</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    alignItems: 'center',
  },
  headerContent: {
    backgroundColor: '#0f0f10ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#1a1b1dff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#e0f2fe',
    textAlign: 'center',
    marginTop: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  filterButtonActive: {
    backgroundColor: '#111211ff',
  },
  filterButtonInactive: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  filterButtonTextInactive: {
    color: '#64748b',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  matchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  matchInfo: {
    flex: 1,
  },
  matchDate: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  matchTime: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  matchTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  singlesBadge: {
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#0d0d0dff',
  },
  doublesBadge: {
    backgroundColor: '#fef3f2',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  matchTypeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1e293b',
  },
  playersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  playerSection: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  winnerSection: {
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#0d0d0dff',
  },
  playerName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 4,
  },
  winnerName: {
    color: '#000000ff',
    fontWeight: '700',
  },
  playerScore: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1e293b',
    textAlign: 'center',
  },
  winnerScore: {
    color: '#000000ff',
  },
  vsContainer: {
    paddingHorizontal: 12,
  },
  vsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
  },
  matchFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  durationText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  winnerText: {
    fontSize: 11,
    color: '#000000ff',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 20,
  },
  newMatchButton: {
    backgroundColor: '#000000ff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  newMatchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
