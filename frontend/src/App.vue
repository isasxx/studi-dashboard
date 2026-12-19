<script setup>
import { RouterView, RouterLink, useRoute } from 'vue-router';
import NavBar from './components/NavBar.vue';
import Breadcrumbs from './components/Breadcrumbs.vue';

const route = useRoute();
</script>

<template>
  <template v-if="route.meta.public !== true">
    <NavBar :key="route.fullPath" />
    <Breadcrumbs />
  </template>
  <RouterView />
  <footer class="footer">
    <RouterLink to="/impressum">Impressum</RouterLink>
  </footer>
</template>
