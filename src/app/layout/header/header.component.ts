import { Component, input } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="header">
      <div class="header-content">
        <div class="page-info">
          <h1>{{ title() }}</h1>
          @if (subtitle()) {
            <p>{{ subtitle() }}</p>
          }
        </div>
        <div class="header-actions">
          <ng-content></ng-content>
        </div>
      </div>
    </header>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .header {
      height: v.$header-height;
      background: rgba(255,255,255,0.85);
      backdrop-filter: saturate(180%) blur(8px);
      border-bottom: 1px solid v.$border;
      display: flex;
      align-items: center;
      padding: 0 v.$content-padding;
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .page-info {
      display: flex;
      align-items: baseline;
      gap: 12px;

      h1 {
        font-size: 1.0625rem;
        font-weight: 600;
        letter-spacing: -0.01em;
      }

      p {
        font-size: 0.8125rem;
        color: v.$text-secondary;
        letter-spacing: 0;
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  `]
})
export class HeaderComponent {
  title = input.required<string>();
  subtitle = input<string | undefined>(undefined);
}
