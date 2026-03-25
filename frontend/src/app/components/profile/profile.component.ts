import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService, User } from '../../services/auth.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule,
    AvatarModule,
    SkeletonModule
  ],
  template: `
    <div class="profile-page">
      <div class="container">
        <div class="profile-container">
          <!-- Profile Header -->
          <div class="profile-header" *ngIf="user; else headerSkeleton">
            <p-avatar
              [image]="user.avatar"
              [label]="getInitials(user.name)"
              size="xlarge"
              shape="circle"
              styleClass="profile-avatar">
            </p-avatar>
            <div class="profile-info">
              <h1>{{ user.name }}</h1>
              <p class="email">{{ user.email }}</p>
              <p class="role">
                <i class="pi pi-shield"></i>
                {{ user.role | titlecase }}
              </p>
            </div>
          </div>

          <ng-template #headerSkeleton>
            <div class="profile-header">
              <p-skeleton shape="circle" size="6rem"></p-skeleton>
              <div class="profile-info">
                <p-skeleton width="200px" height="2rem" styleClass="mb-2"></p-skeleton>
                <p-skeleton width="150px" styleClass="mb-2"></p-skeleton>
                <p-skeleton width="100px"></p-skeleton>
              </div>
            </div>
          </ng-template>

          <!-- Edit Profile Form -->
          <p-card styleClass="profile-card">
            <ng-template pTemplate="header">
              <div class="card-header">
                <h2>Edit Profile</h2>
              </div>
            </ng-template>

            <form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
              <div class="form-field">
                <label for="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  pInputText
                  formControlName="name"
                  placeholder="Enter your full name"
                  [ngClass]="{ 'ng-invalid ng-dirty': submitted && f['name'].errors }">
                <small *ngIf="submitted && f['name'].errors" class="error-message">
                  <span *ngIf="f['name'].errors['required']">Name is required</span>
                  <span *ngIf="f['name'].errors['minlength']">Name must be at least 2 characters</span>
                </small>
              </div>

              <div class="form-field">
                <label for="bio">Bio</label>
                <textarea
                  id="bio"
                  pInputTextarea
                  formControlName="bio"
                  rows="4"
                  placeholder="Tell us about yourself...">
                </textarea>
              </div>

              <div class="form-field">
                <label for="avatar">Avatar URL</label>
                <input
                  id="avatar"
                  type="url"
                  pInputText
                  formControlName="avatar"
                  placeholder="https://example.com/avatar.jpg">
              </div>

              <div class="form-actions">
                <button
                  pButton
                  type="submit"
                  label="Save Changes"
                  icon="pi pi-check"
                  [loading]="saving"
                  class="p-button-primary">
                </button>
              </div>
            </form>
          </p-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page {
      padding: 2rem 0;
    }

    .profile-container {
      max-width: 700px;
      margin: 0 auto;
    }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 2rem;
      margin-bottom: 2rem;
      padding: 2rem;
      background: var(--surface-card);
      border-radius: 16px;
      border: 1px solid var(--surface-border);

      @media (max-width: 480px) {
        flex-direction: column;
        text-align: center;
      }
    }

    ::ng-deep .profile-avatar {
      font-size: 2rem;
      width: 6rem !important;
      height: 6rem !important;
    }

    .profile-info {
      h1 {
        margin: 0 0 0.25rem;
        font-size: 1.75rem;
        font-weight: 700;
      }

      .email {
        margin: 0 0 0.5rem;
        color: var(--text-color-secondary);
        font-size: 0.875rem;
      }

      .role {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--primary-color);
        font-size: 0.875rem;
        font-weight: 500;
      }
    }

    .card-header {
      padding: 1.5rem 1.5rem 0;

      h2 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
      }
    }

    form {
      padding: 1.5rem;
    }

    .form-field {
      margin-bottom: 1.5rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        font-size: 0.875rem;
      }

      input, textarea {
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
      padding-top: 1rem;
      border-top: 1px solid var(--surface-border);
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  profileForm: FormGroup;
  saving = false;
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private messageService: MessageService
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      bio: [''],
      avatar: ['']
    });
  }

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.user = user;
        this.profileForm.patchValue({
          name: user.name,
          bio: user.bio || '',
          avatar: user.avatar || ''
        });
      }
    });
  }

  get f() {
    return this.profileForm.controls;
  }

  onSubmit() {
    this.submitted = true;

    if (this.profileForm.invalid) {
      return;
    }

    this.saving = true;
    this.authService.updateProfile(this.profileForm.value).subscribe({
      next: (user) => {
        this.saving = false;
        this.submitted = false;
      },
      error: () => {
        this.saving = false;
      }
    });
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
