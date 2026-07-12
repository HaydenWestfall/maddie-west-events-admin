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
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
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
