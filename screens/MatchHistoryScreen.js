import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList, 
  Animated, 
  ActivityIndicator, 
  RefreshControl, 
  Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiService from '../services/ApiService';

export default function MatchHistoryScreen({ navigation }) {
  const [pulseAnim] = useState(new Animated.Value(1));
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [matchHistory, setMatchHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState('');

  // Load current user and fetch match history
  useEffect(() => {
    loadCurrentUser();
    fetchMatchHistory();
  }, []);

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

  const loadCurrentUser = async () => {
    try {
      const userName = await AsyncStorage.getItem('userName');
      setCurrentUser(userName || '');
    } catch (error) {
      console.error('Error loading current user:', error);
    }
  };

  const fetchMatchHistory = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getMatchHistory(null, 50);
      
      // Handle different response formats from backend
      let historyData = [];
      if (Array.isArray(response)) {
        historyData = response;
      } else if (response && Array.isArray(response.matches)) {
        historyData = response.matches;
      } else if (response && Array.isArray(response.data)) {
        historyData = response.data;
      } else {
        console.log('Unexpected response format:', response);
        historyData = [];
      }
      
      // Transform API data to match our component format
      const transformedData = historyData.map((match, index) => ({
        id: match.id || match.matchId || index.toString(),
        date: match.endTime ? new Date(match.endTime).toISOString().split('T')[0] : 
              match.matchDate ? new Date(match.matchDate).toISOString().split('T')[0] : 
              new Date().toISOString().split('T')[0],
        time: match.endTime ? new Date(match.endTime).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }) : match.matchDate ? new Date(match.matchDate).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }) : '00:00',
        players: match.players || ['Player 1', 'Player 2'],
        scores: match.scores || [0, 0],
        matchType: match.matchType || 'SINGLES',
        duration: match.duration ? `${match.duration} min` : 'N/A',
        winner: match.winner !== undefined ? match.winner : 0,
      }));
      
      setMatchHistory(transformedData);
    } catch (error) {
      console.error('Error fetching match history:', error);
      Alert.alert('Error', 'Failed to load match history. Please try again.');
      setMatchHistory([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMatchHistory();
    setRefreshing(false);
  };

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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000000ff" />
        <Text style={styles.loadingText}>Loading match history...</Text>
      </View>
    );
  }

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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No matches found</Text>
            <Text style={styles.emptySubtext}>
              {matchHistory.length === 0 
                ? "Start playing to see your match history!" 
                : "Try changing the filter to see more matches."
              }
            </Text>
            <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
              <Text style={styles.refreshButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.newMatchButton} 
          onPress={() => navigation.navigate('Match')}
          activeOpacity={0.8}
        >
          <Text style={styles.newMatchButtonText}>🏓 Start New Match</Text>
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
    marginBottom: 16,
  },
  refreshButton: {
    backgroundColor: '#000000ff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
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
