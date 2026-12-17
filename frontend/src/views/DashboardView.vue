<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getAuth } from '../api';
import { getHistory, deleteSession } from '../history';
import { buildingFromRoom } from '../campus';
import CampusMap from '../components/CampusMap.vue';

const user = getAuth();

// Daten der Seite
const decks = ref([]);
const history = ref(getHistory());
const error = ref('');

// Heutige Veranstaltungen aus dem Stundenplan
const today = ref(null); // null = lädt noch, sonst { configured, events }
const todayError = ref('');

// Kleiner Campusplan: markiertes Haus und der Raum, von dem es kommt
const selectedHouse = ref(null);
const selectedRoom = ref('');
const campusSection = ref(null);

/**
 * Markiert ein Haus auf dem Campusplan (nochmal antippen hebt die Markierung auf).
 * @param {string} id - Hausnummer, z. B. "6B"
 */
function selectHouse(id) {
  selectedHouse.value = selectedHouse.value === id ? null : id;
  selectedRoom.value = '';
}

/**
 * Zeigt das Haus eines Raums auf dem Campusplan und scrollt dorthin.
 * @param {string} room - z. B. "6B.052 (IT-L)"
 */
async function showRoom(room) {
  selectedHouse.value = buildingFromRoom(room);
  selectedRoom.value = room;
  await nextTick();
  campusSection.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * Löscht einen Eintrag aus dem Lernverlauf und aktualisiert die Anzeige.
 * @param {string} id
 */
function removeSession(id) {
  deleteSession(id);
  history.value = getHistory();
}

/**
 * Formatiert ein Datum (JJJJ-MM-TT) deutsch (TT.MM.JJJJ).
 * @param {string} iso
 * @returns {string}
 */
function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

/**
 * Datum im Format JJJJ-MM-TT in deutscher Ortszeit.
 * @param {Date} date
 * @returns {string}
 */
function isoDate(date) {
  return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
}

/**
 * Uhrzeit (HH:MM) aus einem ISO-Zeitstempel.
 * @param {string} iso
 * @returns {string}
 */
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
}

/**
 * Lädt die Veranstaltungen von heute aus dem Stundenplan.
 * Es wird ein Tag mehr abgefragt und dann auf heute gefiltert, damit Zeitzonen nichts verschieben.
 */
async function loadToday() {
  const now = new Date();
  const from = isoDate(now);
  const to = isoDate(new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000));
  try {
    const data = await api(`/timetable?from=${from}&to=${to}`);
    data.events = data.events.filter(e => isoDate(new Date(e.start)) === from);
    today.value = data;
  } catch (e) {
    todayError.value = e.message;
    today.value = { configured: true, events: [] };
  }
}

// Beim Öffnen der Seite die Stapel und den heutigen Stundenplan laden
onMounted(async () => {
  loadToday();
  try {
    decks.value = await api('/decks');
  } catch (e) {
    error.value = e.message;
  }
});
</script>

<template>
  <main class="page">
    <h1>Hallo, {{ user?.name }}!</h1>

    <h2>Heute</h2>
    <p v-if="today === null" class="muted">Stundenplan wird geladen …</p>
    <p v-else-if="todayError" class="error">{{ todayError }}</p>
    <p v-else-if="!today.configured">
      Noch kein Kurs gewählt. <RouterLink to="/timetable">Stundenplan einrichten</RouterLink>
    </p>
    <p v-else-if="today.events.length === 0" class="muted">Heute keine Veranstaltungen.</p>
    <ul v-else class="list">
      <li v-for="event in today.events" :key="event.start + event.title" class="card lecture today-lecture">
        <span class="lecture-time">{{ formatTime(event.start) }} – {{ formatTime(event.end) }}</span>
        <div>
          <strong>{{ event.title }}</strong>
          <div class="muted">
            {{ event.lecturer }}<template v-if="event.lecturer && event.room"> · </template>
            <button v-if="buildingFromRoom(event.room)" type="button" class="room-link" @click="showRoom(event.room)">{{ event.room }}</button>
            <template v-else>{{ event.room }}</template>
          </div>
        </div>
      </li>
    </ul>

    <section ref="campusSection" class="section">
      <h2>Campus Lichtenberg</h2>
      <p class="muted campus-hint">
        <template v-if="selectedRoom">Raum {{ selectedRoom }} ist in Haus {{ selectedHouse }}.</template>
        <template v-else>Tippe auf einen Raum oder ein Haus, um es zu markieren.</template>
      </p>
      <div class="card campus-mini">
        <CampusMap :selected="selectedHouse" compact @select="selectHouse" />
      </div>
    </section>

    <h2 class="section">Deine Stapel</h2>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="decks.length === 0">
      Noch keine Stapel. <RouterLink to="/decks">Ersten Stapel anlegen</RouterLink>
    </p>
    <ul v-else class="list">
      <li v-for="deck in decks" :key="deck.id" class="card row">
        <strong>{{ deck.title }}</strong>
        <RouterLink :to="`/learn/${deck.id}`" class="button">Lernen</RouterLink>
      </li>
    </ul>

    <h2 class="section">Lernverlauf</h2>
    <p v-if="history.length === 0" class="muted">Noch keine Lernsitzungen.</p>
    <ul v-else class="list">
      <li v-for="h in history" :key="h.id" class="card row">
        <div>
          <strong>{{ h.deckTitle }}</strong>
          <div class="muted">{{ formatDate(h.date) }} · {{ h.right }} gewusst · {{ h.wrong }} nicht gewusst</div>
        </div>
        <button type="button" class="secondary" @click="removeSession(h.id)">Entfernen</button>
      </li>
    </ul>

  </main>
</template>
