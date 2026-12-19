<script setup>
import { ref, computed, watchEffect, onMounted } from 'vue';
import { setBreadcrumb } from '../breadcrumbs';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { api } from '../api';
import { formatGrade } from '../grades';

const route = useRoute();
const router = useRouter();

const gradeId = Number(route.params.id) || null;
const isEdit = computed(() => gradeId !== null);

const moduleId = ref('');
const result = ref('grade');
const gradeInput = ref('');
const attempt = ref(1);
const date = ref('');

const modules = ref([]);
const error = ref('');
const saving = ref(false);

/**
 * Wandelt die Auswahl im Feld Ergebnis in die Daten für das Backend um.
 * @param {string} value ausgewähltes Ergebnis
 * @returns {{grade: number|null, passed?: boolean}} Daten für das Backend
 */
function toGradeData(value) {
  if (value === 'pass') return { grade: null, passed: true };
  if (value === 'fail') return { grade: null, passed: false };
  return { grade: Number(gradeInput.value.trim().replace(',', '.')) };
}

/**
 * Speichert eine neue oder geänderte Note.
 */
async function save() {
  error.value = '';
  if (!moduleId.value) {
    error.value = 'Bitte ein Modul auswählen.';
    return;
  }
  if (result.value === 'grade') {
    const grade = Number(gradeInput.value.trim().replace(',', '.'));
    if (!/^\d([.,]\d{1,2})?$/.test(gradeInput.value.trim()) || grade < 1 || grade > 5) {
      error.value = 'Bitte eine Note von 1,0 bis 5,0 eingeben.';
      return;
    }
  }

  const body = {
    moduleId: Number(moduleId.value),
    ...toGradeData(result.value),
    attempt: Number(attempt.value),
    date: date.value || null
  };

  saving.value = true;
  try {
    if (isEdit.value) {
      await api(`/grades/${gradeId}`, { method: 'PUT', body });
    } else {
      await api('/grades', { method: 'POST', body });
    }
    router.push('/grades');
  } catch (e) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}

watchEffect(() => setBreadcrumb({ insert: [{ title: modules.value.find(m => m.id === Number(moduleId.value))?.name }] }));

onMounted(async () => {
  try {
    modules.value = await api('/modules');
    if (isEdit.value) {
      const all = await api('/grades');
      const existing = all.find(g => g.id === gradeId);
      if (!existing) {
        error.value = 'Note nicht gefunden';
        return;
      }
      moduleId.value = existing.moduleId;
      if (existing.graded) {
        result.value = 'grade';
        gradeInput.value = formatGrade(existing.grade);
      } else {
        result.value = existing.passed ? 'pass' : 'fail';
      }
      attempt.value = existing.attempt;
      date.value = existing.date || '';
    }
  } catch (e) {
    error.value = e.message;
  }
});
</script>

<template>
  <main class="page">
    <h1>{{ isEdit ? 'Note bearbeiten' : 'Note eintragen' }}</h1>

    <form class="card form" @submit.prevent="save">
      <label>
        Modul
        <select v-model="moduleId" required>
          <option value="" disabled>Bitte wählen</option>
          <option v-for="m in modules" :key="m.id" :value="m.id">
            {{ m.semester }}. Sem. · {{ m.name }} ({{ m.ects }} ECTS)
          </option>
        </select>
      </label>
      <div class="inline-form">
        <label>
          Ergebnis
          <select v-model="result">
            <option value="grade">Differenziert</option>
            <optgroup label="Undifferenziert">
              <option value="pass">bestanden</option>
              <option value="fail">nicht bestanden</option>
            </optgroup>
          </select>
        </label>
        <label v-if="result === 'grade'">
          Note
          <input v-model="gradeInput" type="text" inputmode="decimal" placeholder="2,3" required>
        </label>
        <label>
          Versuch
          <select v-model="attempt">
            <option :value="1">1. Versuch</option>
            <option :value="2">2. Versuch</option>
            <option :value="3">3. Versuch</option>
            <option :value="4">4. Versuch</option>
          </select>
        </label>
        <label>
          Datum
          <input v-model="date" type="date">
        </label>
      </div>

      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <div class="actions">
        <button type="submit" :disabled="saving">{{ saving ? 'Wird gespeichert …' : 'Speichern' }}</button>
        <RouterLink to="/grades" class="button secondary">Abbrechen</RouterLink>
      </div>
    </form>
  </main>
</template>
