<template>
  <header class="header">
    <div class="container header-inner">
      <div class="logo">
        <i class="icon-cloud-sun logo-icon"></i>
        <span class="logo-text">Weather App</span>
      </div>

      <nav class="nav">
        <RouterLink to="/" class="nav-link">
          <i class="icon-house"></i>
          {{ t.home }}
        </RouterLink>
        <RouterLink to="/favorites" class="nav-link">
          <i class="icon-star"></i>
          {{ t.favorites }}
        </RouterLink>
      </nav>

      <div class="controls">
        <div class="lang-switcher">
          <button :class="{ active: lang === 'en' }" @click="$emit('update:lang', 'en')">EN</button>
          <button :class="{ active: lang === 'uk' }" @click="$emit('update:lang', 'uk')">UK</button>
        </div>
        <button class="theme-toggle" @click="$emit('update:isDark', !isDark)" :title="isDark ? t.lightMode : t.darkMode">
          <i :class="isDark ? 'icon-sun' : 'icon-moon'"></i>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  lang: { type: String, default: 'uk' },
  isDark: { type: Boolean, default: false },
})
defineEmits(['update:lang', 'update:isDark'])

const translations = {
  en: { home: 'Home', favorites: 'Favorites', lightMode: 'Light mode', darkMode: 'Dark mode' },
  uk: { home: 'Головна', favorites: 'Обрані', lightMode: 'Світла тема', darkMode: 'Темна тема' },
}

const t = computed(() => translations[props.lang])
</script>

<style scoped>
.header {
  background: #1a1a2e;
  padding: 0 0;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
}

.header-inner {
  display: flex;
  align-items: center;
  height: 60px;
  gap: 32px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.logo-icon {
  font-size: 22px;
  color: #4a90e2;
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.3px;
  white-space: nowrap;
}

.nav {
  display: flex;
  gap: 4px;
  flex: 1;
}

.nav-link {
  color: rgba(255, 255, 255, 0.65);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 8px;
  transition: color 0.2s, background 0.2s;
}

.nav-link i {
  font-size: 16px;
}

.nav-link:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.nav-link.router-link-active {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}

.controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.lang-switcher {
  display: flex;
  gap: 4px;
}

.lang-switcher button {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.55);
  padding: 5px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  transition: all 0.2s;
}

.lang-switcher button:hover {
  border-color: rgba(255, 255, 255, 0.7);
  color: #fff;
}

.lang-switcher button.active {
  background: #fff;
  color: #1a1a2e;
  border-color: #fff;
}

.theme-toggle {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  width: 36px;
  height: 34px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  color: rgba(255, 255, 255, 0.75);
}

.theme-toggle i {
  font-size: 16px;
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
}

@media (max-width: 520px) {
  .logo-text {
    display: none;
  }
  .nav-link span {
    display: none;
  }
  .header-inner {
    gap: 16px;
  }
}
</style>
