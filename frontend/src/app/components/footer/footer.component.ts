import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-brand">
            <a routerLink="/" class="logo">
              <i class="pi pi-pencil"></i>
              <span>Blog</span>
            </a>
            <p class="tagline">Share your stories with the world</p>
          </div>

          <div class="footer-links">
            <div class="link-group">
              <h4>Explore</h4>
              <ul>
                <li><a routerLink="/">Home</a></li>
                <li><a routerLink="/posts">Posts</a></li>
                <li><a routerLink="/categories">Categories</a></li>
              </ul>
            </div>

            <div class="link-group">
              <h4>Account</h4>
              <ul>
                <li><a routerLink="/login">Login</a></li>
                <li><a routerLink="/register">Register</a></li>
                <li><a routerLink="/profile">Profile</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; {{ currentYear }} Blog Platform. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--surface-card);
      border-top: 1px solid var(--surface-border);
      padding: 3rem 0 1.5rem;
      margin-top: auto;
    }

    .footer-content {
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 4rem;
      margin-bottom: 2rem;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }

    .footer-brand {
      .logo {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--primary-color);
        text-decoration: none;
        margin-bottom: 0.5rem;

        i {
          font-size: 1.75rem;
        }
      }

      .tagline {
        color: var(--text-color-secondary);
        font-size: 0.875rem;
      }
    }

    .footer-links {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2rem;

      @media (max-width: 480px) {
        grid-template-columns: 1fr;
      }
    }

    .link-group {
      h4 {
        font-size: 1rem;
        font-weight: 600;
        margin-bottom: 1rem;
        color: var(--text-color);
      }

      ul {
        list-style: none;
        padding: 0;
        margin: 0;

        li {
          margin-bottom: 0.5rem;

          a {
            color: var(--text-color-secondary);
            text-decoration: none;
            font-size: 0.875rem;
            transition: color 0.2s;

            &:hover {
              color: var(--primary-color);
            }
          }
        }
      }
    }

    .footer-bottom {
      border-top: 1px solid var(--surface-border);
      padding-top: 1.5rem;
      text-align: center;

      p {
        color: var(--text-color-secondary);
        font-size: 0.875rem;
        margin: 0;
      }
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
