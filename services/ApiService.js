import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.1.3:8082/api';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Attach token to every request if present
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
    // Handle 401 responses globally
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response && error.response.status === 401) {
          await this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  // Login method: sends mobile,password, stores token if successful
  async login(mobile, password) {
    try {
      console.log('Payload sent to backend:', { mobile, password });
      const response = await this.client.post('/users/login', { mobile, password });
      console.log('Login response:', response.data);

      const { token, userId, status, errorMessage ,userName} = response.data;
      if (token) {
        await AsyncStorage.setItem('authToken', token);
      }
      if(userName){
        await AsyncStorage.setItem('userName', userName);
      }
      return { token, userId, status, errorMessage ,userName};
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Logout method: clears stored token
  async logout() {
    await AsyncStorage.removeItem('authToken');
  }

async registerUser(phoneNumber, password, userName) {
  try {
    console.log('Payload sent to backend:', { phoneNumber, password, userName });

    // 👇 Call your backend registration API (change endpoint if needed)
    const response = await this.client.post('users/register', { 
      phoneNumber, 
      password, 
      userName 
    });

    console.log('Register response:', response.data);

    const { token, userId, status, errorMessage, userName: returnedName } = response.data;

    if (token) {
      await AsyncStorage.setItem('authToken', token);
    }

    if (returnedName) {
      await AsyncStorage.setItem('userName', returnedName);
    }

    return { token, userId, status, errorMessage, userName: returnedName };

  } catch (error) {
    console.error('Register error:', error.response?.data || error.message || error);
    throw error;
  }
}



  async getProfile(userName) {
  try {
    console.log('Fetching profile for userName:', userName);
    const response = await this.client.post(`/profiles/userName`, { userName });
    return response.data;
  } catch (error) {
    console.error('Fetch profile error:', error);
    throw error;
  }
}



}

export default new ApiService();
