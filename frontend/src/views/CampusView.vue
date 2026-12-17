<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BUILDINGS, buildingFromRoom } from '../campus';
import CampusMap from '../components/CampusMap.vue';

const route = useRoute();
const router = useRouter();

// Ausgewähltes Haus: direkt (?haus=6B) oder aus dem Raum abgeleitet (?raum=6B.450)
const selected = computed(() => {
  const haus = String(route.query.haus || '').toUpperCase();
  if (BUILDINGS.some(b => b.id === haus)) return haus;
  return buildingFromRoom(route.query.raum);
});

/**
 * Wählt ein Haus aus (oder hebt die Auswahl auf, wenn es schon ausgewählt ist).
 * Die Auswahl steht in der Adresse, damit man sie teilen und zurückblättern kann.
 * @param {string} id - Hausnummer, z. B. "6B"
 */
function select(id) {
  router.replace({ path: '/campus', query: selected.value === id ? {} : { haus: id } });
}
</script>

<template>
  <main class="page page-wide">
    <h1>Campus Lichtenberg</h1>
    <p class="muted campus-address">Alt-Friedrichsfelde 60, 10315 Berlin</p>

    <div class="card campus-map">
      <CampusMap :selected="selected" @select="select" />
    </div>
  </main>
</template>
