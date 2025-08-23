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
  }

   // Login and store token
  async login(mobile, password) {
    console.log('Payload sent to backend:', { mobile, password });
    const response = await this.client.post('/users/login', { mobile, password });
    console.log('Login response:', response.data); 
    const { token, userId, status, errorMessage } = response.data;
    if (token) {
      await AsyncStorage.setItem('authToken', token);
    }
    // Return all relevant fields from backend
    return { token, userId, status, errorMessage };
  }


  // Add additional API methods here, token will be sent automatically
}

export default new ApiService();
