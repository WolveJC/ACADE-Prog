import { Injectable, inject, signal } from "@angular/core";
import { Router } from "@angular/router";

@Injectable({ providedIn: "root" })
export class TransitionService {
  private readonly router = inject(Router);

  readonly isTransitioning = signal(false);
  readonly isExiting = signal(false);
  readonly destinationPath = signal<string | null>(null);
  readonly originPath = signal<string>("/");

  private navTimer: ReturnType<typeof setTimeout> | null = null;
  private exitTimer: ReturnType<typeof setTimeout> | null = null;
  private endTimer: ReturnType<typeof setTimeout> | null = null;

  startTransition(targetPath: string): void {
    if (this.isTransitioning()) return;
    const current = this.router.url.split("?")[0] || "/";
    if (current === targetPath) return;

    this.clearTimers();
    this.originPath.set(current);
    this.destinationPath.set(targetPath);
    this.isExiting.set(false);
    this.isTransitioning.set(true);

    this.navTimer = setTimeout(() => {
      this.router.navigateByUrl(targetPath);
    }, 600);

    this.exitTimer = setTimeout(() => {
      this.isExiting.set(true);
    }, 700);

    this.endTimer = setTimeout(() => {
      this.isTransitioning.set(false);
      this.isExiting.set(false);
      this.destinationPath.set(null);
    }, 1400);
  }

  private clearTimers(): void {
    if (this.navTimer) clearTimeout(this.navTimer);
    if (this.exitTimer) clearTimeout(this.exitTimer);
    if (this.endTimer) clearTimeout(this.endTimer);
  }
}
