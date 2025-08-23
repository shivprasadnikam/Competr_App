// screens/RegisterScreen.js

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import ApiService from '../services/ApiService';
export default function RegisterScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [securePassword, setSecurePassword] = useState(true);
  const [secureConfirm, setSecureConfirm] = useState(true);
  const [loading, setLoading] = useState(false);

const onRegister = async () => {
  if (!userName.trim() || !phoneNumber.trim() || !password.trim() || !confirmPassword.trim()) {
    alert('Please fill all fields');
    return;
  }
  if (password !== confirmPassword) {
    alert("Passwords don't match");
    return;
  }
  setLoading(true);
  try {
    const result = await ApiService.registerUser(phoneNumber, password, userName);

    setLoading(false);

    if (result.status) {
      console.log('Registration successful, userName:', result.userName);
      alert('Registered successfully!');
      navigation.replace('Login');
    } else {
      alert(result.errorMessage || 'Registration failed.');
    }
  } catch (error) {
    setLoading(false);
    alert('Error during registration. Please try again.');
    console.error('Registration error:', error);
  }
};


  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollViewContent}
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={styles.innerContainer}>
          <Text style={styles.title}>Register</Text>

          {/* 👇 New Username Field */}
          <Text style={styles.label}>Enter your username</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputF}
              placeholder="Enter Your Username"
              placeholderTextColor="#aaa"
              value={userName}
              onChangeText={setUserName}
            />
          </View>

          <Text style={styles.label}>Enter your mobile number</Text>
          <View style={styles.inputRow}>
            <Text style={styles.countryCode}>+91</Text>
            <TextInput
              style={styles.inputF}
              keyboardType="phone-pad"
              placeholder="1712345678"
              placeholderTextColor="#aaa"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              maxLength={10}
            />
          </View>

          <Text style={styles.label}>Enter your password</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputF}
              placeholder="***********"
              placeholderTextColor="#aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={securePassword}
            />
            <TouchableOpacity onPress={() => setSecurePassword(s => !s)}>
              <Text style={styles.eye}>{securePassword ? '👁' : '👁‍🗨'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Confirm your password</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputF}
              placeholder="***********"
              placeholderTextColor="#aaa"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={secureConfirm}
            />
            <TouchableOpacity onPress={() => setSecureConfirm(s => !s)}>
              <Text style={styles.eye}>{secureConfirm ? '👁' : '👁‍🗨'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={onRegister}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Registering...' : 'Register'}
            </Text>
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={styles.bottomText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.replace('Login')}>
              <Text style={styles.signUp}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 0,
  },
  innerContainer: {
    backgroundColor: '#fff',
    alignItems: 'stretch',
    paddingVertical: 24,
    paddingHorizontal: 20,
    width: '100%',
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 12,
    marginTop: 4,
  },
  label: {
    color: '#353535',
    fontSize: 14,
    marginTop: 18,
    marginBottom: 3,
  },
  inputRow: {
    flexDirection: 'row',
    backgroundColor: '#f6f6f6',
    borderRadius: 9,
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#ededed',
    minHeight: 46,
    paddingHorizontal: 8,
  },
  countryCode: {
    fontSize: 16,
    color: '#2d2d2d',
    marginLeft: 6,
    marginRight: 8,
    fontWeight: '500',
  },
  inputF: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    backgroundColor: 'transparent',
    color: '#222',
  },
  eye: {
    fontSize: 18,
    color: '#a1a1a1',
    paddingHorizontal: 8,
  },
  button: {
    backgroundColor: '#161616',
    borderRadius: 13,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: -2,
    marginBottom: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  },
  bottomText: {
    color: '#333',
    fontSize: 14,
  },
  signUp: {
    color: '#161616',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  signupRow: {
    marginVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
