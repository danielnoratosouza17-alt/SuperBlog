import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService, Category } from '../../services/category.service';
import { CardModule } from 'primeng/card';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, RouterLink, CardModule, SkeletonModule],
  template: `
    <div class="category-list-page">
      <div class="container">
        <div class="page-header">
          <h1>Categories</h1>
          <p>Browse posts by topic</p>
        </div>

        <div class="categories-grid" *ngIf="!loading; else loadingSkeleton">
          <a
            *ngFor="let category of categories"
            [routerLink]="['/categories', category.slug]"
            class="category-card">
            <div class="category-icon">
              <i class="pi pi-folder"></i>
            </div>
            <h2>{{ category.name }}</h2>
            <p *ngIf="category.description">{{ category.description }}</p>
            <span class="post-count">{{ category.post_count }} posts</span>
          </a>
        </div>

        <ng-template #loadingSkeleton>
          <div class="categories-grid">
            <div *ngFor="let i of [1,2,3,4,5,6]" class="category-card">
              <p-skeleton width="60%" height="1.5rem" styleClass="mb-2"></p-skeleton>
              <p-skeleton width="100%" styleClass="mb-2"></p-skeleton>
              <p-skeleton width="40%"></p-skeleton>
            </div>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .category-list-page {
      padding: 2rem 0;
    }

    .page-header {
      text-align: center;
      margin-bottom: 3rem;

      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        margin: 0 0 0.5rem;
      }

      p {
        color: var(--text-color-secondary);
        font-size: 1.125rem;
        margin: 0;
      }
    }

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;

      @media (max-width: 768px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 480px) {
        grid-template-columns: 1fr;
      }
    }

    .category-card {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: 12px;
      padding: 2rem;
      text-decoration: none;
      text-align: center;
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);

        .category-icon {
          background: var(--primary-color);
          color: white;
        }
      }

      .category-icon {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background: var(--surface-ground);
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1rem;
        transition: background 0.2s ease, color 0.2s ease;

        i {
          font-size: 1.5rem;
        }
      }

      h2 {
        margin: 0 0 0.5rem;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text-color);
      }

      p {
        margin: 0 0 1rem;
        font-size: 0.875rem;
        color: var(--text-color-secondary);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .post-count {
        font-size: 0.75rem;
        color: var(--primary-color);
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
    }
  `]
})
export class CategoryListComponent implements OnInit {
  categories: Category[] = [];
  loading = true;

  constructor(private categoryService: CategoryService) {}

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
