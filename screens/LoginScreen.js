import React, { useState } from 'react';
import ApiService from '../services/ApiService'; 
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
export default function LoginScreen({ navigation }) {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);
const onLogin = async () => {
  if (!mobile.trim() || !password.trim()) {
    alert('Please enter both mobile number and password.');
    return;
  }
  try {
    setLoading(true);
    console.log('Calling ApiService.login...');
    const response = await ApiService.login(mobile, password);
    setLoading(false);
    if (response.token) {
      navigation.replace('Home'); 
      console.log('Login successful, userId:', response.userId);
    } else {
      alert('Invalid credentials.');
    }
  } catch (error) {
    setLoading(false);
    alert('Login failed. Please try again.');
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
          <Text style={styles.title}>Login</Text>

          <Text style={styles.label}>Enter your mobile number</Text>
          <View style={styles.inputRow}>
            <Text style={styles.countryCode}>+91</Text>
            <TextInput
              style={styles.inputF}
              keyboardType="phone-pad"
              placeholder="1712345678"
              placeholderTextColor="#aaa"
              value={mobile}
              onChangeText={setMobile}
              maxLength={10}
            />
            {mobile.length === 10 && <Text style={styles.tickMark}>✔</Text>}
          </View>

          <Text style={styles.label}>Enter your password</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputF}
              placeholder="***********"
              placeholderTextColor="#aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={secure}
            />
            <TouchableOpacity onPress={() => setSecure((s) => !s)}>
              <Text style={styles.eye}>{secure ? '👁' : '👁‍🗨'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgotTouch}
            onPress={() => alert('Redirect to forgot password screen')}
          >
            <Text style={styles.forgot}>forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={onLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Logging in...' : 'Login'}
            </Text>
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={styles.bottomText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('RegisterUser')}>
              <Text style={styles.signUp}>Sign Up</Text>
            </TouchableOpacity>
          </View>

          {/* Removed OAuth buttons and guest login */}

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
    borderRadius: 0,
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
  tickMark: {
    fontSize: 17,
    color: '#47b97c',
    marginLeft: 6,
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
  forgotTouch: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  forgot: {
    color: '#444',
    fontSize: 13,
    opacity: 0.66,
    textAlign: 'right',
    marginTop: -10,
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
