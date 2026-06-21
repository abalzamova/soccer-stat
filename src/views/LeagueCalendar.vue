<template>
  <div>
    <!-- Хлебные крошки -->
    <nav class="breadcrumb">
      <router-link to="/">Лиги</router-link>
      <span class="separator">→</span>
      <span class="current">{{ leagueName || 'Загрузка...' }}</span>
    </nav>

    <h1 class="mb-4">Календарь лиги</h1>

    <div class="d-flex gap-3 mb-4">
      <v-text-field
        v-model="dateFrom"
        label="Дата с"
        type="date"
        hide-details
      />
      <v-text-field
        v-model="dateTo"
        label="Дата по"
        type="date"
        hide-details
      />
      <v-btn @click="fetchMatches" color="primary">Применить</v-btn>
    </div>

    <div v-if="loading" class="text-center pa-4">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-alert v-else-if="error" type="error" class="mb-4">
      {{ error }}
    </v-alert>

    <template v-else>
      <v-table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Время</th>
            <th>Статус</th>
            <th>Команда А</th>
            <th>Команда Б</th>
            <th style="text-align: center;">Счёт</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="match in paginatedMatches" :key="match.id">
            <td>{{ formatDate(match.utcDate) }}</td>
            <td>{{ formatTime(match.utcDate) }}</td>
            <td><v-chip :color="statusColor(match.status)" size="small">{{ getStatusText(match.status) }}</v-chip></td>
            <td>{{ match.homeTeam?.name || '—' }}</td>
            <td>{{ match.awayTeam?.name || '—' }}</td>
            <td style="text-align: center; font-weight: 600;">
              <span v-if="match.score?.fullTime?.home !== null && match.score?.fullTime?.away !== null">
                {{ match.score.fullTime.home }} : {{ match.score.fullTime.away }}
              </span>
              <span v-else>—</span>
            </td>
          </tr>
        </tbody>
      </v-table>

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
        Всего матчей: {{ matches.length }}
      </div>
    </template>

    <div v-if="!loading && !error && matches.length === 0" class="text-center pa-4">
      <p>Матчей не найдено</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const leagueId = route.params.id
const leagueName = ref('')

const matches = ref([])
const loading = ref(true)
const error = ref(null)
const dateFrom = ref('')
const dateTo = ref('')
const page = ref(1)
const itemsPerPage = 10

const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  return date.toLocaleDateString('ru-RU')
}

const formatTime = (dateStr) => {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

const getStatusText = (status) => {
  const map = {
    SCHEDULED: 'Запланирован',
    LIVE: 'В прямом эфире',
    IN_PLAY: 'В игре',
    PAUSED: 'Пауза',
    FINISHED: 'Завершён',
    POSTPONED: 'Отложен',
    SUSPENDED: 'Приостановлен',
    CANCELED: 'Отменён'
  }
  return map[status] || status
}

const statusColor = (status) => {
  const map = {
    SCHEDULED: 'grey',
    LIVE: 'green',
    IN_PLAY: 'orange',
    PAUSED: 'orange',
    FINISHED: 'blue',
    POSTPONED: 'red',
    SUSPENDED: 'red',
    CANCELED: 'darkred'
  }
  return map[status] || 'grey'
}

const totalPages = computed(() => {
  return Math.ceil(matches.value.length / itemsPerPage)
})

const paginatedMatches = computed(() => {
  const start = (page.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return matches.value.slice(start, end)
})

const onPageChange = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const fetchMatches = async () => {
  try {
    loading.value = true
    error.value = null

    const params = {}
    if (dateFrom.value) params.dateFrom = dateFrom.value
    if (dateTo.value) params.dateTo = dateTo.value

    const response = await axios.get(`/api/v4/competitions/${leagueId}/matches`, {
      headers: { 'X-Auth-Token': process.env.VUE_APP_API_KEY },
      params
    })

    matches.value = response.data.matches || []

    const leagueRes = await axios.get(`/api/v4/competitions/${leagueId}`, {
      headers: { 'X-Auth-Token': process.env.VUE_APP_API_KEY }
    })
    leagueName.value = leagueRes.data.name || 'Лига'
  } catch (err) {
    console.error('Ошибка загрузки матчей:', err)
    error.value = 'Не удалось загрузить матчи. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchMatches()
})
</script>

<style scoped>
.d-flex { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.breadcrumb { font-size: 14px; color: #555; margin-bottom: 16px; }
.breadcrumb a { text-decoration: none; color: #1976d2; }
.breadcrumb a:hover { text-decoration: underline; }
.breadcrumb .separator { margin: 0 6px; color: #999; }
.breadcrumb .current { font-weight: 500; color: #1976d2; }
</style>