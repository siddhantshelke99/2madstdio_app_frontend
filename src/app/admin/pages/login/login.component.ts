import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AdminThemeService } from '../../services/admin-theme.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="login-page" [class.is-dark]="theme() === 'dark'">
      <!-- TOP NAV BAR -->
      <header class="login-topbar">
        <a routerLink="/" class="brand-logo">
          2<b>NOMADS</b>
          <span class="brand-sub">Admin Desk</span>
        </a>

        <div class="topbar-actions">
          <button
            type="button"
            class="theme-toggle-btn"
            (click)="toggleTheme()"
            [attr.aria-label]="theme() === 'light' ? 'Switch to Dark theme' : 'Switch to Light theme'"
            [title]="theme() === 'light' ? 'Switch to Dark theme' : 'Switch to Light theme'">
            @if (theme() === 'light') {
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
              </svg>
              <span>Light Theme</span>
            } @else {
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
              </svg>
              <span>Dark Theme</span>
            }
          </button>

          <a routerLink="/" class="back-link">
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            <span class="back-label">Return to Studio Website</span>
          </a>
        </div>
      </header>

      <!-- AMBIENT GLOW & GRID -->
      <div class="glow-bg"></div>

      <!-- MAIN CONTAINER -->
      <div class="card-wrap">
        <div class="login-card">
          <!-- CARD HEADER -->
          <div class="card-header">
            <div class="status-badge">
              <span class="status-dot"></span>
              <span>{{ mode() === 'login' ? 'Restricted Studio Access' : 'Admin Password Recovery' }}</span>
            </div>

            <h1 class="login-title">
              @if (mode() === 'login') {
                Admin Portal
              } @else if (mode() === 'forgot') {
                Forgot Password
              } @else {
                Verify OTP & Reset
              }
            </h1>
            <p class="login-subtitle">
              @if (mode() === 'login') {
                Sign in to manage student admissions, client inquiries, studio courses, and communications.
              } @else if (mode() === 'forgot') {
                Enter your registered admin email address to receive a 6-digit one-time verification code.
              } @else {
                Enter the 6-digit OTP sent to <strong class="reset-email-highlight">{{ resetEmail() }}</strong> and choose your new password.
              }
            </p>
          </div>

          <!-- SESSION EXPIRED ALERT -->
          @if (sessionExpired() && mode() === 'login') {
            <div class="alert-box alert-warning">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
              <span>Your session expired. Please sign in again.</span>
            </div>
          }

          <!-- SUCCESS ALERT -->
          @if (successMessage()) {
            <div class="alert-box alert-success">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{{ successMessage() }}</span>
            </div>
          }

          <!-- ERROR ALERT -->
          @if (errorMessage()) {
            <div class="alert-box alert-danger">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <!-- LOGIN FORM -->
          @if (mode() === 'login') {
            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
              <!-- EMAIL FIELD -->
              <div class="form-group">
                <label for="adminEmail">Admin Email</label>
                <div class="input-wrap">
                  <span class="input-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                  <input
                    id="adminEmail"
                    type="email"
                    formControlName="email"
                    placeholder="dkoren@2nomadstudio.com"
                    autocomplete="username" />
                </div>
                @if (isControlInvalid(loginForm, 'email')) {
                  <span class="error-msg">Valid admin email is required.</span>
                }
              </div>

              <!-- PASSWORD FIELD -->
              <div class="form-group">
                <div class="label-row">
                  <label for="adminPassword">Password</label>
                  <button type="button" class="link-btn" (click)="switchToForgot()">
                    Forgot password?
                  </button>
                </div>
                <div class="input-wrap">
                  <span class="input-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                  </span>
                  <input
                    id="adminPassword"
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="password"
                    placeholder="••••••••••••"
                    autocomplete="current-password" />
                  <button
                    type="button"
                    class="btn-eye"
                    (click)="toggleShowPassword()"
                    aria-label="Toggle password visibility">
                    @if (showPassword()) {
                      <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/>
                      </svg>
                    } @else {
                      <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                      </svg>
                    }
                  </button>
                </div>
                @if (isControlInvalid(loginForm, 'password')) {
                  <span class="error-msg">Password must be at least 6 characters.</span>
                }
              </div>

              <!-- SUBMIT BUTTON -->
              <button type="submit" class="btn-submit" [disabled]="isLoading()">
                @if (isLoading()) {
                  <span class="spinner"></span>
                  <span>Authenticating...</span>
                } @else {
                  <span>Sign In to Dashboard →</span>
                }
              </button>
            </form>
          }

          <!-- FORGOT PASSWORD STEP 1: REQUEST OTP -->
          @if (mode() === 'forgot') {
            <form [formGroup]="forgotForm" (ngSubmit)="onRequestOtp()" class="login-form">
              <div class="form-group">
                <label for="forgotEmail">Admin Email</label>
                <div class="input-wrap">
                  <span class="input-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                  <input
                    id="forgotEmail"
                    type="email"
                    formControlName="email"
                    placeholder="dkoren@2nomadstudio.com"
                    autocomplete="email" />
                </div>
                @if (isControlInvalid(forgotForm, 'email')) {
                  <span class="error-msg">Enter a valid admin email address.</span>
                }
              </div>

              <button type="submit" class="btn-submit" [disabled]="isLoading()">
                @if (isLoading()) {
                  <span class="spinner"></span>
                  <span>Sending OTP...</span>
                } @else {
                  <span>Send 6-Digit OTP →</span>
                }
              </button>

              <button type="button" class="btn-secondary" (click)="backToLogin()">
                ← Back to Sign In
              </button>
            </form>
          }

          <!-- FORGOT PASSWORD STEP 2: VERIFY OTP & SET NEW PASSWORD -->
          @if (mode() === 'reset') {
            <form [formGroup]="resetForm" (ngSubmit)="onResetPassword()" class="login-form">
              <div class="form-group">
                <div class="label-row">
                  <label for="resetOtp">6-Digit OTP Code</label>
                  <button type="button" class="link-btn" [disabled]="isLoading()" (click)="onResendOtp()">
                    Resend OTP
                  </button>
                </div>
                <div class="input-wrap">
                  <span class="input-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
                    </svg>
                  </span>
                  <input
                    id="resetOtp"
                    type="text"
                    inputmode="numeric"
                    maxlength="6"
                    class="otp-input"
                    formControlName="otp"
                    placeholder="• • • • • •"
                    autocomplete="one-time-code" />
                </div>
                @if (isControlInvalid(resetForm, 'otp')) {
                  <span class="error-msg">Enter the 6-digit numeric OTP from your email.</span>
                }
              </div>

              <div class="form-group">
                <label for="newPassword">New Password</label>
                <div class="input-wrap">
                  <span class="input-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                  </span>
                  <input
                    id="newPassword"
                    [type]="showResetPassword() ? 'text' : 'password'"
                    formControlName="newPassword"
                    placeholder="Minimum 8 characters"
                    autocomplete="new-password" />
                  <button
                    type="button"
                    class="btn-eye"
                    (click)="toggleShowResetPassword()"
                    aria-label="Toggle new password visibility">
                    @if (showResetPassword()) {
                      <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/>
                      </svg>
                    } @else {
                      <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                      </svg>
                    }
                  </button>
                </div>
                @if (isControlInvalid(resetForm, 'newPassword')) {
                  <span class="error-msg">New password must be at least 8 characters.</span>
                }
              </div>

              <div class="form-group">
                <label for="confirmPassword">Confirm New Password</label>
                <div class="input-wrap">
                  <span class="input-icon">
                    <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </span>
                  <input
                    id="confirmPassword"
                    [type]="showResetPassword() ? 'text' : 'password'"
                    formControlName="confirmPassword"
                    placeholder="Re-enter new password"
                    autocomplete="new-password" />
                </div>
                @if (isConfirmPasswordMismatch()) {
                  <span class="error-msg">Passwords do not match.</span>
                }
              </div>

              <button type="submit" class="btn-submit" [disabled]="isLoading()">
                @if (isLoading()) {
                  <span class="spinner"></span>
                  <span>Resetting Password...</span>
                } @else {
                  <span>Verify OTP & Reset Password →</span>
                }
              </button>

              <div class="secondary-actions">
                <button type="button" class="link-btn" (click)="mode.set('forgot')">
                  ← Change Email
                </button>
                <button type="button" class="link-btn" (click)="backToLogin()">
                  Back to Sign In
                </button>
              </div>
            </form>
          }

          <!-- SECURITY FOOTER -->
          <div class="card-footer">
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
            <span>256-Bit Encrypted TLS Session · 2NOMADS Studio Pune</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      --login-bg: #f4f6f9;
      --login-topbar-bg: rgba(255, 255, 255, 0.86);
      --login-topbar-border: rgba(15, 23, 42, 0.08);
      --login-card-bg: #ffffff;
      --login-card-border: rgba(15, 23, 42, 0.1);
      --login-card-shadow: 0 24px 60px rgba(15, 23, 42, 0.08), 0 0 40px rgba(255, 77, 28, 0.06);
      --login-glow: radial-gradient(circle at 50% 0%, rgba(255, 77, 28, 0.14) 0%, rgba(244, 246, 249, 0) 70%);
      --login-text-strong: #0f172a;
      --login-text: #1e293b;
      --login-text-muted: #475569;
      --login-text-subtle: #64748b;
      --login-divider: rgba(15, 23, 42, 0.1);
      --login-input-bg: #f8fafc;
      --login-input-border: rgba(15, 23, 42, 0.16);
      --login-input-text: #0f172a;
      --login-input-icon: #64748b;
      --login-secondary-bg: #f1f5f9;
      --login-secondary-hover: #e2e8f0;
      --login-secondary-border: rgba(15, 23, 42, 0.14);
      --login-secondary-text: #334155;
      --login-error-text: #dc2626;
      --login-alert-warn-bg: #fffbeb;
      --login-alert-warn-border: rgba(217, 119, 6, 0.35);
      --login-alert-warn-text: #b45309;
      --login-alert-danger-bg: #fef2f2;
      --login-alert-danger-border: rgba(220, 38, 38, 0.3);
      --login-alert-danger-text: #b91c1c;
      --login-alert-success-bg: #f0fdf4;
      --login-alert-success-border: rgba(22, 163, 74, 0.3);
      --login-alert-success-text: #15803d;
      --login-badge-bg: rgba(255, 77, 28, 0.08);
      --login-badge-border: rgba(255, 77, 28, 0.28);

      min-height: 100vh;
      background: var(--login-bg);
      position: relative;
      display: flex;
      flex-direction: column;
      color: var(--login-text);
      font-family: var(--body);
      overflow-x: hidden;
      transition: background 0.2s ease, color 0.2s ease;
    }

    .login-page.is-dark {
      --login-bg: #09090b;
      --login-topbar-bg: rgba(9, 9, 11, 0.6);
      --login-topbar-border: rgba(255, 255, 255, 0.08);
      --login-card-bg: rgba(14, 15, 19, 0.92);
      --login-card-border: rgba(255, 255, 255, 0.12);
      --login-card-shadow: 0 30px 80px rgba(0, 0, 0, 0.7), 0 0 50px rgba(255, 77, 28, 0.08);
      --login-glow: radial-gradient(circle at 50% 0%, rgba(255, 77, 28, 0.18) 0%, rgba(9, 9, 11, 0) 70%);
      --login-text-strong: #ffffff;
      --login-text: #f5f5f7;
      --login-text-muted: rgba(245, 245, 247, 0.6);
      --login-text-subtle: rgba(255, 255, 255, 0.4);
      --login-divider: rgba(255, 255, 255, 0.15);
      --login-input-bg: #09090b;
      --login-input-border: rgba(255, 255, 255, 0.14);
      --login-input-text: #ffffff;
      --login-input-icon: rgba(255, 255, 255, 0.35);
      --login-secondary-bg: rgba(255, 255, 255, 0.04);
      --login-secondary-hover: rgba(255, 255, 255, 0.08);
      --login-secondary-border: rgba(255, 255, 255, 0.12);
      --login-secondary-text: rgba(255, 255, 255, 0.78);
      --login-error-text: #fca5a5;
      --login-alert-warn-bg: rgba(245, 158, 11, 0.12);
      --login-alert-warn-border: rgba(245, 158, 11, 0.35);
      --login-alert-warn-text: #fcd34d;
      --login-alert-danger-bg: rgba(239, 68, 68, 0.12);
      --login-alert-danger-border: rgba(239, 68, 68, 0.35);
      --login-alert-danger-text: #fca5a5;
      --login-alert-success-bg: rgba(34, 197, 94, 0.12);
      --login-alert-success-border: rgba(34, 197, 94, 0.35);
      --login-alert-success-text: #86efac;
      --login-badge-bg: rgba(255, 77, 28, 0.12);
      --login-badge-border: rgba(255, 77, 28, 0.35);
    }

    .login-topbar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 70px;
      padding: 0 5vw;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--login-topbar-border);
      z-index: 20;
      background: var(--login-topbar-bg);
      backdrop-filter: blur(16px);
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .theme-toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 7px 12px;
      border-radius: 9999px;
      background: var(--login-secondary-bg);
      border: 1px solid var(--login-secondary-border);
      color: var(--login-text-strong);
      font-family: var(--body);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s, color 0.2s;
    }

    .theme-toggle-btn:hover {
      background: var(--login-secondary-hover);
      border-color: var(--accent);
    }

    .brand-logo {
      font-family: var(--display);
      font-size: 20px;
      font-weight: 700;
      text-decoration: none;
      color: var(--login-text-strong);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand-logo b {
      color: var(--accent);
    }

    .brand-sub {
      font-size: 10px;
      font-family: var(--body);
      font-weight: 600;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--login-text-subtle);
      padding-left: 10px;
      border-left: 1px solid var(--login-divider);
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 500;
      color: var(--login-text-muted);
      text-decoration: none;
      transition: color 0.2s;
    }

    .back-link:hover {
      color: var(--accent);
    }

    @media (max-width: 640px) {
      .back-label {
        display: none;
      }
      .brand-sub {
        display: none;
      }
    }

    .glow-bg {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 800px;
      height: 450px;
      background: var(--login-glow);
      pointer-events: none;
      z-index: 1;
    }

    .card-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 100px 20px 40px;
      position: relative;
      z-index: 10;
    }

    .login-card {
      width: 100%;
      max-width: 440px;
      background: var(--login-card-bg);
      border: 1px solid var(--login-card-border);
      border-radius: 16px;
      padding: 38px 34px;
      box-shadow: var(--login-card-shadow);
      backdrop-filter: blur(24px);
    }

    @media (max-width: 480px) {
      .login-card {
        padding: 28px 20px;
      }
    }

    .card-header {
      text-align: center;
      margin-bottom: 26px;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: var(--login-badge-bg);
      border: 1px solid var(--login-badge-border);
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 12px;
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 8px var(--accent);
    }

    .login-title {
      font-family: var(--display);
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--login-text-strong);
      margin: 0 0 8px;
    }

    .login-subtitle {
      font-size: 13px;
      line-height: 1.5;
      color: var(--login-text-muted);
      margin: 0;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-group label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--login-text-muted);
    }

    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 14px;
      color: var(--login-input-icon);
      display: flex;
      align-items: center;
      pointer-events: none;
    }

    .input-wrap input {
      width: 100%;
      background: var(--login-input-bg);
      border: 1px solid var(--login-input-border);
      border-radius: 8px;
      color: var(--login-input-text);
      padding: 12px 40px 12px 38px;
      font-family: var(--body);
      font-size: 13.5px;
      outline: none;
      transition: all 0.25s;
    }

    .input-wrap input::placeholder {
      color: var(--login-text-subtle);
      opacity: 0.75;
    }

    .input-wrap input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(255, 77, 28, 0.22);
    }

    .btn-eye {
      position: absolute;
      right: 12px;
      background: none;
      border: none;
      color: var(--login-input-icon);
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 4px;
      transition: color 0.2s;
    }

    .btn-eye:hover {
      color: var(--login-text-strong);
    }

    .error-msg {
      color: var(--login-error-text);
      font-size: 11px;
    }

    .btn-submit {
      width: 100%;
      padding: 14px;
      margin-top: 6px;
      background: var(--accent);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-family: var(--body);
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(255, 77, 28, 0.35);
      transition: all 0.25s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }

    .btn-submit:hover:not(:disabled) {
      background: #ff6538;
      box-shadow: 0 12px 30px rgba(255, 77, 28, 0.5);
      transform: translateY(-1px);
    }

    .btn-submit:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }

    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid #fff;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .alert-box {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 12px;
      margin-bottom: 18px;
    }

    .alert-warning {
      background: var(--login-alert-warn-bg);
      border: 1px solid var(--login-alert-warn-border);
      color: var(--login-alert-warn-text);
    }

    .alert-danger {
      background: var(--login-alert-danger-bg);
      border: 1px solid var(--login-alert-danger-border);
      color: var(--login-alert-danger-text);
    }

    .alert-success {
      background: var(--login-alert-success-bg);
      border: 1px solid var(--login-alert-success-border);
      color: var(--login-alert-success-text);
    }

    .label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .link-btn {
      background: none;
      border: none;
      padding: 0;
      font-family: var(--body);
      font-size: 11px;
      font-weight: 600;
      color: var(--accent);
      cursor: pointer;
      transition: opacity 0.2s;
    }

    .link-btn:hover:not(:disabled) {
      text-decoration: underline;
    }

    .link-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-secondary {
      width: 100%;
      padding: 11px;
      background: var(--login-secondary-bg);
      border: 1px solid var(--login-secondary-border);
      border-radius: 8px;
      color: var(--login-secondary-text);
      font-family: var(--body);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s;
    }

    .btn-secondary:hover {
      background: var(--login-secondary-hover);
      border-color: var(--login-input-border);
    }

    .secondary-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 4px;
    }

    .otp-input {
      font-family: var(--font-mono, monospace) !important;
      letter-spacing: 0.35em;
      font-weight: 700;
    }

    .reset-email-highlight {
      color: var(--login-text-strong);
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-top: 22px;
      padding-top: 16px;
      border-top: 1px solid var(--login-divider);
      font-size: 10.5px;
      color: var(--login-text-subtle);
      text-align: center;
    }
  `],
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private themeService = inject(AdminThemeService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  theme = this.themeService.theme;
  mode = signal<'login' | 'forgot' | 'reset'>('login');
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  sessionExpired = signal(false);
  showPassword = signal(false);
  showResetPassword = signal(false);
  resetEmail = signal('');

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  forgotForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  resetForm: FormGroup = this.fb.group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  });

  private returnUrl = '/admin/dashboard';

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['sessionExpired']) {
        this.sessionExpired.set(true);
      }
      if (params['returnUrl']) {
        this.returnUrl = params['returnUrl'];
      }
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleShowPassword(): void {
    this.showPassword.update((val) => !val);
  }

  toggleShowResetPassword(): void {
    this.showResetPassword.update((val) => !val);
  }

  switchToForgot(): void {
    const typedEmail = (this.loginForm.get('email')?.value || '').trim();
    if (typedEmail) {
      this.forgotForm.patchValue({ email: typedEmail });
    }
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.mode.set('forgot');
  }

  backToLogin(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.mode.set('login');
  }

  isControlInvalid(form: FormGroup, name: string): boolean {
    const control = form.get(name);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  isConfirmPasswordMismatch(): boolean {
    const confirm = this.resetForm.get('confirmPassword');
    const newPassword = this.resetForm.get('newPassword')?.value;
    if (!confirm || !(confirm.dirty || confirm.touched)) return false;
    return confirm.value !== newPassword;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.success) {
          this.router.navigateByUrl(this.returnUrl);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        const serverMsg = err.error?.message || 'Invalid email or password.';
        this.errorMessage.set(serverMsg);
      },
    });
  }

  onRequestOtp(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    const email = this.forgotForm.value.email.trim();
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.authService.forgotPassword(email).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.resetEmail.set(email);
        this.resetForm.reset();
        this.successMessage.set(
          res.message || 'If the email is registered, a 6-digit OTP has been dispatched.'
        );
        this.mode.set('reset');
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Could not send OTP. Please try again.');
      },
    });
  }

  onResendOtp(): void {
    const email = this.resetEmail();
    if (!email) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.forgotPassword(email).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.successMessage.set(res.message || 'A fresh 6-digit OTP has been sent to your email.');
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Could not resend OTP.');
      },
    });
  }

  onResetPassword(): void {
    if (this.resetForm.invalid || this.resetForm.value.newPassword !== this.resetForm.value.confirmPassword) {
      this.resetForm.markAllAsTouched();
      if (this.resetForm.value.newPassword !== this.resetForm.value.confirmPassword) {
        this.errorMessage.set('New password and confirmation password must match.');
      }
      return;
    }

    const email = this.resetEmail();
    const { otp, newPassword } = this.resetForm.value;

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.authService.resetPassword({ email, otp: otp.trim(), newPassword }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.loginForm.patchValue({ email, password: '' });
        this.resetForm.reset();
        this.mode.set('login');
        this.successMessage.set(
          res.message || 'Password reset successfully. Please sign in with your new password.'
        );
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Invalid or expired OTP.');
      },
    });
  }
}
