import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Room } from './pages/room/room';
import { Dashboard } from './pages/dashboard/dashboard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'room', component: Room },
  { path: 'game/:roomId', component: Dashboard },
];
