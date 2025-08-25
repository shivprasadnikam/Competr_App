// screens/ChallengeScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl, TextInput, Modal } from 'react-native';
import ApiService from '../services/ApiService';

export default function ChallengeScreen({ navigation }) {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('ALL'); // ALL, SENT, RECEIVED
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [challengeTarget, setChallengeTarget] = useState('');
  const [challengeMessage, setChallengeMessage] = useState('');
  const [matchType, setMatchType] = useState('SINGLES');

  useEffect(() => {
    loadChallenges();
  }, [filter]);

  const loadChallenges = async () => {
    setLoading(true);
    try {
      let data;
      switch (filter) {
        case 'SENT':
          data = await ApiService.getSentChallenges();
          break;
        case 'RECEIVED':
          data = await ApiService.getReceivedChallenges();
          break;
        default:
          data = await ApiService.getChallenges();
      }
      setChallenges(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChallenges();
    setRefreshing(false);
  };

  const respondToChallenge = async (challengeId, accepted) => {
    try {
      const response = accepted ? 'ACCEPTED' : 'DECLINED';
      await ApiService.respondToChallenge(challengeId, response);
      
      // Update local state
      setChallenges(challenges.map(ch =>
        ch.id === challengeId ? {...ch, status: response} : ch
      ));
      
      Alert.alert(
        'Challenge Response',
        `Challenge ${accepted ? 'accepted' : 'declined'} successfully!`,
        accepted ? [
          { text: 'Start Match', onPress: () => startMatchFromChallenge(challengeId) },
          { text: 'OK' }
        ] : [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to respond to challenge');
    }
  };

  const startMatchFromChallenge = (challengeId) => {
    const challenge = challenges.find(ch => ch.id === challengeId);
    if (challenge) {
      navigation.navigate('Match', {
        players: [challenge.from, challenge.to],
        matchType: challenge.matchType || 'SINGLES',
        scoreTarget: challenge.scoreTarget || 11,
        challengeId: challengeId
      });
    }
  };

  const createChallenge = async () => {
    if (!challengeTarget.trim()) {
      Alert.alert('Error', 'Please enter a player name');
      return;
    }

    try {
      const challengeData = {
        targetPlayer: challengeTarget,
        message: challengeMessage || 'Let\'s play a match!',
        matchType: matchType,
        scoreTarget: 11
      };
      
      await ApiService.createChallenge(challengeData);
      Alert.alert('Success', 'Challenge sent successfully!');
      
      // Reset form and close modal
      setChallengeTarget('');
      setChallengeMessage('');
      setShowCreateModal(false);
      
      // Refresh challenges
      loadChallenges();
    } catch (error) {
      Alert.alert('Error', 'Failed to send challenge');
    }
  };

  const cancelChallenge = async (challengeId) => {
    Alert.alert(
      'Cancel Challenge',
      'Are you sure you want to cancel this challenge?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              await ApiService.cancelChallenge(challengeId);
              setChallenges(challenges.filter(ch => ch.id !== challengeId));
              Alert.alert('Success', 'Challenge cancelled');
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel challenge');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return '#FFA500';
      case 'ACCEPTED': return '#4CAF50';
      case 'DECLINED': return '#F44336';
      case 'CANCELLED': return '#9E9E9E';
      default: return '#E0E0E0';
    }
  };

  const renderFilterButton = (filterType, label) => (
    <TouchableOpacity
      style={[styles.filterBtn, filter === filterType && styles.activeFilterBtn]}
      onPress={() => setFilter(filterType)}
    >
      <Text style={[styles.filterBtnText, filter === filterType && styles.activeFilterBtnText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Challenges</Text>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => setShowCreateModal(true)}
        >
          <Text style={styles.createBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {renderFilterButton('ALL', 'All')}
        {renderFilterButton('RECEIVED', 'Received')}
        {renderFilterButton('SENT', 'Sent')}
      </View>

      <FlatList
        data={challenges}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" />
        }
        renderItem={({ item }) => (
          <View style={styles.challengeContainer}>
            <View style={styles.challengeHeader}>
              <Text style={styles.challengeText}>
                {item.fromCurrentUser ? `You → ${item.to}` : `${item.from} → You`}
              </Text>
              <Text style={[styles.status, { color: getStatusColor(item.status) }]}>
                {item.status}
              </Text>
            </View>
            
            {item.message && (
              <Text style={styles.messageText}>"{item.message}"</Text>
            )}
            
            <View style={styles.challengeDetails}>
              <Text style={styles.detailText}>Type: {item.matchType || 'SINGLES'}</Text>
              <Text style={styles.detailText}>Target: {item.scoreTarget || 11} points</Text>
            </View>

            {/* Action buttons based on status and ownership */}
            <View style={styles.actions}>
              {item.status === 'PENDING' && !item.fromCurrentUser && (
                <>
                  <TouchableOpacity
                    style={[styles.btn, styles.acceptBtn]}
                    onPress={() => respondToChallenge(item.id, true)}
                  >
                    <Text style={styles.btnText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.declineBtn]}
                    onPress={() => respondToChallenge(item.id, false)}
                  >
                    <Text style={[styles.btnText, { color: '#64748b' }]}>Decline</Text>
                  </TouchableOpacity>
                </>
              )}
              
              {item.status === 'PENDING' && item.fromCurrentUser && (
                <TouchableOpacity
                  style={[styles.btn, styles.cancelBtn]}
                  onPress={() => cancelChallenge(item.id)}
                >
                  <Text style={[styles.btnText, { color: '#64748b' }]}>Cancel</Text>
                </TouchableOpacity>
              )}
              
              {item.status === 'ACCEPTED' && (
                <TouchableOpacity
                  style={[styles.btn, styles.playBtn]}
                  onPress={() => startMatchFromChallenge(item.id)}
                >
                  <Text style={styles.btnText}>Play Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No challenges found</Text>
            <Text style={styles.emptySubtext}>Create a new challenge to get started!</Text>
          </View>
        }
      />

      {/* Create Challenge Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Create Challenge</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Player name"
              placeholderTextColor="#AAA"
              value={challengeTarget}
              onChangeText={setChallengeTarget}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Message (optional)"
              placeholderTextColor="#AAA"
              value={challengeMessage}
              onChangeText={setChallengeMessage}
              multiline
            />
            
            <View style={styles.matchTypeContainer}>
              <TouchableOpacity
                style={[styles.matchTypeBtn, matchType === 'SINGLES' && styles.activeMatchType]}
                onPress={() => setMatchType('SINGLES')}
              >
                <Text style={[styles.matchTypeText, matchType === 'SINGLES' && { color: '#ffffff' }]}>Singles</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.matchTypeBtn, matchType === 'DOUBLES' && styles.activeMatchType]}
                onPress={() => setMatchType('DOUBLES')}
              >
                <Text style={[styles.matchTypeText, matchType === 'DOUBLES' && { color: '#ffffff' }]}>Doubles</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelModalBtn]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={[styles.modalBtnText, { color: '#64748b' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.createModalBtn]}
                onPress={createChallenge}
              >
                <Text style={[styles.modalBtnText, { color: '#ffffff' }]}>Send Challenge</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    color: '#1e293b',
    fontWeight: 'bold',
  },
  createBtn: {
    backgroundColor: '#000000ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  createBtnText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  activeFilterBtn: {
    backgroundColor: '#111211ff',
    borderColor: '#111211ff',
  },
  filterBtnText: {
    color: '#64748b',
    fontWeight: '600',
  },
  activeFilterBtnText: {
    color: '#ffffff',
  },
  challengeContainer: {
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
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeText: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '600',
  },
  status: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  messageText: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  challengeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 12,
    color: '#64748b',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  btn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  acceptBtn: {
    backgroundColor: '#111211ff',
  },
  declineBtn: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  cancelBtn: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  playBtn: {
    backgroundColor: '#000000ff',
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#64748b',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    color: '#1e293b',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#f8fafc',
    color: '#1e293b',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  matchTypeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 8,
  },
  matchTypeBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  activeMatchType: {
    backgroundColor: '#111211ff',
    borderColor: '#111211ff',
  },
  matchTypeText: {
    color: '#64748b',
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelModalBtn: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  createModalBtn: {
    backgroundColor: '#000000ff',
  },
  modalBtnText: {
    color: '#1e293b',
    fontWeight: '600',
    fontSize: 16,
  },
});
