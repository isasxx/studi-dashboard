<script setup>
import { RouterView, RouterLink, useRoute } from 'vue-router';
import NavBar from './components/NavBar.vue';
import Breadcrumbs from './components/Breadcrumbs.vue';

const route = useRoute();
</script>

<template>
  <!-- Navigation und Brotkrumen nur auf Seiten, für die man angemeldet sein muss -->
  <template v-if="route.meta.public !== true">
    <NavBar :key="route.fullPath" />
    <Breadcrumbs />
  </template>
  <!-- Hier zeigt der Router die jeweils aktuelle Seite an -->
  <RouterView />
  <footer class="footer">
    <RouterLink to="/impressum">Impressum</RouterLink>
  </footer>
</template>
