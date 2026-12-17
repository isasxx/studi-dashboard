<script setup>
import { RouterLink } from 'vue-router';
import { getAuth } from '../api';

// Kontaktadresse für das Impressum – hier die eigene E-Mail eintragen
const CONTACT_EMAIL = 'DEINE-MAIL@stud.hwr-berlin.de';

// Angemeldet? Dann führt "Zurück" zur Übersicht, sonst zum Login
const backLink = getAuth() ? '/' : '/login';
</script>

<template>
  <main class="page impressum">
    <h1>Impressum</h1>

    <section class="card">
      <h2>Verantwortlich</h2>
      <p>
        Isabelle Stranz<br>
        Studentin Informatik (B.Sc.), Hochschule für Wirtschaft und Recht Berlin<br>
        E-Mail: <a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</a>
      </p>
    </section>

    <section class="card">
      <h2>Über dieses Projekt</h2>
      <p>
        Das HWR Studi-Dashboard ist ein nicht-kommerzielles Studienprojekt im Modul Webprogrammierung
        (Wintersemester 2026). Es ist <strong>kein offizielles Angebot der HWR Berlin</strong>.
      </p>
      <p>
        Stundenplandaten: HWR Berlin (öffentlicher ICS-Export des Fachbereichs 2).<br>
        Lageplan Campus Lichtenberg: HWR Berlin.<br>
        Für die Richtigkeit der Daten wird keine Gewähr übernommen.
      </p>
    </section>

    <section class="card">
      <h2>Datenschutz</h2>
      <ul>
        <li>Gespeichert werden nur die Daten, die du selbst einträgst: Name, E-Mail, Stapel, Karten, Noten und dein gewählter Kurs.</li>
        <li>Passwörter werden nicht im Klartext gespeichert, sondern mit bcrypt verschlüsselt (gehasht).</li>
        <li>Deine Anmeldung liegt nur im Sitzungsspeicher des Browsers und ist weg, sobald du den Tab schließt.</li>
        <li>Der Lernverlauf liegt nur in deinem Browser (LocalStorage) und wird nicht an den Server geschickt.</li>
        <li>Es gibt keine Cookies, keine Werbung und kein Tracking.</li>
      </ul>
    </section>

    <RouterLink :to="backLink">Zurück</RouterLink>
  </main>
</template>
