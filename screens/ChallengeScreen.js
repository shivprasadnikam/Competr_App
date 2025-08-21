// screens/ChallengeScreen.js
import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet} from 'react-native';

const dummyChallenges = [
  { id: 'ch1', from: 'Alice', to: 'You', status: 'Pending' },
  { id: 'ch2', from: 'You', to: 'Bob', status: 'Accepted' },
];

export default function ChallengeScreen() {
  const [challenges, setChallenges] = useState(dummyChallenges);

  const respondToChallenge = (id, accepted) => {
    setChallenges(challenges.map(ch =>
      ch.id === id ? {...ch, status: accepted ? 'Accepted' : 'Declined'} : ch
    ));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Challenges</Text>
      <FlatList
        data={challenges}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.challengeContainer}>
            <Text style={styles.challengeText}>
              {item.from === 'You' ? `You challenged ${item.to}` : `${item.from} challenged you`}
            </Text>
            <Text style={styles.status}>{item.status}</Text>
            {item.status === 'Pending' && item.to === 'You' && (
              <View style={styles.actions}>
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
                  <Text style={styles.btnText}>Decline</Text>
                </TouchableOpacity>
              </View>
            )}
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
    color: '#FF0000',
    marginBottom: 16,
    fontWeight: 'bold',
    alignSelf: 'center',
  },
  challengeContainer: {
    backgroundColor: '#222',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  challengeText: {
    fontSize: 16,
    color: '#FFF',
  },
  status: {
    color: '#E0E0E0',
    fontWeight: 'bold',
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'flex-end',
  },
  btn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginLeft: 10,
  },
  acceptBtn: {
    backgroundColor: '#D32F2F',
  },
  declineBtn: {
    backgroundColor: '#444',
  },
  btnText: {
    color: '#FFF',
    fontWeight: '600',
  },
});
