// services/ApiService.js

import axios from 'axios';

const API_BASE_URL = 'http://your-backend-url:8080/api';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Dummy login for now
  async login(username, password) {
    // Mock response to simulate backend validation
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (username === 'admin' && password === 'password') {
          resolve({ token: 'dummy-jwt-token', username });
        } else {
          reject({ message: 'Invalid credentials' });
        }
      }, 800); // Simulate network delay
    });
    // For real API, use:
    // const response = await this.client.post('/auth/login', { username, password });
    // return response.data;
  }

  async createMatch(matchData) {
    const response = await this.client.post('/matches', matchData);
    return response.data;
  }

  async updateScore(matchId, scoreUpdate) {
    const response = await this.client.put(`/matches/${matchId}/score`, scoreUpdate);
    return response.data;
  }

  // Add other API calls as needed
}

export default new ApiService();
