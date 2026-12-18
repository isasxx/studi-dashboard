<script setup>
import { ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { getAuth, clearAuth } from '../api';

const router = useRouter();
const user = getAuth();

// Seitenleiste links (☰): Links zu den HWR-Portalen und zum Impressum
const drawer = ref(null);
const HWR_LINKS = [
  { title: 'OpenXchange', text: 'E-Mail', url: 'https://webmail.stud.hwr-berlin.de/appsuite/signin' },
  { title: 'Moodle', text: 'Kurse und Material', url: 'https://moodle.hwr-berlin.de/login/index.php' },
  { title: 'S.A.M.', text: 'Noten und Prüfungen', url: 'https://sam.hwr-berlin.de/' }
];

/**
 * Öffnet die Seitenleiste. Sie ist ein <dialog>: Esc schließt sie, und die Tastatur bleibt darin.
 */
function openDrawer() {
  drawer.value.showModal();
}

/**
 * Schließt die Seitenleiste.
 */
function closeDrawer() {
  drawer.value.close();
}

/**
 * Schließt die Seitenleiste, wenn man auf den abgedunkelten Bereich daneben tippt.
 * @param {MouseEvent} event
 */
function onDrawerClick(event) {
  if (event.target === drawer.value) closeDrawer();
}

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
    <button type="button" class="menu-button" aria-label="Menü öffnen" aria-haspopup="dialog" @click="openDrawer">
      <span class="menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
    </button>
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

  <dialog ref="drawer" class="drawer" aria-label="Menü" @click="onDrawerClick">
    <div class="drawer-body">
      <button type="button" class="drawer-close secondary" aria-label="Menü schließen" @click="closeDrawer">✕</button>
      <a v-for="link in HWR_LINKS" :key="link.url" :href="link.url" target="_blank" rel="noopener" class="drawer-link">
        <strong>{{ link.title }}</strong>
        <span class="muted">{{ link.text }} ↗</span>
      </a>
      <RouterLink to="/impressum" class="button secondary drawer-bottom" @click="closeDrawer">Impressum</RouterLink>
    </div>
  </dialog>
</template>
