import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PostService, Post } from '../../services/post.service';
import { CommentService, Comment } from '../../services/comment.service';
import { AuthService } from '../../services/auth.service';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    TagModule,
    SkeletonModule,
    ConfirmDialogModule
  ],
  template: `
    <div class="post-detail-page">
      <div class="container">
        <div *ngIf="loading; else postContent">
          <div class="skeleton-content">
            <p-skeleton width="60%" height="2.5rem" styleClass="mb-3"></p-skeleton>
            <p-skeleton width="40%" height="1rem" styleClass="mb-4"></p-skeleton>
            <p-skeleton height="400px" styleClass="mb-4"></p-skeleton>
            <p-skeleton width="100%" height="1rem" styleClass="mb-2"></p-skeleton>
            <p-skeleton width="100%" height="1rem" styleClass="mb-2"></p-skeleton>
            <p-skeleton width="80%" height="1rem"></p-skeleton>
          </div>
        </div>

        <ng-template #postContent>
          <article class="post-article" *ngIf="post">
            <!-- Post Header -->
            <header class="post-header">
              <div class="post-meta">
                <p-tag [value]="post.status" [severity]="getStatusSeverity(post.status)"></p-tag>
                <span class="separator">•</span>
                <span class="date">{{ post.published_at | date:'longDate' }}</span>
                <span class="separator">•</span>
                <span class="reading-time">{{ post.reading_time }} min read</span>
              </div>

              <h1>{{ post.title }}</h1>

              <div class="post-tags" *ngIf="post.tags?.length">
                <p-tag
                  *ngFor="let tag of post.tags"
                  [value]="tag"
                  severity="info"
                  styleClass="mr-2">
                </p-tag>
              </div>
            </header>

            <!-- Featured Image -->
            <div class="featured-image" *ngIf="post.featured_image">
              <img [src]="post.featured_image" [alt]="post.title">
            </div>

            <!-- Post Content -->
            <div class="post-body" [innerHTML]="post.content"></div>

            <!-- Post Actions -->
            <div class="post-actions" *ngIf="canEdit$ | async">
              <button
                pButton
                type="button"
                label="Edit"
                icon="pi pi-pencil"
                [routerLink]="['/edit-post', post.id]"
                class="p-button-outlined mr-2">
              </button>
              <button
                pButton
                type="button"
                label="Delete"
                icon="pi pi-trash"
                class="p-button-danger p-button-outlined"
                (click)="confirmDelete()">
              </button>
            </div>
          </article>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .post-detail-page {
      padding: 2rem 0;
    }

    .skeleton-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .post-article {
      max-width: 800px;
      margin: 0 auto;
    }

    .post-header {
      margin-bottom: 2rem;
      text-align: center;

      .post-meta {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        color: var(--text-color-secondary);
        font-size: 0.875rem;

        .separator {
          opacity: 0.5;
        }
      }

      h1 {
        font-size: 2.5rem;
        font-weight: 800;
        line-height: 1.2;
        margin: 0 0 1rem;

        @media (max-width: 768px) {
          font-size: 1.75rem;
        }
      }

      .post-tags {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
    }

    .featured-image {
      margin-bottom: 2rem;
      border-radius: 12px;
      overflow: hidden;

      img {
        width: 100%;
        height: auto;
        display: block;
      }
    }

    .post-body {
      font-size: 1.125rem;
      line-height: 1.8;
      color: var(--text-color);

      ::ng-deep {
        h2, h3, h4 {
          margin-top: 2rem;
          margin-bottom: 1rem;
        }

        p {
          margin-bottom: 1.5rem;
        }

        img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
        }

        blockquote {
          border-left: 4px solid var(--primary-color);
          padding-left: 1rem;
          margin: 1.5rem 0;
          font-style: italic;
          color: var(--text-color-secondary);
        }

        code {
          background: var(--surface-ground);
          padding: 0.2rem 0.4rem;
          border-radius: 4px;
          font-family: monospace;
        }

        pre {
          background: var(--surface-ground);
          padding: 1rem;
          border-radius: 8px;
          overflow-x: auto;

          code {
            background: none;
            padding: 0;
          }
        }
      }
    }

    .post-actions {
      margin-top: 3rem;
      padding-top: 2rem;
      border-top: 1px solid var(--surface-border);
      display: flex;
      justify-content: center;
    }
  `]
})
export class PostDetailComponent implements OnInit {
  post: Post | null = null;
  loading = true;
  canEdit$: Observable<boolean> | undefined;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postService: PostService,
    private authService: AuthService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    const postId = this.route.snapshot.paramMap.get('id');
    if (postId) {
      this.loadPost(postId);
    }
  }

  loadPost(id: string) {
    this.loading = true;
    this.postService.getPost(id).subscribe({
      next: (post) => {
        this.post = post;
        this.loading = false;
        this.checkCanEdit(post);
      },
      error: () => {
        this.loading = false;
        this.router.navigate(['/404']);
      }
    });
  }

  checkCanEdit(post: Post) {
    this.canEdit$ = new Observable<boolean>(observer => {
      this.authService.currentUser$.subscribe(user => {
        observer.next(user?.id === post.author_id);
      });
    });
  }

  confirmDelete() {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      header: 'Delete Post',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deletePost();
      }
    });
  }

  deletePost() {
    if (!this.post) return;

    this.postService.deletePost(this.post.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Post has been deleted successfully'
        });
        this.router.navigate(['/posts']);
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
