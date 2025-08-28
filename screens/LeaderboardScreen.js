import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiService from '../services/ApiService';

export default function LeaderboardScreen({ navigation }) {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [currentUserRanking, setCurrentUserRanking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [currentUser, setCurrentUser] = useState('');

  useEffect(() => {
    loadCurrentUser();
    fetchLeaderboardData();
  }, [filter]);

  const loadCurrentUser = async () => {
    try {
      const userName = await AsyncStorage.getItem('userName');
      setCurrentUser(userName || '');
    } catch (error) {
      console.error('Error loading current user:', error);
    }
  };

  const fetchLeaderboardData = async () => {
    try {
      setLoading(true);
      const [leaderboard, userRanking] = await Promise.all([
        ApiService.getTopPlayers(filter, 50),
        currentUser ? ApiService.getPlayerRanking(currentUser) : null,
      ]);
      
      setLeaderboardData(leaderboard || []);
      setCurrentUserRanking(userRanking);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      Alert.alert('Error', 'Failed to load leaderboard data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchLeaderboardData();
    setRefreshing(false);
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🏆';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getTierColor = (tier) => {
    switch (tier?.toLowerCase()) {
      case 'gold': return '#FFD700';
      case 'silver': return '#C0C0C0';
      case 'bronze': return '#CD7F32';
      default: return '#64748b';
    }
  };

  const renderPlayerCard = ({ item, index }) => {
    const rank = index + 1;
    const isCurrentUser = item.userName === currentUser;
    
    return (
      <View style={[
        styles.playerCard,
        isCurrentUser && styles.currentUserCard
      ]}>
        <View style={styles.rankContainer}>
          <Text style={styles.rankIcon}>{getRankIcon(rank)}</Text>
        </View>
        
        <View style={styles.playerInfo}>
          <Text style={[styles.playerName, isCurrentUser && styles.currentUserText]}>
            {item.userName || item.name}
          </Text>
          <View style={styles.statsRow}>
            <Text style={styles.statText}>
              Wins: {item.wins || 0} • Losses: {item.losses || 0}
            </Text>
          </View>
          {item.tier && (
            <Text style={[styles.tierText, { color: getTierColor(item.tier) }]}>
              {item.tier} Tier
            </Text>
          )}
        </View>
        
        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>{item.rating || item.score || 0}</Text>
          <Text style={styles.ratingLabel}>Rating</Text>
        </View>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <Text style={styles.title}>🏓 Leaderboard</Text>
        
        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          {['ALL', 'SINGLES', 'DOUBLES'].map((filterType) => (
            <TouchableOpacity
              key={filterType}
              style={[
                styles.filterButton,
                filter === filterType && styles.activeFilterButton,
              ]}
              onPress={() => setFilter(filterType)}
            >
              <Text style={[
                styles.filterButtonText,
                filter === filterType && styles.activeFilterButtonText,
              ]}>
                {filterType}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Current User Ranking */}
        {currentUserRanking && (
          <View style={styles.currentRankCard}>
            <Text style={styles.currentRankTitle}>Your Ranking</Text>
            <View style={styles.currentRankContent}>
              <Text style={styles.currentRankPosition}>
                #{currentUserRanking.rank || 'Unranked'}
              </Text>
              <Text style={styles.currentRankRating}>
                {currentUserRanking.rating || 0} pts
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000000ff" />
        <Text style={styles.loadingText}>Loading leaderboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={leaderboardData}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        renderItem={renderPlayerCard}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No leaderboard data available</Text>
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
  listContainer: {
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#0f0f10ff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
    textAlign: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 25,
    padding: 4,
    marginBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  activeFilterButton: {
    backgroundColor: '#ffffff',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  activeFilterButtonText: {
    color: '#1e293b',
  },
  currentRankCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    alignItems: 'center',
  },
  currentRankTitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 8,
  },
  currentRankContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  currentRankPosition: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  currentRankRating: {
    fontSize: 16,
    color: '#64748b',
  },
  playerCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentUserCard: {
    backgroundColor: '#f0f9ff',
    borderWidth: 2,
    borderColor: '#000000ff',
  },
  rankContainer: {
    width: 50,
    alignItems: 'center',
  },
  rankIcon: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  playerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  playerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  currentUserText: {
    color: '#000000ff',
  },
  statsRow: {
    marginBottom: 4,
  },
  statText: {
    fontSize: 14,
    color: '#64748b',
  },
  tierText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  ratingContainer: {
    alignItems: 'center',
  },
  rating: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  ratingLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 20,
    textAlign: 'center',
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
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  newMatchButton: {
    backgroundColor: '#000000ff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  newMatchButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
