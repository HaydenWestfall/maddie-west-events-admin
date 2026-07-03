import {
  Component,
  inject,
  signal,
  AfterViewInit,
  ElementRef,
  ViewChild,
  NgZone,
} from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

declare const google: {
  accounts: {
    id: {
      initialize(config: object): void;
      renderButton(el: HTMLElement, config: object): void;
    };
  };
};

const GOOGLE_CLIENT_ID =
  '1013347560306-pu4dvfv13rvn4f4mp4r3c5fh3ss9cior.apps.googleusercontent.com';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-brand">
          <span class="brand-name">Maddie West Events</span>
          <span class="brand-sub">Admin Portal</span>
        </div>

        <div class="login-divider"></div>

        <div class="login-body">
          <p class="login-hint">
            Sign in with your authorized Google account to continue.
          </p>

          @if (error()) {
            <div class="login-error">{{ error() }}</div>
          }

          <div class="google-btn-wrapper" #googleBtn></div>
        </div>
      </div>

      <p class="login-footer">Maddie West Events &copy; {{ year }}</p>
    </div>
  `,
  styles: [
    `
      @use '../../../styles/variables' as v;

      .login-page {
        min-height: 100vh;
        background: v.$background;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }

      .login-card {
        background: v.$surface;
        border: 1px solid v.$border;
        border-radius: v.$radius-lg;
        box-shadow: v.$shadow-md;
        width: 100%;
        max-width: 400px;
        overflow: hidden;
      }

      .login-brand {
        padding: 40px 40px 28px;
        text-align: center;
      }

      .brand-name {
        display: block;
        font-family: v.$font-ui;
        font-size: 1.4rem;
        font-weight: 600;
        letter-spacing: -0.02em;
        color: v.$text-primary;
      }

      .brand-sub {
        display: block;
        font-family: v.$font-ui;
        font-size: 0.6875rem;
        font-weight: 500;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: v.$text-secondary;
        margin-top: 8px;
      }

      .login-divider {
        height: 1px;
        background: v.$border;
      }

      .login-body {
        padding: 32px 40px 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
      }

      .login-hint {
        font-size: 0.875rem;
        color: v.$text-secondary;
        text-align: center;
        line-height: 1.6;
      }

      .login-error {
        font-size: 0.8125rem;
        color: v.$action-danger;
        text-align: center;
        padding: 10px 16px;
        border: 1px solid rgba(197, 48, 48, 0.2);
        border-radius: v.$radius-md;
        background: rgba(197, 48, 48, 0.04);
        width: 100%;
      }

      .google-btn-wrapper {
        display: flex;
        justify-content: center;
        min-height: 44px;
      }

      .login-footer {
        margin-top: 28px;
        font-size: 0.75rem;
        color: v.$text-muted;
        letter-spacing: 0;
      }
    `,
  ],
})
export class LoginComponent implements AfterViewInit {
  @ViewChild('googleBtn') googleBtnRef!: ElementRef<HTMLDivElement>;
  private auth = inject(AuthService);
  private ngZone = inject(NgZone);

  error = signal<string | null>(null);
  year = new Date().getFullYear();

  ngAfterViewInit(): void {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        auto_select: false,
        cancel_on_tap_outside: false,
        itp_support: true,
        use_fedcm_for_prompt: true,
        callback: ({ credential }: { credential: string }) => {
          this.ngZone.run(async () => {
            try {
              if (!credential) {
                this.error.set('Google sign-in did not return a credential.');
                return;
              }
              await this.auth.loginWithGoogle(credential);
            } catch (err: any) {
              const msg = err?.error?.message ?? err?.message ?? 'Sign-in failed.';
              console.error('[Login] auth error:', err);
              this.error.set(msg);
            }
          });
        },
      });
      google.accounts.id.renderButton(this.googleBtnRef.nativeElement, {
        type: 'standard',
        size: 'large',
        theme: 'outline',
        text: 'continue_with',
        logo_alignment: 'left',
        width: 280,
      });
    };
    document.head.appendChild(script);
  }
}
