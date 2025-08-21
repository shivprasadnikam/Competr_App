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

  async createMatch(matchData) {
    const response = await this.client.post('/matches', matchData);
    return response.data;
  }

  async updateScore(matchId, scoreUpdate) {
    const response = await this.client.put(`/matches/${matchId}/score`, scoreUpdate);
    return response.data;
  }

  // Add more API calls as needed
}

export default new ApiService();
