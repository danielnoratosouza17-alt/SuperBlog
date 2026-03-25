import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PostService, Post } from '../../services/post.service';
import { CategoryService, Category } from '../../services/category.service';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { Observable, forkJoin } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    TagModule,
    SkeletonModule
  ],
  template: `
    <div class="home-page">
      <!-- Hero Section -->
      <section class="hero">
        <div class="container">
          <div class="hero-content">
            <h1>Share Your Stories With The World</h1>
            <p>Discover insightful articles, share your knowledge, and connect with a community of passionate writers.</p>
            <div class="hero-actions">
              <button
                pButton
                type="button"
                label="Start Reading"
                routerLink="/posts"
                class="p-button-primary p-button-lg">
              </button>
              <button
                pButton
                type="button"
                label="Start Writing"
                routerLink="/create-post"
                class="p-button-outlined p-button-lg">
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured Posts -->
      <section class="featured-posts">
        <div class="container">
          <div class="section-header">
            <h2>Latest Posts</h2>
            <a routerLink="/posts" class="view-all">View All <i class="pi pi-arrow-right"></i></a>
          </div>

          <div class="posts-grid" *ngIf="!loading; else loadingSkeleton">
            <article *ngFor="let post of featuredPosts" class="post-card blog-card">
              <div class="post-image" *ngIf="post.featured_image">
                <img [src]="post.featured_image" [alt]="post.title">
              </div>
              <div class="post-content">
                <div class="post-meta">
                  <p-tag [value]="post.status" [severity]="getStatusSeverity(post.status)"></p-tag>
                  <span class="reading-time">{{ post.reading_time }} min read</span>
                </div>
                <h3><a [routerLink]="['/posts', post.id]">{{ post.title }}</a></h3>
                <p class="excerpt">{{ post.excerpt }}</p>
                <div class="post-footer">
                  <span class="date">{{ post.published_at | date:'mediumDate' }}</span>
                  <button
                    pButton
                    type="button"
                    label="Read More"
                    [routerLink]="['/posts', post.id]"
                    class="p-button-text">
                  </button>
                </div>
              </div>
            </article>
          </div>

          <ng-template #loadingSkeleton>
            <div class="posts-grid">
              <article *ngFor="let i of [1,2,3]" class="post-card">
                <p-skeleton height="200px"></p-skeleton>
                <div style="padding: 1rem">
                  <p-skeleton width="30%" styleClass="mb-2"></p-skeleton>
                  <p-skeleton width="80%" height="1.5rem" styleClass="mb-2"></p-skeleton>
                  <p-skeleton width="100%" styleClass="mb-2"></p-skeleton>
                  <p-skeleton width="60%"></p-skeleton>
                </div>
              </article>
            </div>
          </ng-template>
        </div>
      </section>

      <!-- Categories -->
      <section class="categories">
        <div class="container">
          <div class="section-header">
            <h2>Browse by Category</h2>
          </div>

          <div class="categories-grid" *ngIf="!loadingCategories">
            <a
              *ngFor="let category of categories"
              [routerLink]="['/categories', category.slug]"
              class="category-card">
              <h3>{{ category.name }}</h3>
              <p *ngIf="category.description">{{ category.description }}</p>
              <span class="post-count">{{ category.post_count }} posts</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, var(--primary-100) 0%, var(--primary-50) 100%);
      padding: 5rem 0;
      text-align: center;

      .hero-content {
        max-width: 700px;
        margin: 0 auto;

        h1 {
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 1rem;
          line-height: 1.2;

          @media (max-width: 768px) {
            font-size: 2rem;
          }
        }

        p {
          font-size: 1.25rem;
          color: var(--text-color-secondary);
          margin-bottom: 2rem;
        }
      }

      .hero-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
      }
    }

    .featured-posts {
      padding: 4rem 0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;

      h2 {
        margin: 0;
        font-size: 1.75rem;
        font-weight: 700;
      }

      .view-all {
        color: var(--primary-color);
        text-decoration: none;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 0.25rem;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    .posts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .post-card {
      background: var(--surface-card);
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--surface-border);

      .post-image {
        height: 200px;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        &:hover img {
          transform: scale(1.05);
        }
      }

      .post-content {
        padding: 1.5rem;
      }

      .post-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.75rem;

        .reading-time {
          font-size: 0.75rem;
          color: var(--text-color-secondary);
        }
      }

      h3 {
        margin: 0 0 0.75rem;
        font-size: 1.25rem;
        font-weight: 600;

        a {
          color: var(--text-color);
          text-decoration: none;

          &:hover {
            color: var(--primary-color);
          }
        }
      }

      .excerpt {
        color: var(--text-color-secondary);
        font-size: 0.875rem;
        line-height: 1.6;
        margin-bottom: 1rem;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .post-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .date {
          font-size: 0.75rem;
          color: var(--text-color-secondary);
        }
      }
    }

    .categories {
      padding: 4rem 0;
      background: var(--surface-ground);
    }

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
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
      padding: 1.5rem;
      text-decoration: none;
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
      }

      h3 {
        margin: 0 0 0.5rem;
        font-size: 1.125rem;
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
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  featuredPosts: Post[] = [];
  categories: Category[] = [];
  loading = true;
  loadingCategories = true;

  constructor(
    private postService: PostService,
    private categoryService: CategoryService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    forkJoin({
      posts: this.postService.getPosts(1, 6, { status: 'published', sort: '-published_at' }),
      categories: this.categoryService.getCategories()
    }).subscribe({
      next: (result) => {
        this.featuredPosts = result.posts.data;
        this.categories = result.categories;
        this.loading = false;
        this.loadingCategories = false;
      },
      error: () => {
        this.loading = false;
        this.loadingCategories = false;
      }
    });
  }

  getStatusSeverity(status: string): 'success' | 'warning' | 'secondary' {
    switch (status) {
      case 'published':
        return 'success';
      case 'draft':
        return 'warning';
      default:
        return 'secondary';
    }
  }
}
