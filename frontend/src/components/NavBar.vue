<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { getAuth, clearAuth } from '../api';

const router = useRouter();
const user = getAuth();

// Menü mit den Links zu den HWR-Portalen (☰ ganz links)
const menuOpen = ref(false);
const menu = ref(null);
const HWR_LINKS = [
  { title: 'OpenXchange', text: 'E-Mail', url: 'https://webmail.stud.hwr-berlin.de/appsuite/signin' },
  { title: 'Moodle', text: 'Kurse und Material', url: 'https://moodle.hwr-berlin.de/login/index.php' },
  { title: 'S.A.M.', text: 'Noten und Prüfungen', url: 'https://sam.hwr-berlin.de/' }
];

/**
 * Schließt das Menü, wenn man daneben tippt.
 * @param {MouseEvent} event
 */
function onOutsideClick(event) {
  if (menuOpen.value && menu.value && !menu.value.contains(event.target)) menuOpen.value = false;
}

/**
 * Schließt das Menü mit der Esc-Taste.
 * @param {KeyboardEvent} event
 */
function onEscape(event) {
  if (event.key === 'Escape') menuOpen.value = false;
}

onMounted(() => {
  document.addEventListener('click', onOutsideClick);
  document.addEventListener('keydown', onEscape);
});
onUnmounted(() => {
  document.removeEventListener('click', onOutsideClick);
  document.removeEventListener('keydown', onEscape);
});

/**
 * Meldet die Person ab und geht zur Login-Seite.
 */
function logout() {
  clearAuth();
  router.push('/login');
}
</script>

<template>
  <nav class="nav">
    <div ref="menu" class="nav-menu">
      <button
        type="button"
        class="menu-button"
        :aria-expanded="menuOpen"
        aria-controls="hwr-menu"
        aria-label="HWR-Portale"
        @click="menuOpen = !menuOpen"
      >
        <span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
      <div v-if="menuOpen" id="hwr-menu" class="menu-panel">
        <p class="menu-title">HWR-Portale</p>
        <a v-for="link in HWR_LINKS" :key="link.url" :href="link.url" target="_blank" rel="noopener">
          <strong>{{ link.title }}</strong>
          <span class="muted">{{ link.text }} ↗</span>
        </a>
      </div>
    </div>
    <RouterLink to="/" class="brand">Dashboard</RouterLink>
    <div class="nav-links">
      <RouterLink to="/timetable">Stundenplan</RouterLink>
      <RouterLink to="/decks">Stapel</RouterLink>
      <RouterLink to="/cards">Karten</RouterLink>
      <RouterLink to="/grades">Noten</RouterLink>
    </div>
    <div class="nav-user">
      <span>{{ user?.name }}</span>
      <button class="secondary" @click="logout">Abmelden</button>
    </div>
  </nav>
</template>
