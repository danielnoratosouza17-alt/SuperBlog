import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule],
  template: `
    <div class="not-found-page">
      <div class="container">
        <div class="not-found-content">
          <div class="error-code">404</div>
          <h1>Page Not Found</h1>
          <p>The page you're looking for doesn't exist or has been moved.</p>
          <div class="actions">
            <button
              pButton
              type="button"
              label="Go Home"
              icon="pi pi-home"
              routerLink="/"
              class="p-button-primary p-button-lg">
            </button>
            <button
              pButton
              type="button"
              label="Browse Posts"
              icon="pi pi-book"
              routerLink="/posts"
              class="p-button-outlined p-button-lg">
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .not-found-page {
      min-height: calc(100vh - 200px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .not-found-content {
      text-align: center;
      max-width: 500px;
      margin: 0 auto;
      padding: 3rem 1rem;
    }

    .error-code {
      font-size: 8rem;
      font-weight: 800;
      line-height: 1;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-400));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 1rem;

      @media (max-width: 480px) {
        font-size: 5rem;
      }
    }

    h1 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 0.75rem;
      color: var(--text-color);
    }

    p {
      color: var(--text-color-secondary);
      font-size: 1.125rem;
      margin: 0 0 2rem;
    }

    .actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }
  `]
})
export class NotFoundComponent {}
