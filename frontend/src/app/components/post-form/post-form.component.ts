import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService, Post } from '../../services/post.service';
import { CategoryService, Category } from '../../services/category.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ChipsModule } from 'primeng/chips';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-post-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    InputTextareaModule,
    DropdownModule,
    ButtonModule,
    ChipsModule
  ],
  template: `
    <div class="post-form-page">
      <div class="container">
        <p-card styleClass="post-form-card">
          <ng-template pTemplate="header">
            <div class="card-header">
              <h1>{{ isEditMode ? 'Edit Post' : 'Create New Post' }}</h1>
            </div>
          </ng-template>

          <form [formGroup]="postForm" (ngSubmit)="onSubmit()">
            <div class="form-grid">
              <div class="form-field">
                <label for="title">Title *</label>
                <input
                  id="title"
                  type="text"
                  pInputText
                  formControlName="title"
                  placeholder="Enter post title">
                <small *ngIf="submitted && f['title'].errors" class="error-message">
                  Title is required
                </small>
              </div>

              <div class="form-field">
                <label for="category">Category *</label>
                <p-dropdown
                  id="category"
                  formControlName="category_id"
                  [options]="categories"
                  optionLabel="name"
                  optionValue="id"
                  placeholder="Select a category">
                </p-dropdown>
                <small *ngIf="submitted && f['category_id'].errors" class="error-message">
                  Category is required
                </small>
              </div>
            </div>

            <div class="form-field">
              <label for="excerpt">Excerpt</label>
              <textarea
                id="excerpt"
                pInputTextarea
                formControlName="excerpt"
                rows="3"
                placeholder="Brief summary of your post">
              </textarea>
            </div>

            <div class="form-field">
              <label for="content">Content *</label>
              <textarea
                id="content"
                pInputTextarea
                formControlName="content"
                rows="15"
                placeholder="Write your post content here...">
              </textarea>
              <small *ngIf="submitted && f['content'].errors" class="error-message">
                Content is required (minimum 100 characters)
              </small>
            </div>

            <div class="form-field">
              <label for="tags">Tags</label>
              <p-chips
                id="tags"
                formControlName="tags"
                placeholder="Add tags and press enter">
              </p-chips>
            </div>

            <div class="form-grid">
              <div class="form-field">
                <label for="featured_image">Featured Image URL</label>
                <input
                  id="featured_image"
                  type="url"
                  pInputText
                  formControlName="featured_image"
                  placeholder="https://example.com/image.jpg">
              </div>

              <div class="form-field">
                <label for="status">Status</label>
                <p-dropdown
                  id="status"
                  formControlName="status"
                  [options]="statusOptions"
                  optionLabel="label"
                  optionValue="value">
                </p-dropdown>
              </div>
            </div>

            <div class="form-actions">
              <button
                pButton
                type="button"
                label="Cancel"
                class="p-button-text"
                (click)="onCancel()">
              </button>
              <button
                pButton
                type="submit"
                [label]="isEditMode ? 'Update Post' : 'Publish Post'"
                [loading]="saving"
                class="p-button-primary">
              </button>
            </div>
          </form>
        </p-card>
      </div>
    </div>
  `,
  styles: [`
    .post-form-page {
      padding: 2rem 0;
    }

    .post-form-card {
      max-width: 900px;
      margin: 0 auto;
    }

    .card-header {
      padding: 1.5rem 1.5rem 0;

      h1 {
        margin: 0;
        font-size: 1.75rem;
        font-weight: 700;
      }
    }

    form {
      padding: 1.5rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .form-field {
      margin-bottom: 1.5rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        font-size: 0.875rem;
      }

      input, textarea, ::ng-deep .p-dropdown, ::ng-deep .p-chips {
        width: 100%;
      }

      ::ng-deep .p-chips-multiple-container {
        width: 100%;
      }
    }

    .error-message {
      color: var(--red-500);
      font-size: 0.75rem;
      margin-top: 0.25rem;
      display: block;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--surface-border);
    }
  `]
})
export class PostFormComponent implements OnInit {
  postForm: FormGroup;
  categories: Category[] = [];
  isEditMode = false;
  postId: string | null = null;
  saving = false;
  submitted = false;

  statusOptions = [
    { label: 'Draft', value: 'draft' },
    { label: 'Published', value: 'published' },
    { label: 'Archived', value: 'archived' }
  ];

  constructor(
    private fb: FormBuilder,
    private postService: PostService,
    private categoryService: CategoryService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {
    this.postForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(200)]],
      content: ['', [Validators.required, Validators.minLength(100)]],
      excerpt: ['', Validators.maxLength(500)],
      category_id: ['', Validators.required],
      tags: [[]],
      featured_image: [''],
      status: ['draft']
    });
  }

  ngOnInit() {
    this.loadCategories();

    this.postId = this.route.snapshot.paramMap.get('id');
    if (this.postId) {
      this.isEditMode = true;
      this.loadPost(this.postId);
    }
  }

  get f() {
    return this.postForm.controls;
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      }
    });
  }

  loadPost(id: string) {
    this.postService.getPost(id).subscribe({
      next: (post) => {
        this.postForm.patchValue({
          title: post.title,
          content: post.content,
          excerpt: post.excerpt,
          category_id: post.category_id,
          tags: post.tags || [],
          featured_image: post.featured_image,
          status: post.status
        });
      }
    });
  }

  onSubmit() {
    this.submitted = true;

    if (this.postForm.invalid) {
      return;
    }

    this.saving = true;

    if (this.isEditMode && this.postId) {
      this.postService.updatePost(this.postId, this.postForm.value).subscribe({
        next: (post) => {
          this.saving = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Post updated successfully'
          });
          this.router.navigate(['/posts', post.id]);
        },
        error: () => {
          this.saving = false;
        }
      });
    } else {
      this.postService.createPost(this.postForm.value).subscribe({
        next: (post) => {
          this.saving = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Post created successfully'
          });
          this.router.navigate(['/posts', post.id]);
        },
        error: () => {
          this.saving = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/posts']);
  }
}
