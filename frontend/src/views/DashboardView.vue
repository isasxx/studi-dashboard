<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { api, getAuth } from '../api';
import { getHistory, deleteSession } from '../history';
import { campusLink } from '../campus';
import RoomDialog from '../components/RoomDialog.vue';

const user = getAuth();

// Daten der Seite
const decks = ref([]);
const history = ref(getHistory());
const error = ref('');

// Heutige Veranstaltungen aus dem Stundenplan
const today = ref(null); // null = lädt noch, sonst { configured, events }
const todayError = ref('');
const openRoom = ref(null); // Raum im kleinen Campus-Fenster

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
            <button v-if="campusLink(event.room)" type="button" class="room-link" @click="openRoom = event.room">{{ event.room }}</button>
            <template v-else>{{ event.room }}</template>
          </div>
        </div>
      </li>
    </ul>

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

    <RoomDialog :room="openRoom" @close="openRoom = null" />
  </main>
</template>
