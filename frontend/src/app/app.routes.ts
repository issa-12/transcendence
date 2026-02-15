import { Routes } from '@angular/router';
import { guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home').then((m) => m.HomeComponent),
  },
  {
    path: 'auth/login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/login').then((m) => m.LoginComponent),
  },
  {
    path: 'auth/signup',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/signup').then((m) => m.SignupComponent),
  },
  {
    path: 'books',
    loadComponent: () =>
      import('./pages/books/books').then((m) => m.BooksComponent),
  },
  {
    path: 'books/:id',
    loadComponent: () =>
      import('./pages/books/book-detail').then((m) => m.BookDetailComponent),
    },
  {
    path: 'library',
    loadComponent: () =>
      import('./pages/library/library').then((m) => m.LibraryComponent),
  },
  {
    path: 'shelves',
    loadComponent: () =>
      import('./pages/shelves/shelves').then((m) => m.ShelvesComponent),
  },
  {
    path: 'shelves/:shelfId',
    loadComponent: () =>
      import('./pages/shelves/shelf-detail').then((m) => m.ShelfDetailComponent),
  },
  {
    path: 'posts',
    loadComponent: () =>
      import('./pages/posts/posts').then((m) => m.PostsComponent),
  },
  {
    path: 'posts/:postId',
    loadComponent: () =>
      import('./pages/posts/post-detail').then((m) => m.PostDetailComponent),
  },
  {
    path: 'friends',
    loadComponent: () =>
      import('./pages/friends/friends').then((m) => m.FriendsComponent),
  },
  {
    path: 'profile/:userId',
    loadComponent: () =>
      import('./pages/profile/profile').then((m) => m.ProfileComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
