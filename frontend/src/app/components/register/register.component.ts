import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule
  ],
  template: `
    <div class="register-page">
      <div class="container">
        <div class="register-container">
          <p-card styleClass="register-card">
            <ng-template pTemplate="header">
              <div class="card-header">
                <h1>Create Account</h1>
                <p>Join our community of writers</p>
              </div>
            </ng-template>

            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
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
                <label for="email">Email</label>
                <input
                  id="email"
                  type="email"
                  pInputText
                  formControlName="email"
                  placeholder="Enter your email"
                  [ngClass]="{ 'ng-invalid ng-dirty': submitted && f['email'].errors }">
                <small *ngIf="submitted && f['email'].errors" class="error-message">
                  <span *ngIf="f['email'].errors['required']">Email is required</span>
                  <span *ngIf="f['email'].errors['email']">Please enter a valid email</span>
                </small>
              </div>

              <div class="form-field">
                <label for="password">Password</label>
                <p-password
                  id="password"
                  formControlName="password"
                  [toggleMask]="true"
                  placeholder="Create a password"
                  [ngClass]="{ 'ng-invalid ng-dirty': submitted && f['password'].errors }">
                </p-password>
                <small *ngIf="submitted && f['password'].errors" class="error-message">
                  <span *ngIf="f['password'].errors['required']">Password is required</span>
                  <span *ngIf="f['password'].errors['minlength']">Password must be at least 8 characters</span>
                </small>
              </div>

              <div class="form-field">
                <label for="confirmPassword">Confirm Password</label>
                <p-password
                  id="confirmPassword"
                  formControlName="confirmPassword"
                  [toggleMask]="true"
                  [feedback]="false"
                  placeholder="Confirm your password"
                  [ngClass]="{ 'ng-invalid ng-dirty': submitted && f['confirmPassword'].errors }">
                </p-password>
                <small *ngIf="submitted && f['confirmPassword'].errors" class="error-message">
                  <span *ngIf="f['confirmPassword'].errors['required']">Please confirm your password</span>
                  <span *ngIf="f['confirmPassword'].errors['mustMatch']">Passwords do not match</span>
                </small>
              </div>

              <button
                pButton
                type="submit"
                label="Create Account"
                [loading]="loading"
                class="p-button-primary w-full">
              </button>
            </form>

            <ng-template pTemplate="footer">
              <div class="card-footer">
                <p>Already have an account? <a routerLink="/login">Sign in</a></p>
              </div>
            </ng-template>
          </p-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-page {
      min-height: calc(100vh - 200px);
      display: flex;
      align-items: center;
      padding: 2rem 0;
    }

    .register-container {
      max-width: 420px;
      margin: 0 auto;
    }

    .card-header {
      text-align: center;
      padding: 1.5rem 1.5rem 0;

      h1 {
        margin: 0 0 0.5rem;
        font-size: 1.75rem;
        font-weight: 700;
      }

      p {
        margin: 0;
        color: var(--text-color-secondary);
      }
    }

    form {
      padding: 1.5rem;
    }

    .form-field {
      margin-bottom: 1.25rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        font-size: 0.875rem;
      }

      input, ::ng-deep .p-password {
        width: 100%;
      }

      ::ng-deep .p-password-input {
        width: 100%;
      }
    }

    .error-message {
      color: var(--red-500);
      font-size: 0.75rem;
      margin-top: 0.25rem;
      display: block;
    }

    .card-footer {
      text-align: center;
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--surface-border);

      p {
        margin: 0;
        font-size: 0.875rem;
        color: var(--text-color-secondary);
      }

      a {
        color: var(--primary-color);
        text-decoration: none;
        font-weight: 500;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, {
      validators: this.mustMatch('password', 'confirmPassword')
    });
  }

  get f() {
    return this.registerForm.controls;
  }

  onSubmit() {
    this.submitted = true;

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    const { confirmPassword, ...registerData } = this.registerForm.value;

    this.authService.register(registerData).subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private mustMatch(controlName: string, matchingControlName: string) {
    return (formGroup: FormGroup) => {
      const control = formGroup.controls[controlName];
      const matchingControl = formGroup.controls[matchingControlName];

      if (matchingControl.errors && !matchingControl.errors['mustMatch']) {
        return;
      }

      if (control.value !== matchingControl.value) {
        matchingControl.setErrors({ mustMatch: true });
      } else {
        matchingControl.setErrors(null);
      }
    };
  }
}
