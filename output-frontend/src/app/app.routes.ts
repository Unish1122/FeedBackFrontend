import { Routes } from '@angular/router';
import { authGuard, adminGuard, creatorGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  {
    path: 'auth', canActivate: [guestGuard],
    children: [
      { path: 'login',    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  { path: 'survey/:token', loadComponent: () => import('./features/public-survey/public-survey.component').then(m => m.PublicSurveyComponent) },

  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      { path: 'dashboard',                   loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'surveys',        canActivate: [creatorGuard], loadComponent: () => import('./features/surveys/survey-list/survey-list.component').then(m => m.SurveyListComponent) },
      { path: 'surveys/new',    canActivate: [creatorGuard], loadComponent: () => import('./features/survey-builder/survey-builder.component').then(m => m.SurveyBuilderComponent) },
      { path: 'surveys/:id',          canActivate: [creatorGuard], loadComponent: () => import('./features/surveys/survey-detail/survey-detail.component').then(m => m.SurveyDetailComponent) },
      { path: 'surveys/:id/edit',      canActivate: [creatorGuard], loadComponent: () => import('./features/survey-builder/survey-builder.component').then(m => m.SurveyBuilderComponent) },
      { path: 'surveys/:id/responses', canActivate: [creatorGuard], loadComponent: () => import('./features/responses/responses.component').then(m => m.ResponsesComponent) },
      { path: 'surveys/:id/analytics', canActivate: [creatorGuard], loadComponent: () => import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent) },
      { path: 'users', canActivate: [adminGuard], loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent) },
    ]
  },
  { path: '**', redirectTo: '/dashboard' }
];
