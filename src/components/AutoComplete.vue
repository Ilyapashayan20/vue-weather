<template>
  <div class="autocomplete" ref="rootEl">
    <div class="input-wrapper">
      <input
        type="text"
        v-model="query"
        @input="onInput"
        @keydown.esc="close"
        @focus="onFocus"
        :placeholder="placeholder"
        class="search-input"
        autocomplete="off"
      />
      <span v-if="loading" class="input-spinner"></span>
    </div>
    <ul v-if="showDropdown" class="dropdown">
      <li
        v-for="(city, i) in results"
        :key="`${city.lat}-${city.lon}`"
        :class="['dropdown-item', { active: i === activeIndex }]"
        @mousedown.prevent="selectCity(city)"
      >
        <span class="city-name">{{ city.name }}</span>
        <span class="city-meta">{{ city.state ? city.state + ', ' : '' }}{{ city.country }}</span>
      </li>
      <li v-if="results.length === 0 && query.length >= 2 && !loading" class="dropdown-item no-results">
        {{ noResultsText }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { searchCities } from '@/services/weatherApi'

const props = defineProps({
  placeholder: { type: String, default: 'Search city...' },
  noResultsText: { type: String, default: 'No results found' },
})

const emit = defineEmits(['select'])

const query = ref('')
const results = ref([])
const showDropdown = ref(false)
const activeIndex = ref(-1)
const loading = ref(false)
const rootEl = ref(null)

let debounceTimer = null

async function onInput() {
  activeIndex.value = -1
  if (query.value.length < 1) {
    results.value = []
    showDropdown.value = false
    return
  }
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    loading.value = true
    try {
      results.value = await searchCities(query.value)
      showDropdown.value = true
    } catch {
      results.value = []
    } finally {
      loading.value = false
    }
  }, 350)
}

function onFocus() {
  if (results.value.length > 0) showDropdown.value = true
}

function selectCity(city) {
  query.value = city.name
  showDropdown.value = false
  emit('select', city)
  query.value = ''
}


function close() {
  showDropdown.value = false
}

function handleClickOutside(e) {
  if (rootEl.value && !rootEl.value.contains(e.target)) close()
}

import { onMounted, onBeforeUnmount } from 'vue'

onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside))

</script>

<style scoped>
.autocomplete {
  position: relative;
  width: 100%;
}

.input-wrapper {
  position: relative;
}

.search-input {
  width: 100%;
  padding: 10px 40px 10px 14px;
  border: 1px solid var(--input-border);
  border-radius: 8px;
  background: var(--input-bg);
  color: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #4a90e2;
}

.input-spinner {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  border: 2px solid var(--border-color);
  border-top-color: #4a90e2;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: translateY(-50%) rotate(360deg);
  }
}

.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: var(--dropdown-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
  list-style: none;
  z-index: 200;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15);
  max-height: 240px;
  overflow-y: auto;
}

.dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  cursor: pointer;
  transition: background 0.15s;
  gap: 8px;
}

.dropdown-item:hover,
.dropdown-item.active {
  background: var(--dropdown-hover);
}

.city-name {
  font-weight: 500;
  font-size: 14px;
}

.city-meta {
  font-size: 12px;
  color: var(--text-muted);
}

.no-results {
  cursor: default;
  color: var(--text-muted);
  font-size: 13px;
}
</style>
