import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { AuthService, User } from '../../services/auth.service';
import { Observable } from 'rxjs';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MenubarModule,
    ButtonModule,
    AvatarModule,
    MenuModule
  ],
  template: `
    <nav class="navbar">
      <div class="container">
        <div class="navbar-content">
          <!-- Logo -->
          <a routerLink="/" class="logo">
            <i class="pi pi-pencil"></i>
            <span>Blog</span>
          </a>

          <!-- Navigation -->
          <div class="nav-links">
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              Home
            </a>
            <a routerLink="/posts" routerLinkActive="active">Posts</a>
            <a routerLink="/categories" routerLinkActive="active">Categories</a>
          </div>

          <!-- Actions -->
          <div class="nav-actions">
            <!-- Theme Toggle -->
            <button
              pButton
              type="button"
              [icon]="(isDarkMode$ | async) ? 'pi pi-sun' : 'pi pi-moon'"
              class="p-button-text p-button-rounded"
              (click)="toggleTheme()"
              pTooltip="Toggle theme">
            </button>

            <!-- Auth Buttons -->
            <ng-container *ngIf="!(currentUser$ | async); else userMenu">
              <button
                pButton
                type="button"
                label="Login"
                routerLink="/login"
                class="p-button-outlined">
              </button>
              <button
                pButton
                type="button"
                label="Register"
                routerLink="/register"
                class="p-button-primary ml-2">
              </button>
            </ng-container>

            <ng-template #userMenu>
              <div class="user-menu">
                <button
                  pButton
                  type="button"
                  label="New Post"
                  icon="pi pi-plus"
                  routerLink="/create-post"
                  class="p-button-primary mr-2">
                </button>

                <p-avatar
                  [image]="(currentUser$ | async)?.avatar"
                  [label]="getInitials((currentUser$ | async)?.name)"
                  shape="circle"
                  styleClass="cursor-pointer"
                  (click)="menu.toggle($event)">
                </p-avatar>

                <p-menu
                  #menu
                  [model]="userMenuItems"
                  [popup]="true"
                  appendTo="body">
                </p-menu>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: var(--surface-card);
      border-bottom: 1px solid var(--surface-border);
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .navbar-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-color);
      text-decoration: none;

      i {
        font-size: 1.75rem;
      }
    }

    .nav-links {
      display: flex;
      gap: 2rem;

      a {
        color: var(--text-color-secondary);
        text-decoration: none;
        font-weight: 500;
        padding: 0.5rem 0;
        position: relative;
        transition: color 0.2s;

        &:hover,
        &.active {
          color: var(--primary-color);
        }

        &.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--primary-color);
        }
      }
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .user-menu {
      display: flex;
      align-items: center;
    }

    @media (max-width: 768px) {
      .nav-links {
        display: none;
      }
    }
  `]
})
export class NavbarComponent {
  isDarkMode$ = this.themeService.darkMode$;
  currentUser$: Observable<User | null>;
  userMenuItems: MenuItem[] = [];

  constructor(
    private themeService: ThemeService,
    private authService: AuthService
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.setupUserMenu();
  }

  private setupUserMenu(): void {
    this.userMenuItems = [
      {
        label: 'Profile',
        icon: 'pi pi-user',
        routerLink: '/profile'
      },
      {
        label: 'My Posts',
        icon: 'pi pi-file-edit',
        routerLink: '/posts',
        queryParams: { author: 'me' }
      },
      { separator: true },
      {
        label: 'Logout',
        icon: 'pi pi-sign-out',
        command: () => this.authService.logout()
      }
    ];
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getInitials(name: string | undefined): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
