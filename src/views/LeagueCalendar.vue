<template>
  <div>
    <v-btn class="mb-4" to="/" color="primary" variant="text">
      ← Назад к лигам
    </v-btn>

    <h1 class="mb-4">Календарь лиги</h1>

    <!-- Фильтр по дате -->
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

    <!-- Индикатор загрузки -->
    <div v-if="loading" class="text-center pa-4">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- Ошибка -->
    <v-alert v-else-if="error" type="error" class="mb-4">
      {{ error }}
    </v-alert>

    <!-- Таблица матчей -->
    <v-table v-else>
      <thead>
        <tr>
          <th>Дата</th>
          <th>Время</th>
          <th>Хозяева</th>
          <th>Счёт</th>
          <th>Гости</th>
          <th>Статус</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="match in matches" :key="match.id">
          <td>{{ formatDate(match.utcDate) }}</td>
          <td>{{ formatTime(match.utcDate) }}</td>
          <td>{{ match.homeTeam?.name || '—' }}</td>
          <td>
            <span v-if="match.score?.fullTime?.home !== null && match.score?.fullTime?.away !== null">
              {{ match.score.fullTime.home }} : {{ match.score.fullTime.away }}
            </span>
            <span v-else>—</span>
          </td>
          <td>{{ match.awayTeam?.name || '—' }}</td>
          <td>{{ getStatusText(match.status) }}</td>
        </tr>
      </tbody>
    </v-table>

    <div v-if="!loading && !error && matches.length === 0" class="text-center pa-4">
      <p>Матчей не найдено</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const leagueId = route.params.id

const matches = ref([])
const loading = ref(true)
const error = ref(null)
const dateFrom = ref('')
const dateTo = ref('')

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

const fetchMatches = async () => {
  try {
    loading.value = true
    error.value = null

    const params = {}
    if (dateFrom.value) params.dateFrom = dateFrom.value
    if (dateTo.value) params.dateTo = dateTo.value

    const response = await axios.get(
      `/api/v4/competitions/${leagueId}/matches`,
      {
        headers: {
          'X-Auth-Token': process.env.VUE_APP_API_KEY
        },
        params
      }
    )

    matches.value = response.data.matches || []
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
.d-flex {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}
</style>