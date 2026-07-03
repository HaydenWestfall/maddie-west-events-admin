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
      border-radius: v.$radius-lg;
      box-shadow: v.$shadow-sm;
      padding: 20px 22px;
      transition: v.$transition-base;

      &.clickable {
        cursor: pointer;
        &:hover { box-shadow: v.$shadow-md; border-color: v.$border-strong; }
      }
    }

    .stat-label {
      font-family: v.$font-ui;
      font-size: 0.8125rem;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
      color: v.$text-secondary;
      margin-bottom: 10px;
    }

    .stat-value {
      font-family: v.$font-ui;
      font-size: 2rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: v.$text-primary;
      line-height: 1.1;
      margin-bottom: 6px;
    }

    .stat-subtext {
      font-size: 0.75rem;
      color: v.$text-muted;
      letter-spacing: 0;
    }
  `]
})
export class StatCardComponent {
  label = input.required<string>();
  value = input.required<string | number>();
  subtext = input<string | undefined>(undefined);
  link = input<string | undefined>(undefined);
}
