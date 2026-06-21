<template>
  <div>
    <!-- Хлебные крошки -->
    <nav class="breadcrumb">
      <span>Главная</span>
      <span class="separator">→</span>
      <span class="current">Лиги</span>
    </nav>

    <h1 class="mb-4">Футбольные лиги</h1>

    <v-text-field
      v-model="search"
      label="Поиск лиги"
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
          v-for="league in paginatedLeagues"
          :key="league.id"
          cols="12"
          sm="6"
          md="4"
        >
          <v-card
            @click="goToLeague(league.id)"
            class="cursor-pointer"
            hover
          >
            <div style="padding: 16px;">
              <div style="font-size: 16px; font-weight: 500; color: #1a1a1a;">
                {{ league.name }}
              </div>
              <div style="font-size: 14px; color: #666; margin-top: 4px;">
                {{ league.area?.name || '' }}
              </div>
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
        Всего лиг: {{ filteredLeagues.length }}
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

const allLeagues = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')
const page = ref(1)
const itemsPerPage = 12

// Проверенный список ID лиг, которые точно работают
const VALID_LEAGUE_IDS = [2001, 2014, 2015, 2019, 2002, 2003, 2018, 2021]

const leagues = computed(() => {
  return allLeagues.value.filter(league => VALID_LEAGUE_IDS.includes(league.id))
})

const filteredLeagues = computed(() => {
  if (!search.value) return leagues.value
  return leagues.value.filter(league =>
    league.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

const totalPages = computed(() => {
  return Math.ceil(filteredLeagues.value.length / itemsPerPage)
})

const paginatedLeagues = computed(() => {
  const start = (page.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredLeagues.value.slice(start, end)
})

const onPageChange = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goToLeague = (id) => {
  router.push(`/league/${id}`)
}

const fetchLeagues = async () => {
  try {
    loading.value = true
    error.value = null
    const response = await axios.get('/api/v4/competitions', {
      headers: { 'X-Auth-Token': process.env.VUE_APP_API_KEY }
    })
    allLeagues.value = response.data.competitions || []
  } catch (err) {
    console.error('Ошибка загрузки лиг:', err)
    error.value = 'Не удалось загрузить лиги. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchLeagues()
})
</script>

<style scoped>
.cursor-pointer { cursor: pointer; }
.breadcrumb { font-size: 14px; color: #555; margin-bottom: 16px; }
.breadcrumb .separator { margin: 0 6px; color: #999; }
.breadcrumb .current { font-weight: 500; color: #1976d2; }
</style>