<script setup>
import { ref, computed, watchEffect, onMounted, onUnmounted } from 'vue';
import { setBreadcrumb } from '../breadcrumbs';
import { useRoute, RouterLink } from 'vue-router';
import { api } from '../api';
import { addSession } from '../history';

const route = useRoute();
const deckId = Number(route.params.deckId);

const deck = ref(null);
const allCards = ref([]);
const cards = ref([]);
const index = ref(0);
const flipped = ref(false);
const results = ref([]);
const error = ref('');
const loading = ref(true);

const dragX = ref(0);
const dragging = ref(false);
const flying = ref(false);
let startX = 0;
let moved = false;

const SWIPE_DISTANCE = 100;

const current = computed(() => cards.value[index.value]);
const finished = computed(() => !loading.value && cards.value.length > 0 && index.value >= cards.value.length);
const known = computed(() => results.value.filter(r => r.known));
const unknown = computed(() => results.value.filter(r => !r.known));

const cardStyle = computed(() => ({
  transform: `translateX(${dragX.value}px) rotate(${dragX.value / 20}deg)`,
  transition: dragging.value ? 'none' : 'transform 0.25s ease-out'
}));

const swipeHint = computed(() => {
  if (dragX.value > 40) return 'known';
  if (dragX.value < -40) return 'unknown';
  return '';
});

/**
 * Mischt eine Liste zufällig.
 * @param {Array} list Liste
 * @returns {Array} gemischte Liste
 */
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/**
 * Bewertet die aktuelle Karte, speichert den Lernstatus und zeigt die nächste Karte.
 * @param {boolean} isKnown true bei richtig, false bei falsch
 */
async function answer(isKnown) {
  const card = current.value;
  if (!card) return;
  results.value.push({ card, known: isKnown });

  flipped.value = false;
  dragX.value = 0;
  flying.value = false;
  index.value++;

  if (index.value >= cards.value.length) {
    addSession({
      deckId,
      deckTitle: deck.value?.title || '',
      results: results.value.map(r => ({ cardId: r.card.id, known: r.known }))
    });
  }

  try {
    await api(`/cards/${card.id}`, { method: 'PUT', body: { ...card, status: isKnown ? 'gelernt' : 'lernend' } });
  } catch (e) {
    error.value = e.message;
  }
}

/**
 * Bewegt die Karte aus dem Bild und bewertet sie.
 * @param {boolean} isKnown true bei richtig, false bei falsch
 */
function swipeOut(isKnown) {
  if (flying.value || !flipped.value) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return answer(isKnown);
  flying.value = true;
  dragX.value = (isKnown ? 1 : -1) * window.innerWidth;
  setTimeout(() => answer(isKnown), 250);
}

/**
 * Startet das Wischen der Karte.
 * @param {PointerEvent} event Berührung
 */
function onPointerDown(event) {
  if (flying.value) return;
  dragging.value = true;
  moved = false;
  startX = event.clientX;
  event.currentTarget.setPointerCapture(event.pointerId);
}

/**
 * Bewegt die Karte beim Wischen.
 * @param {PointerEvent} event Bewegung
 */
function onPointerMove(event) {
  if (!dragging.value) return;
  const dx = event.clientX - startX;
  if (Math.abs(dx) > 12) moved = true;
  dragX.value = flipped.value ? dx : dx / 4;
}

/**
 * Beendet das Wischen und bewertet die Karte oder setzt sie zurück.
 */
function onPointerUp() {
  if (!dragging.value) return;
  dragging.value = false;
  if (flipped.value && Math.abs(dragX.value) > SWIPE_DISTANCE) {
    swipeOut(dragX.value > 0);
  } else {
    dragX.value = 0;
  }
}

/**
 * Dreht die Karte um.
 */
function onCardClick() {
  if (moved) return;
  flipped.value = !flipped.value;
}

/**
 * Bewertet die Karte mit den Pfeiltasten.
 * @param {KeyboardEvent} event Tastendruck
 */
function onKey(event) {
  if (finished.value || !flipped.value) return;
  if (event.key === 'ArrowRight') swipeOut(true);
  if (event.key === 'ArrowLeft') swipeOut(false);
}

/**
 * Startet eine neue Lernrunde mit gemischten Karten.
 * @param {Array} list Karten der Runde
 */
function startRound(list) {
  cards.value = shuffle([...list]);
  results.value = [];
  index.value = 0;
  flipped.value = false;
  dragX.value = 0;
}

watchEffect(() => setBreadcrumb({ insert: [{ title: deck.value?.title }] }));

onMounted(async () => {
  window.addEventListener('keydown', onKey);
  try {
    const decks = await api('/decks');
    deck.value = decks.find(d => d.id === deckId) || null;
    const result = await api(`/cards?deck=${deckId}&size=100`);
    allCards.value = result.data;
    startRound(result.data);
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <main class="page">
    <h1>Lernen: {{ deck?.title }}</h1>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <p v-if="loading">Lade Karten …</p>

    <p v-else-if="allCards.length === 0">
      Dieser Stapel hat noch keine Karten. <RouterLink to="/cards/new">Karte anlegen</RouterLink>
    </p>

    <section v-else-if="finished" class="learn-summary">
      <h2>Übersicht</h2>
      <p class="muted">{{ known.length }} von {{ results.length }} Karten richtig</p>

      <div class="summary-columns">
        <div class="card summary-box summary-unknown">
          <h3>Falsch ({{ unknown.length }})</h3>
          <ul v-if="unknown.length">
            <li v-for="r in unknown" :key="r.card.id">{{ r.card.question }}</li>
          </ul>
        </div>
        <div class="card summary-box summary-known">
          <h3>Richtig ({{ known.length }})</h3>
          <ul v-if="known.length">
            <li v-for="r in known" :key="r.card.id">{{ r.card.question }}</li>
          </ul>
        </div>
      </div>

      <div class="actions">
        <button v-if="unknown.length" type="button" @click="startRound(unknown.map(r => r.card))">
          Falsche wiederholen
        </button>
        <button type="button" :class="{ secondary: unknown.length }" @click="startRound(allCards)">Alle nochmal</button>
        <RouterLink to="/decks" class="button secondary">Zu den Stapeln</RouterLink>
      </div>
    </section>

    <section v-else>
      <p class="muted">Karte {{ index + 1 }} von {{ cards.length }}</p>

      <div class="swipe-area">
        <span class="swipe-label left" :class="{ visible: swipeHint === 'unknown' }" aria-hidden="true">Falsch</span>
        <span class="swipe-label right" :class="{ visible: swipeHint === 'known' }" aria-hidden="true">Richtig</span>

        <button
          :key="current.id"
          type="button"
          class="flashcard"
          :class="{ flipped, 'hint-known': swipeHint === 'known', 'hint-unknown': swipeHint === 'unknown' }"
          :style="cardStyle"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @click="onCardClick"
        >
          <span class="flashcard-inner">
            <span class="flashcard-face front" :aria-hidden="flipped">
              <span class="face-label">Frage</span>
              {{ current.question }}
            </span>
            <span class="flashcard-face back" :aria-hidden="!flipped">
              <span class="face-label">Antwort</span>
              {{ current.answer }}
            </span>
          </span>
        </button>
      </div>

      <template v-if="flipped">
        <p class="muted center-text">← falsch · wischen · richtig →</p>
        <div class="actions center">
          <button type="button" class="round-button unknown" aria-label="Falsch" @click="swipeOut(false)">✕</button>
          <button type="button" class="round-button known" aria-label="Richtig" @click="swipeOut(true)">✓</button>
        </div>
      </template>
      <p v-else class="muted center-text">Tippe auf die Karte, um die Antwort zu sehen.</p>
    </section>
  </main>
</template>
