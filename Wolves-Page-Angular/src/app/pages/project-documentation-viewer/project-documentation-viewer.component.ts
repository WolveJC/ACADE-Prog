import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  signal,
} from "@angular/core";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

const DOCUMENT_PATH = "/docs/doc_proj.pdf";

@Component({
  selector: "app-project-documentation-viewer",
  standalone: true,
  template: `
    <div
      #pdfContainer
      class="p-8 rounded-lg shadow-2xl transition-all duration-500 max-w-7xl mx-auto border"
      [class]="themeClasses()"
    >
      <div class="flex justify-between items-center mb-6 pb-4 border-b border-current">
        <button
          type="button"
          (click)="toggleTheme()"
          [attr.aria-label]="isDarkMode() ? 'Modo claro' : 'Modo oscuro'"
          class="p-2 rounded-full hover:opacity-80 transition leaf-trigger"
        >
          @if (isDarkMode()) {
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0-5a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1zm0 18a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zM4.22 5.64a1 1 0 0 1 1.42-1.42l1.41 1.42a1 1 0 1 1-1.41 1.41L4.22 5.64zm12.73 12.72a1 1 0 0 1 1.41-1.41l1.42 1.41a1 1 0 0 1-1.42 1.42l-1.41-1.42zM2 13a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2H2zm18 0a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2h-2zM5.64 19.78a1 1 0 0 1-1.42-1.42l1.42-1.41a1 1 0 1 1 1.41 1.41l-1.41 1.42zM18.36 7.05a1 1 0 0 1-1.41-1.41l1.41-1.42a1 1 0 1 1 1.42 1.42l-1.42 1.41z"/>
            </svg>
          } @else {
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
            </svg>
          }
        </button>

        <span class="text-xl font-serif font-bold">
          {{ numPages() ? 'Página ' + pageNumber() + ' de ' + numPages() : 'Cargando...' }}
        </span>

        <a
          [href]="documentPath"
          [download]="'reporte-proyectos-' + currentYear + '.pdf'"
          class="p-2 rounded-full hover:opacity-80 transition leaf-trigger"
          aria-label="Descargar PDF"
        >
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 20h14v-2H5v2zm7-18v10.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V2h2z"/>
          </svg>
        </a>
      </div>

      @if (errorMessage()) {
        <p class="text-center text-red-500 font-bold p-10 mx-auto">
          {{ errorMessage() }}
        </p>
      } @else {
        <div class="flex flex-col items-center">
          @if (isLoading()) {
            <p class="text-center font-bold animate-pulse p-10 mx-auto">
              Cargando Reporte...
            </p>
          }
          <div
            class="pdf-texture page-flip w-full max-w-4xl mx-auto flex justify-center overflow-hidden"
            [class.hidden]="isLoading()"
          >
            <canvas #pdfCanvas class="max-w-full h-auto block"></canvas>
          </div>
        </div>
      }

      <div class="flex justify-center mt-6 pt-4 border-t border-current">
        <button
          type="button"
          (click)="prevPage()"
          [disabled]="pageNumber() <= 1"
          aria-label="Página anterior"
          class="p-2 rounded-full mx-2 leaf-trigger disabled:opacity-30 transition"
        >
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
        </button>

        <button
          type="button"
          (click)="nextPage()"
          [disabled]="!numPages() || pageNumber() >= numPages()!"
          aria-label="Página siguiente"
          class="p-2 rounded-full mx-2 leaf-trigger disabled:opacity-30 transition"
        >
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </button>
      </div>
    </div>
  `,
})
export class ProjectDocumentationViewerComponent
  implements AfterViewInit, OnDestroy
{
  @ViewChild("pdfContainer") private containerRef?: ElementRef<HTMLElement>;
  @ViewChild("pdfCanvas") private canvasRef?: ElementRef<HTMLCanvasElement>;

  readonly documentPath = DOCUMENT_PATH;
  readonly currentYear = new Date().getFullYear();

  readonly numPages = signal<number | null>(null);
  readonly pageNumber = signal(1);
  readonly isDarkMode = signal(false);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly themeClasses = computed(() =>
    this.isDarkMode()
      ? "bg-gray-900 text-gray-100 border-gray-700"
      : "libro-antiguo border-cafe-oscuro"
  );

  private pdfDoc: PDFDocumentProxy | null = null;
  private readonly onResize = () => {
    void this.renderCurrentPage();
  };

  async ngAfterViewInit(): Promise<void> {
    window.addEventListener("resize", this.onResize);
    try {
      const task = pdfjsLib.getDocument(DOCUMENT_PATH);
      this.pdfDoc = await task.promise;
      this.numPages.set(this.pdfDoc.numPages);
      this.pageNumber.set(1);
      this.isLoading.set(false);
      await this.renderCurrentPage();
    } catch {
      this.isLoading.set(false);
      this.errorMessage.set(
        "Error al cargar el PDF. Asegúrate de que existe en /docs/."
      );
    }
  }

  ngOnDestroy(): void {
    window.removeEventListener("resize", this.onResize);
    if (this.pdfDoc) {
      void this.pdfDoc.destroy();
    }
  }

  toggleTheme(): void {
    this.isDarkMode.update((v) => !v);
  }

  prevPage(): void {
    if (this.pageNumber() > 1) {
      this.pageNumber.update((n) => n - 1);
      void this.renderCurrentPage();
    }
  }

  nextPage(): void {
    const total = this.numPages();
    if (total && this.pageNumber() < total) {
      this.pageNumber.update((n) => n + 1);
      void this.renderCurrentPage();
    }
  }

  private async renderCurrentPage(): Promise<void> {
    if (!this.pdfDoc || !this.canvasRef?.nativeElement) return;
    const page = await this.pdfDoc.getPage(this.pageNumber());
    const baseViewport = page.getViewport({ scale: 1 });
    const maxWidth = this.containerRef?.nativeElement.offsetWidth || 800;
    const targetWidth = Math.min(maxWidth - 48, 960);
    const scale = targetWidth / baseViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  }
}
