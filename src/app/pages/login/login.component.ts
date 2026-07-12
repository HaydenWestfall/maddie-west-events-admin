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
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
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
