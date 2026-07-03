import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="sidebar">
      <div class="wordmark">
        <span class="wordmark-main">Maddie West</span>
        <span class="wordmark-sub">Events</span>
      </div>

      <ul class="nav-list">
        @for (item of navItems; track item.route) {
          <li>
            <a [routerLink]="item.route"
               routerLinkActive="active"
               [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
               class="nav-link">
              <span class="material-symbols-outlined nav-icon">{{ item.icon }}</span>
              <span class="nav-label">{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>

      <div class="sidebar-footer">
        @if (user()) {
          <div class="user-info">
            <div class="user-name">{{ user()?.email }}</div>
          </div>
        }
        <button class="logout-btn" (click)="auth.logout()">
          <span class="material-symbols-outlined" style="font-size: 16px;">logout</span>
          Sign out
        </button>
      </div>
    </nav>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .sidebar {
      width: v.$sidebar-width;
      height: 100vh;
      background: v.$sidebar-bg;
      display: flex;
      flex-direction: column;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 100;
    }

    .wordmark {
      padding: 36px 28px 32px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }

    .wordmark-main {
      display: block;
      font-family: v.$font-display;
      font-style: italic;
      font-size: 1.15rem;
      font-weight: 300;
      color: #ffffff;
      letter-spacing: 1px;
    }

    .wordmark-sub {
      display: block;
      font-family: v.$font-ui;
      font-size: 0.55rem;
      font-weight: 400;
      letter-spacing: 6px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.4);
      margin-top: 2px;
    }

    .nav-list {
      list-style: none;
      padding: 20px 0;
      flex: 1;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 28px;
      font-family: v.$font-ui;
      font-size: 0.68rem;
      font-weight: 400;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.45);
      text-decoration: none;
      transition: v.$transition-base;

      &:hover, &.active {
        color: #ffffff;
        background: rgba(255,255,255,0.06);
      }

      &.active {
        border-left: 2px solid #ffffff;
        padding-left: 26px;
      }
    }

    .nav-icon {
      font-size: 18px;
      font-variation-settings: 'FILL' 0, 'wght' 300;
    }

    .nav-label { flex: 1; }

    .sidebar-footer {
      padding: 20px 28px 28px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }

    .user-info {
      margin-bottom: 16px;
    }

    .user-name {
      font-size: 0.72rem;
      font-weight: 500;
      color: rgba(255,255,255,0.7);
      letter-spacing: 0.5px;
    }

    .user-email {
      font-size: 0.62rem;
      color: rgba(255,255,255,0.3);
      margin-top: 2px;
    }

    .logout-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      background: none;
      border: none;
      cursor: pointer;
      font-family: v.$font-ui;
      font-size: 0.62rem;
      font-weight: 400;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.3);
      padding: 0;
      transition: v.$transition-base;

      &:hover { color: rgba(255,255,255,0.6); }
    }
  `]
})
export class SidebarComponent {
  auth = inject(AuthService);
  user = this.auth.user;

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'grid_view' },
    { label: 'Inquiries', route: '/inquiries', icon: 'inbox' },
    { label: 'Inventory', route: '/inventory', icon: 'inventory_2' },
  ];
}
