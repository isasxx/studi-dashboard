<script setup>
import { computed } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';

const route = useRoute();
const router = useRouter();

/**
 * Baut die Brotkrumen-Leiste aus den "parent"-Angaben im Router,
 * z. B. Übersicht › Karten › Karte bearbeiten.
 * @returns {Array<{path: string, title: string}>} vom Start bis zur aktuellen Seite
 */
const crumbs = computed(() => {
  const list = [{ path: route.path, title: route.meta.title }];
  let parent = route.meta.parent;
  while (parent) {
    const resolved = router.resolve(parent);
    list.unshift({ path: resolved.path, title: resolved.meta.title });
    parent = resolved.meta.parent;
  }
  return list;
});
</script>

<template>
  <!-- Auf der Übersicht selbst braucht es keine Brotkrumen -->
  <nav v-if="crumbs.length > 1" class="breadcrumbs" :class="{ wide: route.meta.wide }" aria-label="Du bist hier">
    <ol>
      <li v-for="(crumb, i) in crumbs" :key="crumb.path">
        <span v-if="i === crumbs.length - 1" aria-current="page">{{ crumb.title }}</span>
        <RouterLink v-else :to="crumb.path">{{ crumb.title }}</RouterLink>
      </li>
    </ol>
  </nav>
</template>
