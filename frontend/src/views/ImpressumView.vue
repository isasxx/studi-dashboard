<script setup>
import { RouterLink } from 'vue-router';
import { getAuth } from '../api';

// Verantwortliche Personen mit ihrer HWR-E-Mail-Adresse
const AUTHORS = [
  { name: 'Isabelle Stranz', email: 's_stranzi@stud.hwr-berlin.de' },
  { name: 'Henry Wilde', email: 's_wildeh@stud.hwr-berlin.de' }
];

// Angemeldet? Dann führt "Zurück" zur Übersicht, sonst zum Login
const backLink = getAuth() ? '/' : '/login';
</script>

<template>
  <main class="page legal">
    <h1>Impressum</h1>

    <section>
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        <template v-for="author in AUTHORS" :key="author.name">{{ author.name }}<br></template>
        Studierende der Informatik (B.Sc.)<br>
        c/o Hochschule für Wirtschaft und Recht Berlin<br>
        Campus Lichtenberg<br>
        Alt-Friedrichsfelde 60<br>
        10315 Berlin
      </p>
    </section>

    <section>
      <h2>Kontakt</h2>
      <p>
        <template v-for="author in AUTHORS" :key="author.email">
          E-Mail: <a :href="`mailto:${author.email}`">{{ author.email }}</a><br>
        </template>
      </p>
    </section>

    <section>
      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>{{ AUTHORS.map(a => a.name).join(', ') }} (Anschrift wie oben)</p>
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
      <h2>Haftung für Inhalte</h2>
      <p>
        Die Inhalte dieser Anwendung wurden mit größtmöglicher Sorgfalt erstellt. Für die Richtigkeit,
        Vollständigkeit und Aktualität der Inhalte, insbesondere der aus externen Quellen übernommenen
        Stundenplandaten, wird keine Gewähr übernommen. Verbindlich sind allein die Angaben der HWR Berlin.
      </p>
    </section>

    <section>
      <h2>Urheberrecht</h2>
      <p>
        Quellcode und eigene Inhalte dieser Anwendung: {{ AUTHORS.map(a => a.name).join(', ') }}.<br>
        Lageplan Campus Lichtenberg und Stundenplandaten (ICS-Export des Fachbereichs 2): © HWR Berlin.
      </p>
    </section>

    <section>
      <h2>Datenschutz</h2>
      <p>
        Gespeichert werden nur die Daten, die Nutzerinnen und Nutzer selbst eingeben: Name, E-Mail-Adresse,
        Karteikarten, Noten und der gewählte Kurs. Passwörter werden ausschließlich als bcrypt-Hash gespeichert.
        Die Anmeldung wird nur für die Dauer der Sitzung im Browser (Session Storage) gehalten, der Lernverlauf
        ausschließlich lokal im Browser (Local Storage). Es werden keine Cookies, keine Analyse- oder Tracking-Dienste
        und keine Werbung eingesetzt. Daten werden nicht an Dritte weitergegeben.
      </p>
    </section>

    <p class="muted legal-date">Stand: Dezember 2026</p>
    <RouterLink :to="backLink">← Zurück</RouterLink>
  </main>
</template>
