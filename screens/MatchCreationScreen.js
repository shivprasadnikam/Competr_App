import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, TouchableHighlight,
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

  const debouncedSearches = {
    player1: useDebounce(searches.player1, 500),
    player2: useDebounce(searches.player2, 500),
    player3: useDebounce(searches.player3, 500),
    player4: useDebounce(searches.player4, 500),
  };

  useEffect(() => {
    Object.entries(debouncedSearches).forEach(async ([key, value]) => {
      if (visibleLists[key] && value.trim()) {
        try {
          const data = await ApiService.fetchPlayers(value);
          setPlayersLists(prev => {
            const prevData = prev[key] || [];
            const isSame = prevData.length === data.length && prevData.every((v, i) => v === data[i]);
            if (!isSame) {
              return { ...prev, [key]: data };
            }
            return prev;
          });
        } catch {
          setPlayersLists(prev => (prev[key]?.length ? { ...prev, [key]: [] } : prev));
        }
      }
    });
  }, [debouncedSearches, visibleLists]);

  const selectPlayer = (key, playerName) => {
    setPlayersSelected(prev => ({ ...prev, [key]: playerName }));
    setSearches(prev => ({ ...prev, [key]: playerName }));
    setVisibleLists(prev => ({ ...prev, [key]: false }));
  };

  const onChangeSearch = (key, text) => {
    setSearches(prev => ({ ...prev, [key]: text }));
    setVisibleLists(prev => ({ ...prev, [key]: true }));
  };

  const validatePlayers = () => {
    const players = Object.values(playersSelected).filter(Boolean);
    const uniquePlayers = new Set(players);
    if (players.length !== uniquePlayers.size) {
      alert('Players must be unique');
      return false;
    }
    return true;
  };

  // Serves per turn based on score target
  const servesPerTurn = scoreTarget === 21 ? 5 : 2;

  const requiredPlayersCount = matchType === 'SINGLES' ? 2 : 4;

  const startMatch = async () => {
    const selectedPlayers = Object.values(playersSelected).filter(Boolean);
    if (selectedPlayers.length !== requiredPlayersCount) {
      alert(`Please select ${requiredPlayersCount} players`);
      return;
    }
    if (!validatePlayers()) return;

    try {
      await ApiService.createMatch(selectedPlayers, matchType);
      alert('Match created successfully!');
      navigation.navigate('Match', {
        players: selectedPlayers,
        matchType,
        scoreTarget,
        servesPerTurn,
      });
    } catch {
      alert('Failed to create match');
    }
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
      <Text style={styles.title}>Create Match</Text>

      <Text style={styles.subTitle}>Select Match Type</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={matchType}
          onValueChange={(value) => {
            setMatchType(value);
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
          onValueChange={(value) => setScoreTarget(value)}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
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
});
