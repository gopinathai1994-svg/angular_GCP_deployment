import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth-guard';

export const routes: Routes = [
    {
    path: 'login',
    loadComponent: () => import('./features/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'employee',
    loadComponent: () => import('./features/employee/employee').then(m => m.EmployeeComponent),
    canActivate: [AuthGuard] // Future proofing with AuthService
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
