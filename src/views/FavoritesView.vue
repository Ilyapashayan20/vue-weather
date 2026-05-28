<template>
  <main class="favorites-view">
    <div class="container">
      <div v-if="favorites.length === 0" class="empty-state">
        <i class="icon-star empty-icon"></i>
        <p>{{ t.noFavorites }}</p>
      </div>

      <div v-else class="blocks-grid">
        <WeatherBlock
          v-for="city in favorites"
          :key="`${city.lat}-${city.lon}`"
          :initial-city="city"
          :lang="lang"
          :is-dark="isDark"
          :favorites="favorites"
          @delete="confirmRemove(city)"
          @toggle-favorite="onToggleFavorite"
        />
      </div>
    </div>

    <ModalConfirm
      v-if="removeModal.visible"
      :message="removeModal.message"
      :confirm-text="t.confirmYes"
      :cancel-text="t.confirmNo"
      @confirm="removeFavorite"
      @cancel="removeModal.visible = false"
    />
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import WeatherBlock from '@/components/WeatherBlock.vue'
import ModalConfirm from '@/components/ModalConfirm.vue'

const props = defineProps({
  lang: { type: String, default: 'en' },
  isDark: { type: Boolean, default: false },
})

const translations = {
  en: {
    noFavorites: 'No favorite cities yet. Add some from the main page!',
    confirmYes: 'Remove',
    confirmNo: 'Cancel',
  },
  uk: {
    noFavorites: 'Ще немає обраних міст. Додайте їх з головної сторінки!',
    confirmYes: 'Видалити',
    confirmNo: 'Скасувати',
  },
}

const t = computed(() => translations[props.lang])

const favorites = ref(JSON.parse(localStorage.getItem('favorites') || '[]'))
const removeModal = ref({ visible: false, city: null, message: '' })

function saveFavorites() {
  localStorage.setItem('favorites', JSON.stringify(favorites.value))
}

function confirmRemove(city) {
  const msg =
    props.lang === 'uk'
      ? `Видалити "${city.name}" з обраних?`
      : `Remove "${city.name}" from favorites?`
  removeModal.value = { visible: true, city, message: msg }
}

function removeFavorite() {
  const city = removeModal.value.city
  favorites.value = favorites.value.filter((f) => f.lat !== city.lat || f.lon !== city.lon)
  saveFavorites()
  removeModal.value.visible = false
}

function onToggleFavorite(city) {
  const idx = favorites.value.findIndex((f) => f.lat === city.lat && f.lon === city.lon)
  if (idx >= 0) {
    favorites.value.splice(idx, 1)
    saveFavorites()
  }
}

onMounted(() => {
  favorites.value = JSON.parse(localStorage.getItem('favorites') || '[]')
})
</script>

<style scoped>
.favorites-view {
  padding: 32px 0 48px;
  min-height: calc(100vh - 60px);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  gap: 16px;
  color: var(--text-muted);
}

.empty-icon {
  font-size: 64px;
  color: var(--border-color);
}

.empty-state p {
  font-size: 16px;
  text-align: center;
}

.blocks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
  align-items: start;
}

@media (max-width: 720px) {
  .blocks-grid {
    grid-template-columns: 1fr;
  }
}
</style>
