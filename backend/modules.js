/**
 * Modulkatalog für den Notenrechner:
 * Studiengang Informatik (B.Sc.), HWR Berlin, FB Duales Studium – 210 ECTS.
 * Quelle: Studienverlaufsplan aus dem Modulhandbuch (Moodle).
 * In Semester 5 wählt man zwischen Robotik und Grafik/Multimedia,
 * deshalb steht dieses Wahlpflichtfach nur einmal im Katalog.
 */
module.exports = [
  // 1. Semester
  { name: 'Algebra und lineare Algebra', semester: 1, ects: 7 },
  { name: 'Grundlagen der Informatik', semester: 1, ects: 6 },
  { name: 'Grundlagen der Programmierung', semester: 1, ects: 5 },
  { name: 'Spezielle Programmiersprachen', semester: 1, ects: 3 },
  { name: 'Methodenkompetenzen: Wissenschaftliches Arbeiten', semester: 1, ects: 6 },
  { name: 'Praxistransfer I', semester: 1, ects: 7 },

  // 2. Semester
  { name: 'Analysis', semester: 2, ects: 7 },
  { name: 'Digitaltechnik', semester: 2, ects: 6 },
  { name: 'Objektorientierte Programmierung', semester: 2, ects: 6 },
  { name: 'Datenbanken', semester: 2, ects: 7 },
  { name: 'Sprachkompetenz: Englisch', semester: 2, ects: 3 },
  { name: 'Praxistransfer II', semester: 2, ects: 7 },

  // 3. Semester
  { name: 'Data Science', semester: 3, ects: 6 },
  { name: 'Embedded Systems', semester: 3, ects: 5 },
  { name: 'Webprogrammierung', semester: 3, ects: 5 },
  { name: 'Software-Engineering', semester: 3, ects: 7 },
  { name: 'Verteilte Systeme', semester: 3, ects: 4 },
  { name: 'Praxistransfer III', semester: 3, ects: 7 },

  // 4. Semester
  { name: 'Angewandte Mathematik', semester: 4, ects: 5 },
  { name: 'Theoretische Informatik', semester: 4, ects: 6 },
  { name: 'Fachübergreifendes Softwareprojekt', semester: 4, ects: 5 },
  { name: 'Gesellschaftliche, ethische und juristische Aspekte', semester: 4, ects: 6 },
  { name: 'Studienprojekt I', semester: 4, ects: 14 },

  // 5. Semester
  { name: 'Künstliche Intelligenz', semester: 5, ects: 4 },
  { name: 'Maschinelles Lernen', semester: 5, ects: 6 },
  { name: 'Wahlpflicht: Robotik oder Grafik/Multimedia', semester: 5, ects: 5 },
  { name: 'Betriebssysteme', semester: 5, ects: 5 },
  { name: 'Studienprojekt II', semester: 5, ects: 14 },

  // 6. Semester
  { name: 'Netzwerke', semester: 6, ects: 5 },
  { name: 'IT-Management und -Sicherheit', semester: 6, ects: 4 },
  { name: 'Mensch-Computer-Interaktion', semester: 6, ects: 4 },
  { name: 'Ausgewählte Themen der Informatik I', semester: 6, ects: 4 },
  { name: 'Ausgewählte Themen der Informatik II', semester: 6, ects: 4 },
  { name: 'Bachelorarbeit', semester: 6, ects: 12 },
  { name: 'Mündliche Bachelorprüfung', semester: 6, ects: 3 }
];
