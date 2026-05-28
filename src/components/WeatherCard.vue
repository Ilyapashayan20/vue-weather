<template>
  <div class="weather-card">
    <div class="card-top">
      <div>
        <h2 class="city-name">
          {{ weather.name }}
          <i v-if="isFavorite" class="icon-star fav-star"></i>
        </h2>
        <p class="date">{{ formattedDate }}</p>
      </div>
      <img
        :src="`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`"
        :alt="weather.weather[0].description"
        class="weather-icon"
      />
    </div>

    <div class="temp-row">
      <span class="temp">{{ Math.round(weather.main.temp) }}°C</span>
      <span class="feels">{{ t.feelsLike }} {{ Math.round(weather.main.feels_like) }}°C</span>
    </div>

    <p class="description">{{ weather.weather[0].description }}</p>

    <div class="details">
      <div class="detail">
        <i class="icon-droplets"></i>
        <span class="detail-label">{{ t.humidity }}</span>
        <span class="detail-val">{{ weather.main.humidity }}%</span>
      </div>
      <div class="detail">
        <i class="icon-wind"></i>
        <span class="detail-label">{{ t.wind }}</span>
        <span class="detail-val">{{ weather.wind.speed }} m/s</span>
      </div>
      <div class="detail">
        <i class="icon-gauge"></i>
        <span class="detail-label">{{ t.pressure }}</span>
        <span class="detail-val">{{ weather.main.pressure }} <small>hPa</small></span>
      </div>
      <div class="detail">
        <i class="icon-eye"></i>
        <span class="detail-label">{{ t.visibility }}</span>
        <span class="detail-val">{{ Math.round((weather.visibility || 0) / 1000) }} km</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  weather: { type: Object, required: true },
  isFavorite: { type: Boolean, default: false },
  lang: { type: String, default: 'en' },
})

const i18n = {
  en: { feelsLike: 'Feels like', humidity: 'Humidity', wind: 'Wind', pressure: 'Pressure', visibility: 'Visibility' },
  uk: { feelsLike: 'Відчувається як', humidity: 'Вологість', wind: 'Вітер', pressure: 'Тиск', visibility: 'Видимість' },
}

const t = computed(() => i18n[props.lang])

const formattedDate = computed(() => {
  const locale = props.lang === 'uk' ? 'uk-UA' : 'en-US'
  return new Date().toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
})
</script>

<style scoped>
.weather-card {
  padding: 20px 20px 16px;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.city-name {
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.fav-star {
  color: #f39c12;
  font-size: 16px;
}

.date {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 2px;
  text-transform: capitalize;
}

.weather-icon {
  width: 72px;
  height: 72px;
}

.temp-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 10px 0 2px;
}

.temp {
  font-size: 48px;
  font-weight: 600;
  line-height: 1;
}

.feels {
  font-size: 13px;
  color: var(--text-muted);
}

.description {
  font-size: 14px;
  color: var(--text-muted);
  text-transform: capitalize;
  margin-bottom: 14px;
}

.details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.detail {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
}

.detail i {
  font-size: 14px;
  color: var(--text-muted);
}

.detail-label {
  color: var(--text-muted);
  flex: 1;
}

.detail-val {
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
}

.detail-val small {
  font-weight: 400;
  font-size: 11px;
  color: var(--text-muted);
}
</style>
