import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { ForgotPassword } from './components/forgot-password/forgot-password';
import { Dashboard } from './components/dashboard/dashboard';
import { OtpVerify } from './components/otp-verify/otp-verify';
import { SystemAdminComponent } from './dashboard/system-admin-component/system-admin-component';
import { authGuardGuard } from './auth/auth-guard-guard';
import { EmployeeComponent } from './dashboard/employee-component/employee-component';
import { OrgAdminComponent } from './dashboard/org-admin-component/org-admin-component';
import { BankAdminComponent } from './dashboard/bank-admin-component/bank-admin-component';

export const routes: Routes = [
  { path: '', redirectTo: 'register', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'otp-verify', component: OtpVerify },
  { path: 'forgot-password', component: ForgotPassword },
  // { path: 'dashboard', component: Dashboard },

  {
    path: 'dashboard/system-admin',
    component: SystemAdminComponent,
    canActivate: [authGuardGuard],
  },
  { path: 'dashboard/bank-admin', component: BankAdminComponent, canActivate: [authGuardGuard] },
  { path: 'dashboard/org-admin', component: OrgAdminComponent, canActivate: [authGuardGuard] },
  { path: 'dashboard/employee', component: EmployeeComponent, canActivate: [authGuardGuard] },

  { path: '**', redirectTo: 'login' },
];
