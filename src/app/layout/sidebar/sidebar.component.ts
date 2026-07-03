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
        <span class="wordmark-sub">Events · Admin</span>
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
            <div class="user-avatar">{{ (user()?.email ?? '?').charAt(0).toUpperCase() }}</div>
            <div class="user-email">{{ user()?.email }}</div>
          </div>
        }
        <button class="logout-btn" (click)="auth.logout()">
          <span class="material-symbols-outlined" style="font-size: 18px;">logout</span>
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
      padding: 24px 20px 20px;
    }

    .wordmark-main {
      display: block;
      font-family: v.$font-ui;
      font-size: 1.05rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #ffffff;
    }

    .wordmark-sub {
      display: block;
      font-family: v.$font-ui;
      font-size: 0.6875rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.4);
      margin-top: 3px;
    }

    .nav-list {
      list-style: none;
      padding: 8px 12px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 9px 12px;
      border-radius: v.$radius-md;
      font-family: v.$font-ui;
      font-size: 0.875rem;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
      color: rgba(255,255,255,0.6);
      text-decoration: none;
      transition: v.$transition-base;

      &:hover {
        color: #ffffff;
        background: rgba(255,255,255,0.06);
      }

      &.active {
        color: #ffffff;
        background: rgba(255,255,255,0.10);
      }
    }

    .nav-icon {
      font-size: 20px;
      font-variation-settings: 'FILL' 0, 'wght' 400;
    }

    .nav-label { flex: 1; }

    .sidebar-footer {
      padding: 14px 16px 18px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
    }

    .user-avatar {
      width: 30px;
      height: 30px;
      flex-shrink: 0;
      border-radius: v.$radius-pill;
      background: rgba(255,255,255,0.12);
      color: #ffffff;
      font-size: 0.8125rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-email {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.55);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .logout-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      background: none;
      border: none;
      border-radius: v.$radius-md;
      cursor: pointer;
      font-family: v.$font-ui;
      font-size: 0.8125rem;
      font-weight: 500;
      letter-spacing: 0;
      text-transform: none;
      color: rgba(255,255,255,0.5);
      padding: 8px 12px;
      transition: v.$transition-base;

      &:hover { color: #ffffff; background: rgba(255,255,255,0.06); }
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
