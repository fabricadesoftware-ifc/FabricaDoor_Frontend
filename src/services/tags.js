import api from '@/plugin/axios'

class TagsService {
  async getTags() {
    try {
      const response = await api.get('tags/')
      return response.data
    } catch (error) {
      return error
    }
  }

  async updateTags(id, data) {
    try {
      const response = await api.put(`tags/${id}/`, data)
      return response.data
    } catch (error) {
      return error
    }
  }

  async deleteTags(id) {
    const response = await api.delete(`tags/${id}/`)
    return response.data
  }

  async verifyTag(id) {
    const response = await api.put(`tags/update/${Number(id)}`)
    return response.data
  }

  async assignTag(data) {
    const response = await api.post('tags/assign/', data)
    return response.data
  }

  async unassignTag({ rfid, userId }) {
    const response = await api.post('tags/desassign', { rfid, userId })
    return response.data
  }
}

export default new TagsService()
