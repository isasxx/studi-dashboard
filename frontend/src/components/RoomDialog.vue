<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { RouterLink } from 'vue-router';
import { buildingFromRoom, campusLink } from '../campus';
import CampusMap from './CampusMap.vue';

const props = defineProps({
  // Raum, der angezeigt wird, z. B. "6B.052 (IT-L)" – null = Fenster geschlossen
  room: { type: String, default: null }
});

const emit = defineEmits(['close']);

// Das <dialog>-Element des Browsers: legt sich über die Seite, Esc schließt es
const dialog = ref(null);
const building = computed(() => buildingFromRoom(props.room));

// Fenster öffnen, sobald ein Raum gesetzt ist, und schließen, wenn er wieder null ist
watch(() => props.room, async room => {
  await nextTick();
  if (room && !dialog.value.open) dialog.value.showModal();
  if (!room && dialog.value.open) dialog.value.close();
});

/**
 * Schließt das Fenster, wenn man auf den abgedunkelten Bereich daneben tippt.
 * @param {MouseEvent} event
 */
function onBackdropClick(event) {
  if (event.target === dialog.value) dialog.value.close();
}
</script>

<template>
  <dialog ref="dialog" class="room-dialog" aria-labelledby="room-dialog-title" @close="emit('close')" @click="onBackdropClick">
    <div v-if="room" class="room-dialog-body">
      <div class="row room-dialog-head">
        <h2 id="room-dialog-title">Raum {{ room }} → Haus {{ building }}</h2>
        <button type="button" class="secondary" aria-label="Schließen" @click="dialog.close()">✕</button>
      </div>
      <CampusMap :selected="building" compact />
      <RouterLink :to="campusLink(room)" class="room-dialog-more">Großen Campusplan öffnen</RouterLink>
    </div>
  </dialog>
</template>
