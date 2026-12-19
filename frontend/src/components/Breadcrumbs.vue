<script setup>
import { computed } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { crumbExtra } from '../breadcrumbs';

const route = useRoute();
const router = useRouter();

/**
 * Erstellt die Einträge der Brotkrumen.
 * @returns {Array<{title: string, to?: string}>} Einträge vom Dashboard bis zur aktuellen Seite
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
 * Geht eine Seite zurück.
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
