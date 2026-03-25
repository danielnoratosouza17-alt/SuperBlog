import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PostService, Post, PostListResponse } from '../../services/post.service';
import { CategoryService, Category } from '../../services/category.service';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { PaginatorModule } from 'primeng/paginator';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'app-category-posts',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    TagModule,
    PaginatorModule,
    SkeletonModule
  ],
  template: `
    <div class="category-posts-page">
      <div class="container">
        <div class="page-header" *ngIf="category">
          <h1>{{ category.name }}</h1>
          <p *ngIf="category.description">{{ category.description }}</p>
        </div>

        <div class="posts-grid" *ngIf="!loading; else loadingSkeleton">
          <article *ngFor="let post of posts" class="post-card blog-card">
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

        <div class="pagination" *ngIf="meta">
          <p-paginator
            [rows]="meta.per_page"
            [totalRecords]="meta.total"
            [first]="(meta.current_page - 1) * meta.per_page"
            (onPageChange)="onPageChange($event)"
            [showCurrentPageReport]="true"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords}">
          </p-paginator>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .category-posts-page {
      padding: 2rem 0;
    }

    .page-header {
      text-align: center;
      margin-bottom: 2rem;

      h1 {
        font-size: 2rem;
        font-weight: 700;
        margin: 0 0 0.5rem;
      }

      p {
        color: var(--text-color-secondary);
        margin: 0;
      }
    }

    .posts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;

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

    .pagination {
      display: flex;
      justify-content: center;
    }
  `]
})
export class CategoryPostsComponent implements OnInit {
  category: Category | null = null;
  posts: Post[] = [];
  meta: any = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private postService: PostService,
    private categoryService: CategoryService
  ) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.loadCategory(slug);
      this.loadPosts(slug);
    }
  }

  loadCategory(slug: string) {
    this.categoryService.getCategory(slug).subscribe({
      next: (category) => {
        this.category = category;
      }
    });
  }

  loadPosts(slug: string, page: number = 1) {
    this.loading = true;
    this.postService.getPostsByCategory(slug, page, 10).subscribe({
      next: (response: PostListResponse) => {
        this.posts = response.data;
        this.meta = response.meta;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onPageChange(event: any) {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      const page = event.page + 1;
      this.loadPosts(slug, page);
    }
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
