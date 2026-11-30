import api from '@/plugin/axios'

class DoorService {
  async openDoor() {
    const response = await api.get('door/open')
    return response.data
  }

  async getSongs() {
    const response = await api.get('door/songs')
    return response.data
  }

  async playSong(id) {
    const response = await api.post(`door/songs/${encodeURIComponent(id)}/play`)
    return response.data
  }

  async stopSong() {
    const response = await api.post('door/songs/stop')
    return response.data
  }

  async getMode() {
    const response = await api.get('door/mode')
    return response.data
  }

  async setMode(mode) {
    const response = await api.post('door/mode', { mode })
    return response.data
  }

  async getFingerprintStatus() {
    const response = await api.get('door/fingerprints/status')
    return response.data
  }

  async getFingerprints() {
    const response = await api.get('door/fingerprints')
    return response.data
  }

  async enrollFingerprint({ userId }) {
    const response = await api.post('door/fingerprints/enroll', { userId })
    return response.data
  }

  async cancelFingerprintEnroll() {
    const response = await api.post('door/fingerprints/cancel')
    return response.data
  }

  async deleteFingerprint(slot) {
    const response = await api.delete(`door/fingerprints/${slot}`)
    return response.data
  }
}

export default new DoorService()
