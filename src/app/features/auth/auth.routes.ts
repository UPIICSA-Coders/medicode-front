import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';

export const authRoutes: Routes = [
  {
    path: '',
    providers: [provideTranslocoScope('auth')],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./login').then((m) => m.Login),
      },
      {
        path: 'recover-access',
        loadComponent: () => import('./recover-access').then((m) => m.RecoverAccess),
      },
    ],
  },
];
