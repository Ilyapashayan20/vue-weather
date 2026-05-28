<template>
  <div :class="['weather-block', { favorite: isFavorite }]">
    <div class="block-header">
      <AutoComplete
        v-if="favorites.length"
        :placeholder="t.searchPlaceholder"
        :no-results-text="t.noResults"
        @select="onCitySelect"
      />
      <div class="block-actions">
        <button
          class="action-btn fav-btn"
          :class="{ active: isFavorite }"
          :disabled="!city"
          @click="toggleFavorite"
          :title="isFavorite ? t.removeFav : t.addFav"
        >
          <i :class="isFavorite ? 'icon-star' : 'icon-star'" :style="isFavorite ? 'color:#f39c12' : ''"></i>
        </button>
        <button class="action-btn delete-btn" @click="$emit('delete')" :title="t.remove">
          <i class="icon-x"></i>
        </button>
      </div>
    </div>

    <div class="view-toggle" v-if="city">
      <button :class="{ active: viewMode === 'day' }" @click="viewMode = 'day'">{{ t.today }}</button>
      <button :class="{ active: viewMode === 'week' }" @click="viewMode = 'week'">{{ t.fiveDays }}</button>
    </div>

    <div v-if="!city && !loading" class="block-empty">
      <p>{{ t.selectCity }}</p>
    </div>

    <div v-else-if="loading" class="block-loader">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="block-error">
      <p>{{ error }}</p>
    </div>

    <template v-else>
      <template v-if="viewMode === 'day'">
        <WeatherCard :weather="currentWeather" :is-favorite="isFavorite" :lang="lang" />
        <div class="chart-section" v-if="chartData">
          <h3 class="section-title">{{ t.hourlyTemp }}</h3>
          <TempChart :labels="chartData.labels" :temps="chartData.temps" :is-dark="isDark" />
        </div>
      </template>

      <template v-else>
        <div class="forecast-list">
          <div v-for="day in forecastDays" :key="day.date" class="forecast-item">
            <span class="forecast-day">{{ day.label }}</span>
            <img
              :src="`https://openweathermap.org/img/wn/${day.icon}@2x.png`"
              :alt="day.description"
              class="forecast-icon"
            />
            <span class="forecast-desc">{{ day.description }}</span>
            <div class="forecast-temps">
              <span class="temp-high">{{ day.max }}°</span>
              <span class="temp-sep">/</span>
              <span class="temp-low">{{ day.min }}°</span>
            </div>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import AutoComplete from './AutoComplete.vue'
import WeatherCard from './WeatherCard.vue'
import TempChart from './TempChart.vue'
import { getWeather, getForecast } from '@/services/weatherApi'

const props = defineProps({
  initialCity: { type: Object, default: null },
  lang: { type: String, default: 'en' },
  isDark: { type: Boolean, default: false },
  favorites: { type: Array, default: () => [] },
})

const emit = defineEmits(['delete', 'toggle-favorite'])

const i18n = {
  en: {
    searchPlaceholder: 'Search city...',
    noResults: 'No results',
    today: 'Today',
    fiveDays: '5 Days',
    selectCity: 'Search for a city to see weather',
    hourlyTemp: 'Hourly temperature',
    remove: 'Remove',
    addFav: 'Add to favorites',
    removeFav: 'Remove from favorites',
    errorLoad: 'Failed to load weather data',
  },
  uk: {
    searchPlaceholder: 'Пошук міста...',
    noResults: 'Нічого не знайдено',
    today: 'Сьогодні',
    fiveDays: '5 днів',
    selectCity: 'Знайдіть місто, щоб побачити погоду',
    hourlyTemp: 'Погодинна температура',
    remove: 'Видалити',
    addFav: 'Додати до обраних',
    removeFav: 'Видалити з обраних',
    errorLoad: 'Не вдалося завантажити дані про погоду',
  },
}

const t = computed(() => i18n[props.lang])

const city = ref(props.initialCity)
watch(() => props.initialCity, (v) => { if (v && !city.value) city.value = v })
const currentWeather = ref(null)
const forecastData = ref(null)
const viewMode = ref('day')
const loading = ref(false)
const error = ref(null)

const isFavorite = computed(() => {
  if (!city.value) return false
  return props.favorites.some((f) => f.lat === city.value.lat && f.lon === city.value.lon)
})

async function loadWeather() {
  if (!city.value) {
    error.value = null
    return
  }
  loading.value = true
  error.value = null
  try {
    const [weather, forecast] = await Promise.all([
      getWeather(city.value.lat, city.value.lon, props.lang),
      getForecast(city.value.lat, city.value.lon, props.lang),
    ])
    currentWeather.value = weather
    forecastData.value = forecast
  } catch (e) {
    error.value = t.value.errorLoad
  } finally {
    loading.value = false
  }
}

function onCitySelect(selectedCity) {
  city.value = selectedCity
}

function toggleFavorite() {
  if (city.value) emit('toggle-favorite', city.value)
}

const chartData = computed(() => {
  if (!forecastData.value) return null
  const items = forecastData.value.list.slice(0, 8)
  return {
    labels: items.map((item) =>
      new Date(item.dt * 1000).toLocaleTimeString(props.lang === 'uk' ? 'uk-UA' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    ),
    temps: items.map((item) => Math.round(item.main.temp)),
  }
})

const forecastDays = computed(() => {
  if (!forecastData.value) return []
  const grouped = {}
  forecastData.value.list.forEach((item) => {
    const date = new Date(item.dt * 1000)
    const key = date.toDateString()
    if (!grouped[key]) grouped[key] = { temps: [], icons: {}, descs: {}, dt: item.dt }
    grouped[key].temps.push(item.main.temp)
    const icon = item.weather[0].icon
    grouped[key].icons[icon] = (grouped[key].icons[icon] || 0) + 1
    const desc = item.weather[0].description
    grouped[key].descs[desc] = (grouped[key].descs[desc] || 0) + 1
  })
  const locale = props.lang === 'uk' ? 'uk-UA' : 'en-US'
  return Object.entries(grouped)
    .slice(0, 5)
    .map(([, data]) => {
      const maxIcon = Object.entries(data.icons).sort((a, b) => b[1] - a[1])[0][0]
      const maxDesc = Object.entries(data.descs).sort((a, b) => b[1] - a[1])[0][0]
      return {
        date: data.dt,
        label: new Date(data.dt * 1000).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }),
        icon: maxIcon,
        description: maxDesc,
        max: Math.round(Math.max(...data.temps)),
        min: Math.round(Math.min(...data.temps)),
      }
    })
})

watch(city, () => loadWeather(), { immediate: true })
watch(() => props.lang, () => { if (city.value) loadWeather() })
</script>

<style scoped>
.weather-block {
  background: var(--card-bg);
  border-radius: 12px;
  box-shadow: var(--card-shadow);
  overflow: hidden;
  border: 1px solid var(--border-color);
  transition: border-color 0.2s;
}

.weather-block.favorite {
  border-color: #f39c12;
}

.block-header {
  display: flex;
  gap: 8px;
  padding: 14px 14px 0;
  align-items: center;
}

.block-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
  color: var(--text-muted);
}

.fav-btn:hover:not(:disabled),
.fav-btn.active {
  border-color: #f39c12;
  color: #f39c12;
}

.fav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.delete-btn:hover {
  border-color: #e74c3c;
  color: #e74c3c;
}

.view-toggle {
  display: flex;
  margin: 12px 14px 0;
  border: 1px solid var(--border-color);
  border-radius: 7px;
  overflow: hidden;
}

.view-toggle button {
  flex: 1;
  padding: 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
  transition: background 0.15s, color 0.15s;
}

.view-toggle button.active {
  background: var(--toggle-bg);
  color: inherit;
}

.block-loader,
.block-error,
.block-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  padding: 24px;
}

.block-error p,
.block-empty p {
  color: var(--text-muted);
  font-size: 14px;
  text-align: center;
}

.block-error p {
  color: #e74c3c;
}

.chart-section {
  padding: 0 16px 16px;
}

.section-title {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.forecast-list {
  padding: 12px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.forecast-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  transition: background 0.15s;
}

.forecast-item:hover {
  background: var(--toggle-bg);
}

.forecast-day {
  font-size: 13px;
  font-weight: 500;
  min-width: 100px;
  text-transform: capitalize;
}

.forecast-icon {
  width: 40px;
  height: 40px;
}

.forecast-desc {
  flex: 1;
  font-size: 13px;
  color: var(--text-muted);
  text-transform: capitalize;
}

.forecast-temps {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
}

.temp-high {
  color: #e67e22;
}

.temp-sep {
  color: var(--text-muted);
}

.temp-low {
  color: #4a90e2;
}
</style>
