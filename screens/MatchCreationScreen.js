// screens/MatchCreationScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Picker } from 'react-native';

export default function MatchCreationScreen({ navigation }) {
  const [player1, setPlayer1] = useState('');
  const [player2, setPlayer2] = useState('');
  const [matchFormat, setMatchFormat] = useState('BEST_OF_3');

  const startMatch = () => {
    if (!player1.trim() || !player2.trim()) {
      alert('Please enter both player names');
      return;
    }
    // Normally, API call to create match happens here
    alert(`Match created: ${player1} vs ${player2} (${matchFormat})`);
    // Navigate to scoring or back
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Match</Text>
      <TextInput
        style={styles.input}
        placeholder="Player 1 Name"
        placeholderTextColor="#AAA"
        value={player1}
        onChangeText={setPlayer1}
      />
      <TextInput
        style={styles.input}
        placeholder="Player 2 Name"
        placeholderTextColor="#AAA"
        value={player2}
        onChangeText={setPlayer2}
      />
      <Text style={styles.subTitle}>Select Match Format</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={matchFormat}
          style={styles.picker}
          onValueChange={(itemValue) => setMatchFormat(itemValue)}
          dropdownIconColor="#FF0000"
        >
          <Picker.Item label="Best of 3" value="BEST_OF_3" />
          <Picker.Item label="Best of 5" value="BEST_OF_5" />
          <Picker.Item label="Best of 7" value="BEST_OF_7" />
        </Picker>
      </View>
      <TouchableOpacity style={styles.btnRed} onPress={startMatch}>
        <Text style={styles.btnText}>Start Match</Text>
      </TouchableOpacity>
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
    marginBottom: 24,
    alignSelf: 'center',
  },
  subTitle: {
    color: '#E0E0E0',
    fontSize: 16,
    marginTop: 32,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#222',
    color: '#FFF',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  pickerContainer: {
    backgroundColor: '#222',
    borderRadius: 8,
  },
  picker: {
    height: 50,
    color: '#FFF',
  },
  btnRed: {
    backgroundColor: '#D32F2F',
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 32,
    alignItems: 'center',
  },
  btnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
