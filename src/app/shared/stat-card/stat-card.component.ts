import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <div class="stat-card" [class.clickable]="!!link()">
      <div class="stat-label">{{ label() }}</div>
      <div class="stat-value">{{ value() }}</div>
      @if (subtext()) {
        <div class="stat-subtext">{{ subtext() }}</div>
      }
    </div>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .stat-card {
      background: v.$surface;
      border: 1px solid v.$border;
      padding: 28px 24px;
      transition: v.$transition-base;

      &.clickable {
        cursor: pointer;
        &:hover { border-color: #999; }
      }
    }

    .stat-label {
      font-family: v.$font-ui;
      font-size: 0.6rem;
      font-weight: 400;
      letter-spacing: 5px;
      text-transform: uppercase;
      color: v.$text-secondary;
      margin-bottom: 12px;
    }

    .stat-value {
      font-family: v.$font-display;
      font-style: italic;
      font-size: 2.8rem;
      font-weight: 300;
      color: v.$text-primary;
      line-height: 1;
      margin-bottom: 8px;
    }

    .stat-subtext {
      font-size: 0.7rem;
      color: v.$text-muted;
      letter-spacing: 0.5px;
    }
  `]
})
export class StatCardComponent {
  label = input.required<string>();
  value = input.required<string | number>();
  subtext = input<string | undefined>(undefined);
  link = input<string | undefined>(undefined);
}
