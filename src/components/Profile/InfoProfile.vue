<script setup>
import { useAuthStore, useLogsStore } from '@/stores';
import { UsersService } from '@/services';
import { computed, onMounted, ref } from 'vue';
import { toast } from 'vue3-toastify';

const authStore = useAuthStore();
const logsStore = useLogsStore();

const user = computed(() => authStore.authUser.user);
const summary = computed(() => logsStore.state.userAccessSummary);
const usedTimes = computed(() => summary.value.totalAccess);

// Foto do proprio usuario; se nao houver ou nao carregar, mostra a inicial.
const pictureFailed = ref(false);
const showPicture = computed(() => !!user.value.picture && !pictureFailed.value);
const initial = computed(() => user.value.name?.charAt(0)?.toUpperCase() || '?');

const lastAccessText = computed(() => {
    const date = summary.value.lastAccess?.date;
    if (!date) return null;

    return new Date(String(date).replace(' ', 'T')).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
});

const usageLevel = computed(() => {
    if (usedTimes.value <= 50) return { text: 'Iniciante', color: 'info' };
    if (usedTimes.value <= 100) return { text: 'Regular', color: 'primary' };
    if (usedTimes.value <= 150) return { text: 'Frequente', color: 'success' };
    if (usedTimes.value <= 200) return { text: 'Assíduo', color: 'success' };
    if (usedTimes.value <= 300) return { text: 'Veterano', color: 'warning' };
    if (usedTimes.value <= 400) return { text: 'Expert', color: 'warning' };
    return { text: 'Master', color: 'error' };
});

// ── Aniversário: no dia, a porta toca "Parabéns" a cada entrada ──
const birthday = ref(null); // "AAAA-MM-DD"
const birthdayDialog = ref(false);
const birthdayInput = ref('');
const birthdaySaving = ref(false);
const todayIso = new Date().toLocaleDateString('en-CA');

const birthdayText = computed(() => {
    if (!birthday.value) return null;
    const [, m, d] = birthday.value.split('-');
    return `${d}/${m}`;
});
const isBirthdayToday = computed(() => !!birthday.value && birthday.value.slice(5) === todayIso.slice(5));

const loadBirthday = async () => {
    try {
        const res = await UsersService.getUser(user.value.id);
        const value = res.data?.user?.birthday;
        birthday.value = value ? String(value).slice(0, 10) : null;
    } catch {
        birthday.value = null;
    }
};

const openBirthday = () => {
    birthdayInput.value = birthday.value || '';
    birthdayDialog.value = true;
};

const saveBirthday = async (value) => {
    birthdaySaving.value = true;
    try {
        const res = await UsersService.setBirthday(user.value.id, value || null);
        birthday.value = res.data?.birthday || null;
        birthdayDialog.value = false;
        toast.success(value ? 'Aniversário salvo 🎂' : 'Aniversário removido');
    } catch (error) {
        toast.error(error?.response?.data?.error || 'Não foi possível salvar');
    } finally {
        birthdaySaving.value = false;
    }
};

onMounted(() => {
    logsStore.getUserAccessSummary(authStore.$state.authUser.user.id);
    loadBirthday();
});
</script>

<template>
    <div class="d-flex flex-column flex-sm-row align-center gap-4">
        <v-avatar size="120" class="border" color="primary" variant="tonal">
            <v-img v-if="showPicture" :src="user.picture" :alt="`Foto de ${user.name}`" cover
                @error="pictureFailed = true" />
            <span v-else class="text-h3 font-weight-bold">{{ initial }}</span>
        </v-avatar>

        <div class="flex-grow-1 text-center text-sm-start">
            <div class="d-flex flex-column gap-2">
                <h2 class="text-h5 font-weight-bold mb-1">
                    {{ authStore.$state.authUser.user.name }}
                </h2>

                <p class="text-body-1 text-medium-emphasis">
                    {{ authStore.$state.authUser.user.email }}
                </p>

                <div class="d-flex gap-2 justify-center justify-sm-start flex-wrap">
                    <v-chip v-if="authStore.$state.authUser.user.isSuper" color="primary" size="small" label>
                        Admin
                    </v-chip>

                    <v-chip :color="usageLevel.color" size="small" label>
                        {{ usageLevel.text }}
                    </v-chip>

                    <v-chip color="secondary" size="small" label>
                        {{ usedTimes }} acessos
                    </v-chip>
                </div>

                <div class="d-flex gap-2 justify-center justify-sm-start flex-wrap">
                    <v-chip size="small" variant="tonal" prepend-icon="mdi-fingerprint">
                        {{ summary.biometricAccess }} biometria
                    </v-chip>
                    <v-chip size="small" variant="tonal" prepend-icon="mdi-tag-outline">
                        {{ summary.rfidAccess }} tag
                    </v-chip>
                    <v-chip size="small" variant="tonal" prepend-icon="mdi-cellphone">
                        {{ summary.frontendAccess }} pelo site
                    </v-chip>
                </div>

                <div class="d-flex gap-2 justify-center justify-sm-start flex-wrap">
                    <v-chip v-if="isBirthdayToday" color="pink" size="small" label prepend-icon="mdi-party-popper">
                        Feliz aniversário! A porta vai cantar pra você hoje
                    </v-chip>
                    <v-chip size="small" variant="outlined" prepend-icon="mdi-cake-variant" @click="openBirthday">
                        {{ birthdayText ? `Aniversário: ${birthdayText}` : 'Adicionar aniversário' }}
                    </v-chip>
                </div>

                <p v-if="lastAccessText" class="text-caption text-medium-emphasis">
                    Último acesso: {{ lastAccessText }}
                </p>
            </div>
        </div>

        <v-dialog v-model="birthdayDialog" max-width="380">
            <v-card rounded="lg">
                <v-card-title class="d-flex align-center">
                    <v-icon class="mr-2" color="pink">mdi-cake-variant</v-icon>
                    Seu aniversário
                </v-card-title>
                <v-card-text>
                    <p class="text-body-2 text-medium-emphasis mb-4">
                        No dia, a porta toca "Parabéns pra Você" toda vez que você entrar.
                    </p>
                    <v-text-field v-model="birthdayInput" type="date" label="Data de nascimento" :max="todayIso"
                        min="1900-01-01" variant="outlined" density="comfortable" hide-details />
                </v-card-text>
                <v-card-actions>
                    <v-btn v-if="birthday" color="error" variant="text" :disabled="birthdaySaving"
                        @click="saveBirthday(null)">
                        Remover
                    </v-btn>
                    <v-spacer />
                    <v-btn variant="text" @click="birthdayDialog = false">Cancelar</v-btn>
                    <v-btn color="primary" variant="flat" :loading="birthdaySaving" :disabled="!birthdayInput"
                        @click="saveBirthday(birthdayInput)">
                        Salvar
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<style scoped>
article {
    display: grid;
    width: 95%;
    grid-template-columns: 2fr 5fr;
}

.align {
    display: flex;
    gap: 1rem;
    flex-direction: column;

}

.photo {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}

.info {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: space-between;

}

.photo img {
    width: 8rem;
    height: 8rem;
    object-fit: cover;
    border-radius: 50%;
    border: 1px solid #ccc;
}

.admin {
    border: 1px solid #ccc;
    padding: 0.25rem;
    font-size: 70%;
    border-radius: 20px;
}

.tags {
    display: flex;
    gap: 0.5rem;
}

.tag {
    background-color: transparent;
    border: 1px solid #ccc;
    padding: 0.25rem;
    font-size: 70%;
    border-radius: 20px;
}

@media screen and (max-width: 1024px) {
    article {
        display: flex;
        flex-direction: column;
        margin: auto;
    }

    .photo {
        display: flex;
        justify-content: center;
        align-items: center;
        margin: auto;
    }

    .photo img {
        width: 10rem;
        height: 10rem;
    }

    .info {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        align-items: center;
        margin: auto;
    }

    .tags {
        justify-content: center;
    }

    .align {
        align-items: center;
        justify-content: center;
        margin-top: 10px;
    }

}
</style>
