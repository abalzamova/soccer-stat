<template>
  <div>
    <!-- Хлебные крошки -->
    <nav class="breadcrumb">
      <span>Главная</span>
      <span class="separator">→</span>
      <span class="current">Команды</span>
    </nav>

    <h1 class="mb-4">Футбольные команды</h1>

    <v-text-field
      v-model="search"
      label="Поиск команды"
      prepend-inner-icon="mdi-magnify"
      clearable
      class="mb-4"
    />

    <div v-if="loading" class="text-center pa-4">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-alert v-else-if="error" type="error" class="mb-4">
      {{ error }}
    </v-alert>

    <template v-else>
      <v-row>
        <v-col
          v-for="team in paginatedTeams"
          :key="team.id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <v-card
            @click="goToTeam(team.id)"
            class="cursor-pointer"
            hover
          >
            <div style="padding: 16px;">
              <div style="font-size: 16px; font-weight: 500; color: #1a1a1a;">
                {{ team.name }}
              </div>
              <v-img
                v-if="team.crest"
                :src="team.crest"
                alt="Логотип"
                width="40"
                height="40"
                style="margin-top: 8px;"
              />
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- Пагинация -->
      <div class="d-flex justify-center mt-4">
        <v-pagination
          v-model="page"
          :length="totalPages"
          :total-visible="5"
          color="primary"
          @update:modelValue="onPageChange"
        />
      </div>
      <div class="text-center mt-2 text-caption">
        Всего команд: {{ filteredTeams.length }}
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

const teams = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const page = ref(1)
const itemsPerPage = 12

const filteredTeams = computed(() => {
  if (!search.value) return teams.value
  return teams.value.filter(team =>
    team.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

const totalPages = computed(() => {
  return Math.ceil(filteredTeams.value.length / itemsPerPage)
})

const paginatedTeams = computed(() => {
  const start = (page.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredTeams.value.slice(start, end)
})

const onPageChange = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goToTeam = (id) => {
  router.push(`/team/${id}`)
}

const fetchTeams = async () => {
  try {
    loading.value = true
    error.value = null
    const response = await axios.get('/api/v4/teams', {
      headers: { 'X-Auth-Token': process.env.VUE_APP_API_KEY },
      params: { limit: 100 }
    })
    teams.value = response.data.teams || []
  } catch (err) {
    console.error('Ошибка загрузки команд:', err)
    error.value = 'Не удалось загрузить команды. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTeams()
})
</script>

<style scoped>
.cursor-pointer { cursor: pointer; }
.breadcrumb { font-size: 14px; color: #555; margin-bottom: 16px; }
.breadcrumb .separator { margin: 0 6px; color: #999; }
.breadcrumb .current { font-weight: 500; color: #1976d2; }
</style>