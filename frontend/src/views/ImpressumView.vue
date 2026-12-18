<script setup>
import { RouterLink } from 'vue-router';
import { getAuth } from '../api';

// Verantwortliche Personen mit ihrer HWR-E-Mail-Adresse
const AUTHORS = [
  { name: 'Isabelle Stranz', email: 's_stranz@stud.hwr-berlin.de' },
  { name: 'Henry Wilde', email: 's_wilde@stud.hwr-berlin.de' }
];

// Angemeldet? Dann führt "Zurück" zum Dashboard, sonst zum Login
const backLink = getAuth() ? '/' : '/login';
</script>

<template>
  <main class="page legal">
    <h1>Impressum</h1>

    <section class="card legal-facts">
      <h2>Angaben</h2>
      <dl>
        <dt>Name</dt>
        <dd>
          <span v-for="author in AUTHORS" :key="author.name" class="legal-line">
            <strong>{{ author.name }}</strong>, Studierende Informatik (B.Sc.)
          </span>
        </dd>

        <dt>Anschrift</dt>
        <dd>
          <span class="legal-line">Hochschule für Wirtschaft und Recht Berlin</span>
          <span class="legal-line">Campus Lichtenberg</span>
          <span class="legal-line">Alt-Friedrichsfelde 60, 10315 Berlin</span>
        </dd>

        <dt>E-Mail</dt>
        <dd>
          <a v-for="author in AUTHORS" :key="author.email" :href="`mailto:${author.email}`" class="legal-line">
            {{ author.email }}
          </a>
        </dd>
      </dl>
    </section>

    <section>
      <h2>Hinweis</h2>
      <p>
        Das HWR Studi-Dashboard ist ein nicht-kommerzielles Studienprojekt im Modul Webprogrammierung
        (Wintersemester 2026/27) an der HWR Berlin. Es ist kein offizielles Angebot der
        Hochschule für Wirtschaft und Recht Berlin.
      </p>
    </section>

    <section>
      <h2>Urheberrecht</h2>
      <p>
        Quellcode und eigene Inhalte dieser Anwendung: {{ AUTHORS.map(a => a.name).join(', ') }}.<br>
        Lageplan Campus Lichtenberg und Stundenplandaten: © HWR Berlin.
      </p>
    </section>

    <section>
      <h2>Datenschutz</h2>
      <p>
        Gespeichert werden nur die Daten, die Nutzerinnen und Nutzer selbst eingeben: Name, E-Mail-Adresse,
        Karteikarten, Noten und der gewählte Kurs. Passwörter werden ausschließlich verschlüsselt gespeichert.
        Die Anmeldung wird nur für die Dauer der Sitzung im Browser gehalten, der Lernverlauf
        ausschließlich lokal im Browser. Es werden keine Cookies, keine Analyse- oder Tracking-Dienste
        und keine Werbung eingesetzt. Daten werden nicht an Dritte weitergegeben.
      </p>
    </section>

    <p class="muted legal-date">Stand: Dezember 2026</p>
    <RouterLink :to="backLink">← Zurück</RouterLink>
  </main>
</template>
