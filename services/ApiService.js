import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.1.3:8082/api';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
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

    // Handle unauthorized responses globally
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

  // --- Auth APIs ---
  async login(mobile, password) {
    try {
      const response = await this.client.post('/players/login', { mobile, password });
      const { token, userId, status, errorMessage, userName } = response.data;

      if (token) await AsyncStorage.setItem('authToken', token);
      if (userName) await AsyncStorage.setItem('userName', userName);

      return { token, userId, status, errorMessage, userName };
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);
      throw error;
    }
  }

  async registerUser(phoneNumber, password, userName) {
    try {
      const response = await this.client.post('/players/register', {
        phoneNumber, password, userName,
      });

      const { token, userId, status, errorMessage, userName: returnedName } = response.data;
      if (token) await AsyncStorage.setItem('authToken', token);
      if (returnedName) await AsyncStorage.setItem('userName', returnedName);

      return { token, userId, status, errorMessage, userName: returnedName };
    } catch (error) {
      console.error('Register error:', error.response?.data || error.message);
      throw error;
    }
  }

  async logout() {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('userName');
  }

  async getProfile(userName) {
    try {
      const response = await this.client.get(`/profiles/${userName}`);
      return response.data;
    } catch (error) {
      console.error('Fetch profile error:', error.response?.data || error.message);
      throw error;
    }
  }

  // --- Player APIs ---
  async fetchPlayers(userName) {
    try {
      const response = await this.client.post('/match/findPlayer', { userName });
      return response.data; // expect array of player names
    } catch (error) {
      console.error('Fetch players error:', error.response?.data || error.message);
      throw error;
    }
  }

  // --- Match APIs ---
  async createMatch(playerIds, matchType) {
    try {
      const matchData = {
        playerIds,
        matchType,
        match_date: new Date().toISOString(), // Backend compatibility
      };
      const response = await this.client.post('/match/create', matchData);
      return response.data;
    } catch (error) {
      console.error('Create match error:', error.response?.data || error.message);
      throw error;
    }
  }

  async saveMatchResult(matchData) {
    try {
      const response = await this.client.post('/match/result', matchData);
      return response.data;
    } catch (error) {
      console.error('Save match result error:', error.response?.data || error.message);
      throw error;
    }
  }

  async getMatchHistory(playerId = null, limit = 50) {
    try {
      const params = {};
      if (playerId) params.playerId = playerId;
      if (limit) params.limit = limit;

      const response = await this.client.get('/match/history', { params });
      return response.data;
    } catch (error) {
      console.error('Get match history error:', error.response?.data || error.message);
      throw error;
    }
  }

  async updateMatchScore(matchId, scoreData) {
    try {
      const response = await this.client.put(`/match/${matchId}/score`, scoreData);
      return response.data;
    } catch (error) {
      console.error('Update match score error:', error.response?.data || error.message);
      throw error;
    }
  }

  // --- Challenge APIs ---
  async getChallenges() {
    try {
      const response = await this.client.get('/challenges');
      return response.data;
    } catch (error) {
      console.error('Get challenges error:', error.response?.data || error.message);
      throw error;
    }
  }

  async createChallenge(challengeData) {
    try {
      const response = await this.client.post('/challenges/create', challengeData);
      return response.data;
    } catch (error) {
      console.error('Create challenge error:', error.response?.data || error.message);
      throw error;
    }
  }

  async respondToChallenge(challengeId, response) {
    try {
      const apiResponse = await this.client.put(`/challenges/${challengeId}/respond`, { response });
      return apiResponse.data;
    } catch (error) {
      console.error('Respond to challenge error:', error.response?.data || error.message);
      throw error;
    }
  }

  async cancelChallenge(challengeId) {
    try {
      const response = await this.client.delete(`/challenges/${challengeId}`);
      return response.data;
    } catch (error) {
      console.error('Cancel challenge error:', error.response?.data || error.message);
      throw error;
    }
  }

  async getSentChallenges() {
    try {
      const response = await this.client.get('/challenges/sent');
      return response.data;
    } catch (error) {
      console.error('Get sent challenges error:', error.response?.data || error.message);
      throw error;
    }
  }

  async getReceivedChallenges() {
    try {
      const response = await this.client.get('/challenges/received');
      return response.data;
    } catch (error) {
      console.error('Get received challenges error:', error.response?.data || error.message);
      throw error;
    }
  }

  // --- Leaderboard APIs ---
  async getLeaderboard(limit = 50) {
    try {
      const response = await this.client.get('/leaderboard', { params: { limit } });
      return response.data;
    } catch (error) {
      console.error('Get leaderboard error:', error.response?.data || error.message);
      throw error;
    }
  }

  async getPlayerRanking(userName) {
    try {
      const response = await this.client.get(`/leaderboard/player/${userName}`);
      return response.data;
    } catch (error) {
      console.error('Get player ranking error:', error.response?.data || error.message);
      throw error;
    }
  }

  async getTopPlayers(matchType = 'ALL', limit = 10) {
    try {
      const response = await this.client.get('/leaderboard/top', {
        params: { matchType, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Get top players error:', error.response?.data || error.message);
      throw error;
    }
  }
}

export default new ApiService();
