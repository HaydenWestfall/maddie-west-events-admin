import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  template: `
    <div class="shell">
      <app-sidebar />
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    @use '../../../styles/variables' as v;

    .shell {
      display: flex;
      min-height: 100vh;
    }

    .main-content {
      flex: 1;
      margin-left: v.$sidebar-width;
      background: v.$background;
      min-height: 100vh;
      overflow-y: auto;
    }
  `]
})
export class AppShellComponent {}
