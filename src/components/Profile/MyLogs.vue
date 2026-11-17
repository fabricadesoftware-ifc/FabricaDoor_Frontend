<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore, useLogsStore } from '@/stores'
import { NoteTextOutline } from '../icons'
import { logTypeStyle } from '@/utils/logType'

const authStore = useAuthStore()
const logsStore = useLogsStore()

const logs = computed(() => logsStore.state.userLogs)

// O backend devolve "2026-01-31 10:00:00-03:00"; o "T" garante a leitura
// em todos os navegadores.
function formatDateTime(dateTimeString) {
  const date = new Date(String(dateTimeString).replace(' ', 'T'))
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  logsStore.getUserLogs(authStore.authUser.user.id)
})
</script>

<template>
  <div>
    <div class="d-flex align-center mb-4">
      <h2 class="text-h6">Meus Registros</h2>
      <NoteTextOutline :size="24" class="ml-2" />
      <v-spacer />
      <span class="text-caption text-medium-emphasis">Últimos {{ logs.length }}</span>
    </div>

    <v-skeleton-loader v-if="logsStore.state.userLogsLoading" type="table-row@4" />

    <v-alert
      v-else-if="!logs.length"
      type="info"
      text="Você ainda não possui registros de acesso."
      variant="tonal"
    />

    <v-table v-else fixed-header height="320px" density="comfortable">
      <thead>
        <tr>
          <th class="text-left" style="width: 40px"></th>
          <th class="text-left">Data</th>
          <th class="text-left">Registro</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="log in logs" :key="log.id">
          <td>
            <v-icon
              :icon="logTypeStyle(log.type).icon"
              :color="logTypeStyle(log.type).color"
              size="18"
            />
          </td>
          <td class="text-no-wrap">{{ formatDateTime(log.date) }}</td>
          <td>{{ log.message }}</td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>
