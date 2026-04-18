import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { HeaderComponent } from './header.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, HeaderComponent],
  template: `
    <div class="layout-matrix">

      <div class="ambient-glow">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
      </div>

      <app-sidebar></app-sidebar>

      <div class="command-center">
        <app-header></app-header>

        <!-- ✅ FIX: only THIS scrolls -->
        <main class="viewport-stage">
          <div class="stage-inner">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>

    </div>
  `,
  styles: [`
    .layout-matrix {
      display: flex;
      min-height: 100vh;
      background: #020617;
      position: relative;
    }

    .ambient-glow {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
    }

    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(160px);
      opacity: 0.1;
    }

    .orb-1 {
      width: 800px;
      height: 800px;
      background: radial-gradient(circle, #3b82f6 0%, transparent 70%);
      top: -20%;
      right: -10%;
    }

    .orb-2 {
      width: 700px;
      height: 700px;
      background: radial-gradient(circle, #1e293b 0%, transparent 70%);
      bottom: -10%;
      left: 20%;
    }

    /* ✅ IMPORTANT FIX */
   .command-center {
  flex: 1;
  min-width: 0; /* ✅ PREVENT FLEX BLOWOUT */
  margin-left: 300px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;   /* ✅ allow expansion */
  position: relative;
  z-index: 1;
}

    /* ✅ ONLY SCROLL AREA */
    .viewport-stage {
      flex: 1;
      min-width: 0; /* ✅ PREVENT FLEX BLOWOUT */
      overflow-y: auto;
    }

    .stage-inner {
      padding: 48px;
      min-height: 100%;
      width: 100%;
      margin: 0 auto;
    }

    @media (max-width: 1024px) {
      .command-center {
        margin-left: 0;
      }

      .stage-inner {
        padding: 24px;
      }
    }
  `]
})
export class MainLayoutComponent {}