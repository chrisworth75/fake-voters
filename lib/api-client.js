const axios = require('axios');

class VoteApiClient {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
        this.client = axios.create({
            baseURL: baseUrl,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    async registerUser(username) {
        try {
            const response = await this.client.post('/users/register', { username });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.message
            };
        }
    }

    async loginUser(username) {
        try {
            const response = await this.client.post('/users/login', { username });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.message
            };
        }
    }

    async getAllPolls() {
        try {
            const response = await this.client.get('/polls');
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.message
            };
        }
    }

    async castVote(userId, pollId, optionId) {
        try {
            const response = await this.client.post('/votes', {
                userId,
                pollId,
                optionId
            });
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.message
            };
        }
    }

    async getPollResults(pollId) {
        try {
            const response = await this.client.get(`/votes/results/${pollId}`);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.message
            };
        }
    }

    async getUserVote(userId, pollId) {
        try {
            const response = await this.client.get(`/votes/user/${userId}/poll/${pollId}`);
            return { success: true, data: response.data };
        } catch (error) {
            if (error.response?.status === 404) {
                return { success: true, data: null };
            }
            return {
                success: false,
                error: error.response?.data?.error || error.message
            };
        }
    }
}

module.exports = VoteApiClient;
