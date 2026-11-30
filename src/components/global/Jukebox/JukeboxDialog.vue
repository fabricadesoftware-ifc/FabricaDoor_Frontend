<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { toast } from 'vue3-toastify'
import { useDoorStore } from '@/stores'

const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue'])

const doorStore = useDoorStore()
const songs = ref([])
const playing = ref(null)
const freeAt = ref(null)
const loading = ref(false)
const busyId = ref(null)
const now = ref(Date.now())
let timer = null

const formatTime = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const applyState = (data = {}) => {
  if (data.songs) songs.value = data.songs
  playing.value = data.playing || null
  freeAt.value = data.freeAt || null
}

const remainingMs = computed(() => (playing.value ? playing.value.endsAt - now.value : 0))
const cooldownMs = computed(() =>
  !playing.value && freeAt.value ? freeAt.value - now.value : 0
)
const progress = computed(() => {
  if (!playing.value) return 0
  const song = songs.value.find((s) => s.id === playing.value.id)
  if (!song) return 0
  return 100 - (remainingMs.value / song.durationMs) * 100
})

const load = async () => {
  loading.value = true
  try {
    applyState(await doorStore.getSongs())
  } catch {
    toast.error('Não deu pra abrir a jukebox')
  } finally {
    loading.value = false
  }
}

const play = async (song) => {
  busyId.value = song.id
  try {
    applyState(await doorStore.playSong(song.id))
    toast(`${song.emoji} Tocando ${song.title}`)
  } catch (error) {
    const status = error?.response?.status
    const data = error?.response?.data
    if (status === 429) {
      applyState(data)
      toast.info(`Jukebox ocupada, tente em ${data?.retryAfter ?? 15}s`)
    } else if (status === 503) {
      toast.error('A porta está offline')
    } else {
      toast.error('A porta não quis cantar agora')
    }
  } finally {
    busyId.value = null
  }
}

const stop = async () => {
  busyId.value = 'stop'
  try {
    applyState(await doorStore.stopSong())
  } catch {
    toast.error('Não consegui parar a música')
  } finally {
    busyId.value = null
  }
}

watch(
  () => props.modelValue,
  (open) => {
    clearInterval(timer)
    if (!open) return
    load()
    timer = setInterval(() => {
      now.value = Date.now()
      if (playing.value && playing.value.endsAt <= now.value) playing.value = null
      if (freeAt.value && freeAt.value <= now.value) freeAt.value = null
    }, 250)
  }
)

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="460"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-item>
        <div class="d-flex align-center">
          <v-avatar color="primary" class="mr-4">
            <v-icon>mdi-music</v-icon>
          </v-avatar>
          <div>
            <v-card-title class="pa-0">Jukebox da porta</v-card-title>
            <v-card-subtitle class="pa-0">Toca no buzzer da Fábrica</v-card-subtitle>
          </div>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" @click="emit('update:modelValue', false)" />
        </div>
      </v-card-item>

      <v-card-text>
        <v-sheet v-if="playing" rounded="lg" color="primary" variant="tonal" class="pa-3 mb-4">
          <div class="d-flex align-center">
            <v-icon class="mr-2 pulse">mdi-volume-high</v-icon>
            <span class="font-weight-medium text-truncate">{{ playing.title }}</span>
            <v-spacer />
            <span class="text-caption mr-2">{{ formatTime(remainingMs) }}</span>
            <v-btn
              size="small"
              variant="flat"
              color="error"
              prepend-icon="mdi-stop"
              :loading="busyId === 'stop'"
              @click="stop"
            >
              Parar
            </v-btn>
          </div>
          <v-progress-linear :model-value="progress" class="mt-2" rounded />
        </v-sheet>

        <p v-else-if="cooldownMs > 0" class="text-caption text-medium-emphasis mb-3">
          Buzzer descansando… próxima música em {{ formatTime(cooldownMs) }}
        </p>

        <v-progress-linear v-if="loading" indeterminate class="mb-2" />

        <v-list v-else lines="two" density="comfortable" class="pa-0">
          <v-list-item v-for="song in songs" :key="song.id" rounded="lg" class="mb-1">
            <template #prepend>
              <span class="text-h5 mr-3">{{ song.emoji }}</span>
            </template>
            <v-list-item-title>{{ song.title }}</v-list-item-title>
            <v-list-item-subtitle>
              {{ [song.artist, formatTime(song.durationMs)].filter(Boolean).join(' · ') }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn
                icon="mdi-play"
                variant="tonal"
                color="primary"
                :loading="busyId === song.id"
                :disabled="!!playing || cooldownMs > 0 || (!!busyId && busyId !== song.id)"
                @click="play(song)"
              />
            </template>
          </v-list-item>
          <p v-if="!songs.length" class="text-center text-medium-emphasis py-4">
            Nenhuma música cadastrada
          </p>
        </v-list>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.pulse {
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  50% {
    opacity: 0.4;
  }
}
</style>
