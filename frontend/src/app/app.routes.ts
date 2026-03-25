import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'posts',
    loadComponent: () => import('./components/post-list/post-list.component').then(m => m.PostListComponent)
  },
  {
    path: 'posts/:id',
    loadComponent: () => import('./components/post-detail/post-detail.component').then(m => m.PostDetailComponent)
  },
  {
    path: 'categories',
    loadComponent: () => import('./components/category-list/category-list.component').then(m => m.CategoryListComponent)
  },
  {
    path: 'categories/:slug',
    loadComponent: () => import('./components/category-posts/category-posts.component').then(m => m.CategoryPostsComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'create-post',
    canActivate: [authGuard],
    loadComponent: () => import('./components/post-form/post-form.component').then(m => m.PostFormComponent)
  },
  {
    path: 'edit-post/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/post-form/post-form.component').then(m => m.PostFormComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./components/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
