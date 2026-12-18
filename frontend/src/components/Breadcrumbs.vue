<script setup>
import { computed } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { crumbExtra } from '../breadcrumbs';

const route = useRoute();
const router = useRouter();

/**
 * Baut die Brotkrumen-Leiste:
 * übergeordnete Seiten (aus "parent" im Router) › Zusatz der Seite › aktuelle Seite › weitere Details,
 * z. B. Dashboard › Stapel › Statistik › Lernmodus oder Dashboard › Stundenplan › Informatik › 3. Semester › Kurs B.
 * @returns {Array<{title: string, to?: string}>} vom Start bis zur aktuellen Stelle
 */
const crumbs = computed(() => {
  const parents = [];
  let parent = route.meta.parent;
  while (parent) {
    const resolved = router.resolve(parent);
    parents.unshift({ title: resolved.meta.title, to: resolved.path });
    parent = resolved.meta.parent;
  }
  return [...parents, ...crumbExtra.insert, { title: route.meta.title }, ...crumbExtra.append];
});

/**
 * Pfeil: eine Seite zurück. Kam man von außen direkt auf diese Seite,
 * geht es stattdessen zur übergeordneten Seite.
 */
function goBack() {
  if (window.history.state?.back) {
    router.back();
  } else {
    router.push(route.meta.parent || '/');
  }
}
</script>

<template>
  <!-- Auf dem Dashboard selbst braucht es keine Brotkrumen -->
  <nav v-if="crumbs.length > 1" class="breadcrumbs" :class="{ wide: route.meta.wide }" aria-label="Du bist hier">
    <div class="breadcrumbs-inner">
      <button type="button" class="back-button" aria-label="Eine Seite zurück" @click="goBack">←</button>
      <ol>
        <li v-for="(crumb, i) in crumbs" :key="i">
          <span v-if="i === crumbs.length - 1" aria-current="page">{{ crumb.title }}</span>
          <RouterLink v-else-if="crumb.to" :to="crumb.to">{{ crumb.title }}</RouterLink>
          <span v-else>{{ crumb.title }}</span>
        </li>
      </ol>
    </div>
  </nav>
</template>
