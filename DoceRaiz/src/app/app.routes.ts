import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { perfilGuard } from './core/guards/perfil-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      {
        path: 'catalogo',
        loadComponent: () => import('./pages/catalogo/catalogo').then((m) => m.Catalogo),
      },
      {
        path: 'produto/:id',
        loadComponent: () => import('./pages/produto/produto').then((m) => m.Produto),
      },
      {
        path: 'login',
        loadComponent: () => import('./pages/login/login').then((m) => m.Login),
      },
      {
        path: 'cadastrar',
        loadComponent: () => import('./pages/cadastrar/cadastrar').then((m) => m.Cadastrar),
      },
      {
        path: 'encomendar',
        canActivate: [authGuard, perfilGuard],
        data: { title: 'Solicitar encomenda', perfil: 'CLIENTE' },
        loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage),
      },
    ],
  },
  {
    path: 'cliente',
    canActivate: [authGuard, perfilGuard],
    data: { perfil: 'CLIENTE' },
    loadComponent: () => import('./layouts/client-layout/client-layout').then((m) => m.ClientLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Painel do cliente' } },
      { path: 'perfil', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Meu perfil' } },
      { path: 'encomendas', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Minhas encomendas' } },
      { path: 'encomendas/:id', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Detalhes da encomenda' } },
    ],
  },
  {
    path: 'admin',
    canActivate: [authGuard, perfilGuard],
    data: { perfil: 'ADMIN' },
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Painel administrativo' } },
      { path: 'produtos', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Produtos' } },
      { path: 'categorias', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Categorias' } },
      { path: 'encomendas', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Encomendas' } },
      { path: 'encomendas/:id', loadComponent: () => import('./pages/placeholder/placeholder').then((m) => m.PlaceholderPage), data: { title: 'Detalhes da encomenda' } },
      { path: 'clientes', loadComponent: () => import('./pages/clientes/clientes').then((m) => m.Clientes) },
    ],
  },
  { path: '**', redirectTo: '' },
];
