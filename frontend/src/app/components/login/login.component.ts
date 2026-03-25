import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

declare const google: any;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    DividerModule,
    ProgressSpinnerModule
  ],
  template: `
    <div class="login-page">
      <div class="container">
        <div class="login-container">
          <p-card styleClass="login-card">
            <ng-template pTemplate="header">
              <div class="card-header">
                <h1>Welcome Back</h1>
                <p>Sign in to continue to your account</p>
              </div>
            </ng-template>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
              <div class="form-field">
                <label for="email">Email</label>
                <input
                  id="email"
                  type="email"
                  pInputText
                  formControlName="email"
                  placeholder="Enter your email"
                  [ngClass]="{ 'ng-invalid ng-dirty': submitted && f['email']?.errors }">
                <small *ngIf="submitted && f['email']?.errors" class="error-message">
                  <span *ngIf="f['email']?.errors?.['required']">Email is required</span>
                  <span *ngIf="f['email']?.errors?.['email']">Please enter a valid email</span>
                </small>
              </div>

              <div class="form-field">
                <label for="password">Password</label>
                <p-password
                  id="password"
                  formControlName="password"
                  [toggleMask]="true"
                  [feedback]="false"
                  placeholder="Enter your password"
                  [ngClass]="{ 'ng-invalid ng-dirty': submitted && f['password']?.errors }">
                </p-password>
                <small *ngIf="submitted && f['password']?.errors?.['required']" class="error-message">
                  Password is required
                </small>
              </div>

              <button
                pButton
                type="submit"
                label="Sign In"
                [loading]="loading"
                class="p-button-primary w-full">
              </button>
            </form>

            <p-divider align="center">
              <span class="divider-text">OR</span>
            </p-divider>

            <div class="social-login">
              <div id="google-signin-button" class="google-button"></div>
            </div>

            <ng-template pTemplate="footer">
              <div class="card-footer">
                <p>Don't have an account? <a routerLink="/register">Sign up</a></p>
              </div>
            </ng-template>
          </p-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: calc(100vh - 200px);
      display: flex;
      align-items: center;
      padding: 2rem 0;
    }

    .login-container {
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

    .divider-text {
      color: var(--text-color-secondary);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .social-login {
      padding: 0 1.5rem 1.5rem;
      display: flex;
      justify-content: center;

      .google-button {
        display: flex;
        justify-content: center;
      }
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
export class LoginComponent implements OnInit, AfterViewInit {
  loginForm: FormGroup;
  loading = false;
  submitted = false;
  returnUrl: string = '/';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/']);
    }
  }

  ngAfterViewInit() {
    this.initializeGoogleSignIn();
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit() {
    this.submitted = true;

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.router.navigate([this.returnUrl]);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private initializeGoogleSignIn() {
    if (typeof google !== 'undefined') {
      google.accounts.id.initialize({
        client_id: 'YOUR_GOOGLE_CLIENT_ID',
        callback: this.handleGoogleCredentialResponse.bind(this),
        auto_select: false,
        cancel_on_tap_outside: true
      });

      google.accounts.id.renderButton(
        document.getElementById('google-signin-button'),
        {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'signin_with'
        }
      );
    }
  }

  private handleGoogleCredentialResponse(response: any) {
    this.authService.googleLogin(response.credential).subscribe({
      next: () => {
        this.router.navigate([this.returnUrl]);
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
