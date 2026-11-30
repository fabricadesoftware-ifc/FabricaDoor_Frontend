import api from '@/plugin/axios'

class UsersService {
  async getUsers() {
    try {
      const response = await api.get('user/users')
      return response.data
    } catch (error) {
      return error
    }
  }

  async createUsers(data) {
    try {
      const response = await api.post('user/users', data)
      return response.data
    } catch (error) {
      return error
    }
  }

  async updateUser(data) {
    try {
      const response = await api.put(`user/users/${data.id}`, data)
      return response.data
    } catch (error) {
      return error
    }
  }

  // Estes dois lançam erro (o perfil mostra a mensagem certa).
  async getUser(id) {
    const response = await api.get(`user/users/${id}`)
    return response.data
  }

  async setBirthday(id, birthday) {
    const response = await api.put(`user/users/${id}/birthday`, { birthday })
    return response.data
  }

  async deleteUsers(id) {
    try {
      const response = await api.delete(`user/users/${id}`)
      return response.data
    } catch (error) {
      return error
    }
  }
}

export default new UsersService()
