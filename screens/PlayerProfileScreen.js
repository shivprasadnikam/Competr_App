// screens/PlayerProfileScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import ApiService from '../services/ApiService';  
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function PlayerProfileScreen() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userName = await AsyncStorage.getItem('userName');
        console.log('Fetching profile for userName:', userName);
        const data = await ApiService.getProfile(userName);
        setProfile(data);
      } catch (error) {
        Alert.alert('Error', 'Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#161616" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Unable to load profile.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
    
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{profile.userName.charAt(0)}</Text>
      </View>

      <Text style={styles.name}>{profile.userName}</Text>
      <Text style={styles.tier}>{profile.tier} Tier</Text>
      <Text style={styles.rating}>Rating: {profile.rating}</Text>

      <View style={styles.stats}>
        <Text style={styles.statText}>Matches Played: {profile.matchesPlayed}</Text>
        <Text style={styles.statText}>Win Rate: {profile.winRate}%</Text>
      </View>
    </View>
  );
}

// Placeholder for userId retrieval, customize as needed
async function getUserIdSomehow() {
  // For example, from AsyncStorage or context
  // c
  return '12345'; // hardcoded example
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 24,
  },
  avatar: {
    backgroundColor: '#161616',
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 50,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 26,
    color: '#111',
    fontWeight: '600',
  },
  tier: {
    color: '#555',
    fontSize: 18,
    marginVertical: 8,
  },
  rating: {
    color: '#161616',
    fontSize: 22,
    fontWeight: 'bold',
  },
  stats: {
    marginTop: 32,
  },
  statText: {
    color: '#777',
    fontSize: 16,
    marginBottom: 8,
  },
});
