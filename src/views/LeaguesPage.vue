<template>
  <div>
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

    <v-row v-else>
      <v-col
        v-for="league in filteredLeagues"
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
          <v-card-title>{{ league.name }}</v-card-title>
          <v-card-subtitle>{{ league.area?.name || 'Неизвестно' }}</v-card-subtitle>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

const leagues = ref([])
const loading = ref(true)
const error = ref(null)
const search = ref('')

const filteredLeagues = computed(() => {
  if (!search.value) return leagues.value
  return leagues.value.filter(league =>
    league.name.toLowerCase().includes(search.value.toLowerCase())
  )
})

const goToLeague = (id) => {
  router.push(`/league/${id}`)
}

const fetchLeagues = async () => {
  try {
    loading.value = true
    error.value = null

    const response = await axios.get('/api/v4/competitions', {
      headers: {
        'X-Auth-Token': process.env.VUE_APP_API_KEY
      }
    })

    leagues.value = response.data.competitions || []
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
.cursor-pointer {
  cursor: pointer;
}
</style>