<template>
  <main class="home-view">
    <div class="container">
      <div v-if="detecting" class="detecting-loader">
        <div class="spinner"></div>
      </div>
      <div v-else class="blocks-grid">

        <WeatherBlock
          v-for="block in blocks"
          :key="block.id"
          :initial-city="block.city"
          :lang="lang"
          :is-dark="isDark"
          :favorites="favorites"
          @delete="confirmDelete(block.id)"
          @toggle-favorite="onToggleFavorite"
        />

        <button v-if="blocks.length < 5" class="add-block-btn" @click="addBlock()">
          <span class="add-icon">+</span>
          <span>{{ t.addCity }}</span>
        </button>
      </div>
    </div>

    <ModalConfirm
      v-if="deleteModal.visible"
      :message="t.deleteConfirm"
      :confirm-text="t.confirmYes"
      :cancel-text="t.confirmNo"
      @confirm="removeBlock"
      @cancel="deleteModal.visible = false"
    />

    <ModalConfirm
      v-if="favLimitModal.visible"
      :message="favLimitModal.message"
      :confirm-text="t.ok"
      :cancel-text="t.cancel"
      @confirm="onFavLimitConfirm"
      @cancel="favLimitModal.visible = false"
    />
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import WeatherBlock from '@/components/WeatherBlock.vue'
import ModalConfirm from '@/components/ModalConfirm.vue'
import { detectCity } from '@/services/weatherApi'

const props = defineProps({
  lang: { type: String, default: 'en' },
  isDark: { type: Boolean, default: false },
})

const translations = {
  en: {
    addCity: 'Add city',
    deleteConfirm: 'Are you sure you want to remove this weather block?',
    confirmYes: 'Remove',
    confirmNo: 'Cancel',
    ok: 'OK',
    cancel: 'Cancel',
  },
  uk: {
    addCity: 'Додати місто',
    deleteConfirm: 'Ви впевнені, що хочете видалити цей блок погоди?',
    confirmYes: 'Видалити',
    confirmNo: 'Скасувати',
    ok: 'OK',
    cancel: 'Скасувати',
  },
}

const t = computed(() => translations[props.lang])

const MAX_FAV = 5

let nextId = 1

const blocks = ref([])
const detecting = ref(true)
const favorites = ref(JSON.parse(localStorage.getItem('favorites') || '[]'))

const deleteModal = ref({ visible: false, blockId: null })
const favLimitModal = ref({ visible: false, message: '', pendingCity: null })

function saveFavorites() {
  localStorage.setItem('favorites', JSON.stringify(favorites.value))
}

function addBlock(city = null) {
  blocks.value.push({ id: nextId++, city })
}

function confirmDelete(id) {
  deleteModal.value = { visible: true, blockId: id }
}

function removeBlock() {
  blocks.value = blocks.value.filter((b) => b.id !== deleteModal.value.blockId)
  deleteModal.value.visible = false
}

function onToggleFavorite(city) {
  const idx = favorites.value.findIndex((f) => f.lat === city.lat && f.lon === city.lon)
  if (idx >= 0) {
    favorites.value.splice(idx, 1)
    saveFavorites()
    return
  }
  if (favorites.value.length >= MAX_FAV) {
    const oldest = favorites.value[0]
    const msg =
      props.lang === 'uk'
        ? `Щоб додати, видаліть місто "${oldest.name}", бо максимум — ${MAX_FAV}`
        : `To add, delete city "${oldest.name}" because max is ${MAX_FAV}`
    favLimitModal.value = { visible: true, message: msg, pendingCity: city }
    return
  }
  favorites.value.push(city)
  saveFavorites()
}

function onFavLimitConfirm() {
  favorites.value.shift()
  if (favLimitModal.value.pendingCity) {
    favorites.value.push(favLimitModal.value.pendingCity)
    saveFavorites()
  }
  favLimitModal.value.visible = false
}

onMounted(async () => {
  let loc = null
  try {
    loc = await detectCity()
  } catch {
  }
  addBlock(loc)
  detecting.value = false
})
</script>

<style scoped>
.home-view {
  padding: 32px 0 48px;
  min-height: calc(100vh - 60px);
}

.detecting-loader {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.blocks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
  align-items: start;
}

.add-block-btn {
  min-height: 180px;
  border: 2px dashed var(--border-color);
  border-radius: 16px;
  background: transparent;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--text-muted);
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.add-block-btn:hover {
  border-color: #4a90e2;
  color: #4a90e2;
  background: rgba(74, 144, 226, 0.05);
}

.add-icon {
  font-size: 32px;
  line-height: 1;
}

@media (max-width: 720px) {
  .blocks-grid {
    grid-template-columns: 1fr;
  }
}
</style>
