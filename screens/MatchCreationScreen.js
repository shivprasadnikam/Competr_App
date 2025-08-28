import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, TouchableHighlight, Modal, Animated, ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import ApiService from '../services/ApiService';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export default function MatchCreationScreen({ navigation }) {
  const [matchType, setMatchType] = useState('SINGLES');
  const [scoreTarget, setScoreTarget] = useState(21); // 21 or 11 points
  const [playersSelected, setPlayersSelected] = useState({
    player1: null, player2: null, player3: null, player4: null,
  });
  const [searches, setSearches] = useState({
    player1: '', player2: '', player3: '', player4: '',
  });
  const [visibleLists, setVisibleLists] = useState({
    player1: false, player2: false, player3: false, player4: false,
  });
  const [playersLists, setPlayersLists] = useState({
    player1: [],
    player2: [],
    player3: [],
    player4: [],
  });
  
  // Modal states
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [matchData, setMatchData] = useState(null);
  const [pulseAnim] = useState(new Animated.Value(1));

  const debouncedSearches = {
    player1: useDebounce(searches.player1, 500),
    player2: useDebounce(searches.player2, 500),
    player3: useDebounce(searches.player3, 500),
    player4: useDebounce(searches.player4, 500),
  };

  useEffect(() => {
    Object.entries(debouncedSearches).forEach(async ([key, value]) => {
      if (visibleLists[key] && value.trim()) {
        console.log(`[MatchCreation] Searching players for ${key}: "${value}"`);
        try {
          const data = await ApiService.fetchPlayers(value);
          console.log(`[MatchCreation] Found ${data.length} players for ${key}:`, data);
          setPlayersLists(prev => {
            const prevData = prev[key] || [];
            const isSame = prevData.length === data.length && prevData.every((v, i) => v === data[i]);
            if (!isSame) {
              console.log(`[MatchCreation] Updating player list for ${key}`);
              return { ...prev, [key]: data };
            }
            return prev;
          });
        } catch (error) {
          console.error(`[MatchCreation] Error fetching players for ${key}:`, error);
          setPlayersLists(prev => (prev[key]?.length ? { ...prev, [key]: [] } : prev));
        }
      }
    });
  }, [debouncedSearches, visibleLists]);

  const selectPlayer = (key, playerName) => {
    console.log(`[MatchCreation] Player selected for ${key}: "${playerName}"`);
    setPlayersSelected(prev => ({ ...prev, [key]: playerName }));
    setSearches(prev => ({ ...prev, [key]: playerName }));
    setVisibleLists(prev => ({ ...prev, [key]: false }));
  };

  const onChangeSearch = (key, text) => {
    console.log(`[MatchCreation] Search text changed for ${key}: "${text}"`);
    setSearches(prev => ({ ...prev, [key]: text }));
    setVisibleLists(prev => ({ ...prev, [key]: true }));
  };

  // Pulse animation for modals
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const validatePlayers = () => {
    const players = Object.values(playersSelected).filter(Boolean);
    const uniquePlayers = new Set(players);
    console.log(`[MatchCreation] Validating players:`, players);
    console.log(`[MatchCreation] Unique players count: ${uniquePlayers.size}, Total players: ${players.length}`);
    
    if (players.length !== uniquePlayers.size) {
      console.warn(`[MatchCreation] Validation failed: Duplicate players detected`);
      setErrorMessage('Players must be unique');
      setShowErrorModal(true);
      return false;
    }
    console.log(`[MatchCreation] Player validation passed`);
    return true;
  };

  // Serves per turn based on score target
  const servesPerTurn = scoreTarget === 21 ? 5 : 2;

  const requiredPlayersCount = matchType === 'SINGLES' ? 2 : 4;

  const startMatch = async () => {
    console.log(`[MatchCreation] Starting match creation process...`);
    console.log(`[MatchCreation] Current state:`, {
      matchType,
      scoreTarget,
      servesPerTurn,
      playersSelected
    });
    
    const selectedPlayers = Object.values(playersSelected).filter(Boolean);
    console.log(`[MatchCreation] Selected players:`, selectedPlayers);
    console.log(`[MatchCreation] Required players: ${requiredPlayersCount}, Selected: ${selectedPlayers.length}`);
    
    if (selectedPlayers.length !== requiredPlayersCount) {
      console.warn(`[MatchCreation] Insufficient players selected`);
      setErrorMessage(`Please select ${requiredPlayersCount} players`);
      setShowErrorModal(true);
      return;
    }
    
    if (!validatePlayers()) {
      console.warn(`[MatchCreation] Player validation failed`);
      return;
    }

    try {
      console.log(`[MatchCreation] Calling API to create match...`);
      const matchResponse = await ApiService.createMatch(selectedPlayers, matchType);
      console.log(`[MatchCreation] Match creation API response:`, matchResponse);
      
      const matchId = matchResponse.matchId || matchResponse.id;
      console.log(`[MatchCreation] Extracted match ID: ${matchId}`);
      
      // Prepare match data for success modal
      const createdMatchData = {
        players: selectedPlayers,
        matchType,
        scoreTarget,
        servesPerTurn,
        matchId, // Handle different response formats
      };
      
      console.log(`[MatchCreation] Created match data:`, createdMatchData);
      setMatchData(createdMatchData);
      setShowSuccessModal(true);
      console.log(`[MatchCreation] Match created successfully!`);
    } catch (error) {
      console.error(`[MatchCreation] Failed to create match:`, error);
      console.error(`[MatchCreation] Error details:`, {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      setErrorMessage('Failed to create match. Please try again.');
      setShowErrorModal(true);
    }
  };

  const navigateToMatch = () => {
    console.log(`[MatchCreation] Navigating to match screen with data:`, matchData);
    setShowSuccessModal(false);
    navigation.navigate('Match', matchData);
  };

  const playerKeys = matchType === 'SINGLES'
    ? ['player1', 'player2']
    : ['player1', 'player2', 'player3', 'player4'];

  const renderPlayerInput = (key) => (
    <View key={key}>
      <Text style={styles.label}>{key.replace('player', 'Player ')}</Text>
      <TextInput
        style={styles.input}
        placeholder={`Select ${key.replace('player', 'Player ')}`}
        placeholderTextColor="#AAA"
        value={searches[key]}
        onFocus={() => setVisibleLists(prev => ({ ...prev, [key]: true }))}
        onChangeText={(text) => onChangeSearch(key, text)}
      />
      {visibleLists[key] && playersLists[key].length > 0 && (
        <FlatList
          style={styles.list}
          data={playersLists[key]}
          keyExtractor={(item, index) => item + index}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <TouchableHighlight
              underlayColor="#444"
              onPress={() => selectPlayer(key, item)}
              style={styles.listItem}
            >
              <Text style={styles.listItemText}>{item}</Text>
            </TouchableHighlight>
          )}
        />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Create Match</Text>

        <Text style={styles.subTitle}>Select Match Type</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={matchType}
            onValueChange={(value) => {
              console.log(`[MatchCreation] Match type changed from ${matchType} to ${value}`);
              setMatchType(value);
              console.log(`[MatchCreation] Resetting all player selections due to match type change`);
              setPlayersSelected({
                player1: null,
                player2: null,
                player3: null,
                player4: null,
              });
              setSearches({
                player1: '',
                player2: '',
                player3: '',
                player4: '',
              });
              setVisibleLists({
                player1: false,
                player2: false,
                player3: false,
                player4: false,
              });
              setPlayersLists({
                player1: [],
                player2: [],
                player3: [],
                player4: [],
              });
            }}
            dropdownIconColor="#FFF"
            itemStyle={{ fontSize: 20, color: '#FFF' }}
            style={styles.picker}
          >
            <Picker.Item label="Singles" value="SINGLES" />
            <Picker.Item label="Doubles" value="DOUBLES" />
          </Picker>
        </View>

        <Text style={styles.subTitle}>Select Points to Win</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={scoreTarget}
            onValueChange={(value) => {
              console.log(`[MatchCreation] Score target changed from ${scoreTarget} to ${value}`);
              setScoreTarget(value);
            }}
            dropdownIconColor="#FFF"
            itemStyle={{ fontSize: 20, color: '#FFF' }}
            style={styles.picker}
          >
            <Picker.Item label="21 Points" value={21} />
            <Picker.Item label="11 Points" value={11} />
          </Picker>
        </View>

        {playerKeys.map(renderPlayerInput)}

        <TouchableOpacity style={styles.btn} onPress={startMatch}>
          <Text style={styles.btnText}>Start Match</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.successCard, { transform: [{ scale: pulseAnim }] }]}>
            {/* Success Icon */}
            <View style={styles.successHeader}>
              <Text style={styles.successIcon}>🏓</Text>
              <Text style={styles.successTitle}>Match Created!</Text>
              <Text style={styles.successSubtitle}>Ready to start playing</Text>
            </View>

            {/* Match Details */}
            <View style={styles.matchDetailsCard}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Match Type:</Text>
                <Text style={styles.detailValue}>{matchData?.matchType}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Target Score:</Text>
                <Text style={styles.detailValue}>{matchData?.scoreTarget} points</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Players:</Text>
                <Text style={styles.detailValue}>{matchData?.players?.length || 0}</Text>
              </View>
            </View>

            {/* Players List */}
            <View style={styles.playersSection}>
              <Text style={styles.playersTitle}>Players</Text>
              {matchData?.players?.map((player, index) => (
                <View key={index} style={styles.playerItem}>
                  <Text style={styles.playerNumber}>{index + 1}</Text>
                  <Text style={styles.playerNameText}>{player}</Text>
                </View>
              ))}
            </View>

            {/* Action Buttons */}
            <View style={styles.successActions}>
              <TouchableOpacity
                style={[styles.successBtn, styles.startBtn]}
                onPress={navigateToMatch}
                activeOpacity={0.8}
              >
                <Text style={styles.successBtnText}>🚀 Start Playing</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.successBtn, styles.laterBtn]}
                onPress={() => {
                  setShowSuccessModal(false);
                  navigation.navigate('Home');
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.successBtnText, { color: '#64748b' }]}>🏠 Back to Home</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.errorCard}>
            <View style={styles.errorHeader}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorTitle}>Oops!</Text>
              <Text style={styles.errorMessage}>{errorMessage}</Text>
            </View>

            <TouchableOpacity
              style={styles.errorBtn}
              onPress={() => setShowErrorModal(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.errorBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  scrollContainer: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 24, alignSelf: 'center' },
  subTitle: { color: '#FFF', fontSize: 16, marginBottom: 8 },
  pickerContainer: { backgroundColor: '#111', borderRadius: 8, marginBottom: 16 },
  picker: { height: 50, color: '#FFF' },
  label: { color: '#FFF', fontSize: 16, marginTop: 12 },
  input: { backgroundColor: '#111', color: '#FFF', padding: 12, borderRadius: 8, marginVertical: 8 },
  list: { maxHeight: 150, backgroundColor: '#111', borderRadius: 8 },
  listItem: { padding: 12, borderBottomColor: '#222', borderBottomWidth: 1 },
  listItemText: { color: '#FFF' },
  btn: { backgroundColor: '#FFF', paddingVertical: 15, borderRadius: 10, marginTop: 32, alignItems: 'center' },
  btnText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  
  // Success Modal Styles
  successCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 4,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  matchDetailsCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '700',
  },
  playersSection: {
    marginBottom: 24,
  },
  playersTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  playerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  playerNumber: {
    fontSize: 16,
    fontWeight: '900',
    color: '#000000ff',
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  playerNameText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  successActions: {
    gap: 12,
  },
  successBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startBtn: {
    backgroundColor: '#000000ff',
  },
  laterBtn: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  successBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  
  // Error Modal Styles
  errorCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 350,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  errorHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  errorIcon: {
    fontSize: 50,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  errorBtn: {
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  errorBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
