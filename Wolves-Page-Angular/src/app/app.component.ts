import { Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";
import { filter, map, startWith } from "rxjs";
import { CustomCursorComponent } from "./components/cursor/custom-cursor.component";
import { HeaderComponent } from "./components/layout/header/header.component";
import { SidebarComponent } from "./components/layout/sidebar/sidebar.component";
import { TransitionOverlayComponent } from "./components/layout/transition-overlay/transition-overlay.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    SidebarComponent,
    TransitionOverlayComponent,
    CustomCursorComponent,
  ],
  template: `
    <div class="cursor-none">
      <app-custom-cursor [isCafePage]="isCafePage()" />

      <div
        class="relative min-h-screen pt-16 transition-colors duration-1000 ease-in-out"
        [class]="bgClasses()"
      >
        <app-header [isCafePage]="isCafePage()" />

        @if (!isCafePage() && !isDocPage()) {
          <app-sidebar />
        }

        <main>
          <router-outlet />
        </main>

        <app-transition-overlay />
      </div>
    </div>
  `,
})
export class AppComponent {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split("?")[0]),
      startWith(this.router.url.split("?")[0] || "/"),
    ),
    { initialValue: "/" },
  );

  readonly isCafePage = computed(() => this.currentUrl() === "/cafe");
  readonly isDocPage = computed(() => this.currentUrl() === "/documentacion");
  readonly bgClasses = computed(() =>
    this.isCafePage()
      ? "bg-leche-crema text-cafe-oscuro"
      : "bg-linear-to-b from-forest-start via-forest-mid to-forest-end text-white",
  );
}
