<template>
  <div>
    <!-- Хлебные крошки -->
    <nav class="breadcrumb">
      <router-link to="/teams">Команды</router-link>
      <span class="separator">→</span>
      <span class="current">{{ teamName || 'Загрузка...' }}</span>
    </nav>

    <h1 class="mb-4">Календарь команды</h1>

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
      <v-btn @click="applyFilters" color="primary">Применить</v-btn>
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
            <th>Хозяева</th>
            <th>Гости</th>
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
        Всего матчей: {{ filteredMatches.length }}
      </div>
    </template>

    <div v-if="!loading && !error && filteredMatches.length === 0" class="text-center pa-4">
      <p>Матчей не найдено</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const teamId = parseInt(route.params.id)
const teamName = ref('')

const allMatches = ref([])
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

const filteredMatches = computed(() => {
  let matches = [...allMatches.value]
  if (dateFrom.value) {
    const from = new Date(dateFrom.value)
    matches = matches.filter(m => new Date(m.utcDate) >= from)
  }
  if (dateTo.value) {
    const to = new Date(dateTo.value)
    to.setHours(23, 59, 59, 999)
    matches = matches.filter(m => new Date(m.utcDate) <= to)
  }
  return matches
})

const totalPages = computed(() => {
  return Math.ceil(filteredMatches.value.length / itemsPerPage)
})

const paginatedMatches = computed(() => {
  const start = (page.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredMatches.value.slice(start, end)
})

const onPageChange = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const applyFilters = () => {
  page.value = 1
}

const fetchTeamMatches = async () => {
  try {
    loading.value = true
    error.value = null

    const response = await axios.get('/data/Matches.json')
    const teamData = response.data.teams.find(t => t.id === teamId)

    if (teamData) {
      allMatches.value = teamData.matches || []
      teamName.value = teamData.name || 'Команда'
    } else {
      allMatches.value = []
      error.value = 'Матчи для этой команды не найдены'
    }
  } catch (err) {
    console.error('Ошибка загрузки матчей команды:', err)
    error.value = 'Не удалось загрузить матчи. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTeamMatches()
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