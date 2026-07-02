import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { Login } from './login/login';
import { Logout } from './logout/logout';
import { Admin } from './admin/admin';
import { Dashboard2 } from './dashboard2/dashboard2';
import { Dashboard3 } from './dashboard3/dashboard3';
import { Mahasiswa } from './mahasiswa/mahasiswa';
import { Forex } from './forex/forex';
import { Cuaca } from './cuaca/cuaca';
import { Saham } from './saham/saham';
import { otentikasiGuard } from './otentikasi-guard';

export const routes: Routes = [
  { path: "", redirectTo: "login", pathMatch: "full"},
  { path: "dashboard", component: Dashboard, canActivate: [otentikasiGuard]},
  { path: "login", component: Login },
  { path: "logout", component: Logout},
  { path: "admin", component: Admin},
  { path: "dashboard2", component: Dashboard2, canActivate: [otentikasiGuard]},
  { path: "dashboard3", component: Dashboard3},
  { path: "mahasiswa", component: Mahasiswa, canActivate: [otentikasiGuard]},
  { path: "forex", component: Forex, canActivate: [otentikasiGuard] },
  { path: "saham", component: Saham, canActivate: [otentikasiGuard]},
  { path: 'cuaca', component: Cuaca, canActivate: [otentikasiGuard]},
  
];
