import { createRouter, createWebHistory } from 'vue-router';
import { getAuth } from './api';
import { setBreadcrumb } from './breadcrumbs';
import LoginView from './views/LoginView.vue';
import RegisterView from './views/RegisterView.vue';
import DashboardView from './views/DashboardView.vue';
import DecksView from './views/DecksView.vue';
import CardsView from './views/CardsView.vue';
import CardFormView from './views/CardFormView.vue';
import LearnView from './views/LearnView.vue';
import GradesView from './views/GradesView.vue';
import GradeFormView from './views/GradeFormView.vue';
import GoalView from './views/GoalView.vue';
import TimetableView from './views/TimetableView.vue';
import ImpressumView from './views/ImpressumView.vue';

const routes = [
  { path: '/login', component: LoginView, meta: { public: true, title: 'Anmelden' } },
  { path: '/register', component: RegisterView, meta: { public: true, title: 'Registrieren' } },
  { path: '/', component: DashboardView, meta: { title: 'Dashboard' } },
  { path: '/decks', component: DecksView, meta: { title: 'Stapel', parent: '/' } },
  { path: '/cards', component: CardsView, meta: { title: 'Karten', parent: '/' } },
  { path: '/cards/new', component: CardFormView, meta: { title: 'Karte anlegen', parent: '/cards' } },
  { path: '/cards/:id/edit', component: CardFormView, meta: { title: 'Karte bearbeiten', parent: '/cards' } },
  { path: '/learn/:deckId', component: LearnView, meta: { title: 'Lernmodus', parent: '/decks' } },
  { path: '/grades', component: GradesView, meta: { title: 'Noten', parent: '/' } },
  { path: '/grades/new', component: GradeFormView, meta: { title: 'Note eintragen', parent: '/grades' } },
  { path: '/grades/:id/edit', component: GradeFormView, meta: { title: 'Note bearbeiten', parent: '/grades' } },
  { path: '/grades/goal', component: GoalView, meta: { title: 'Zielschnitt', parent: '/grades' } },
  { path: '/timetable', component: TimetableView, meta: { title: 'Stundenplan', parent: '/', wide: true } },
  { path: '/impressum', component: ImpressumView, meta: { public: true, title: 'Impressum' } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(to => {
  setBreadcrumb();
  if (!to.meta.public && !getAuth()) {
    return '/login';
  }
});

router.afterEach(to => {
  document.title = to.meta.title ? `${to.meta.title} · HWR Studi-Dashboard` : 'HWR Studi-Dashboard';
});

export default router;
