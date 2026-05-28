<template>
  <div :class="['app-root', isDark ? 'dark' : 'light']">
    <AppHeader v-model:lang="lang" v-model:isDark="isDark" />
    <RouterView :lang="lang" :is-dark="isDark" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import AppHeader from '@/components/AppHeader.vue'

const lang = ref(localStorage.getItem('lang') || 'uk')
const isDark = ref(localStorage.getItem('theme') === 'dark')

watch(lang, (v) => localStorage.setItem('lang', v))
watch(
  isDark,
  (v) => {
    localStorage.setItem('theme', v ? 'dark' : 'light')
    document.body.classList.toggle('dark', v)
  },
  { immediate: true },
)
</script>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  transition: background 0.3s, color 0.3s;
}

:root,
.app-root.light {
  --bg: #f0f4f8;
  --color: #1a1a2e;
  --card-bg: #ffffff;
  --card-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  --input-bg: #f8f9fa;
  --input-border: #dee2e6;
  --dropdown-bg: #ffffff;
  --dropdown-hover: #f0f4f8;
  --text-muted: #6c757d;
  --border-color: #dee2e6;
  --toggle-bg: #e9ecef;
}

.app-root.light {
  background: var(--bg);
  color: var(--color);
}

body.dark,
.app-root.dark {
  --bg: #0d1117;
  --color: #e6edf3;
  --card-bg: #161b22;
  --card-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  --input-bg: #21262d;
  --input-border: #30363d;
  --dropdown-bg: #161b22;
  --dropdown-hover: #21262d;
  --text-muted: #8b949e;
  --border-color: #30363d;
  --toggle-bg: #21262d;
}

.app-root.dark {
  background: var(--bg);
  color: var(--color);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.spinner {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: #4a90e2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
