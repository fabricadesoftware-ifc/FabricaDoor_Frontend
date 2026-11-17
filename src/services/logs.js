import api from '@/plugin/axios'

class LogsService {
  async getLogs({ page = 1, limit = 20 } = {}) {
    const response = await api.get('logs/', {
      params: { page, limit }
    })
    return response.data
  }

  async getTodayCount() {
    const response = await api.get('logs/today')
    return response.data
  }

  async getUserLogs(userId, limit = 50) {
    const response = await api.get(`logs/logs/user/${userId}`, { params: { limit } })
    return response.data
  }

  async getUserAccessSummary(userId) {
    const response = await api.get(`logs/user/${userId}/summary`)
    return response.data
  }
}

export default new LogsService()
