import { Component, OnInit, inject, signal } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { CafeApiService } from "../../../services/cafe-api.service";

@Component({
  selector: "app-trivia-widget",
  standalone: true,
  template: `
    <div class="mt-6 p-4 rounded-lg bg-white/80 border-l-4 border-[#EEDCB3] text-[#4B3621] shadow-inner">
      <h5 class="text-sm font-bold mb-2 uppercase tracking-wider">
        Curiosidad del Día
      </h5>
      @if (isLoading()) {
        <p class="text-xs italic animate-pulse">
          Buscando un dato interesante...
        </p>
      } @else {
        <p class="text-sm">{{ trivia() }}</p>
      }
    </div>
  `,
})
export class TriviaWidgetComponent implements OnInit {
  private readonly api = inject(CafeApiService);

  readonly trivia = signal("");
  readonly isLoading = signal(true);

  async ngOnInit(): Promise<void> {
    this.isLoading.set(true);
    try {
      const data = await this.api.getTrivia();
      this.trivia.set(data.text);
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 429) {
        this.trivia.set("Ya usaste tu curiosidad del día. Vuelve más tarde.");
      } else {
        this.trivia.set(
          "Curiosidad del día no disponible. Inténtalo de nuevo más tarde."
        );
      }
    } finally {
      this.isLoading.set(false);
    }
  }
}
