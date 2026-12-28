

import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, cleanup } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  Document: vi.fn(),
  Page: vi.fn(),
  pdfjs: {
    GlobalWorkerOptions: {},
  },
}));

vi.mock("pdfjs-dist/build/pdf.worker.min.mjs?url", () => ({
  default: "/mock-pdf-worker.mjs",
}));

vi.mock("react-pdf", () => ({
  Document: mocks.Document,
  Page: mocks.Page,
  pdfjs: mocks.pdfjs,
}));

vi.mock("react-icons/fa", () => ({
  FaChevronLeft: () => <span data-testid="icon-chevron-left" />,
  FaChevronRight: () => <span data-testid="icon-chevron-right" />,
  FaDownload: () => <span data-testid="icon-download" />,
  FaMoon: () => <span data-testid="icon-moon" />,
  FaSun: () => <span data-testid="icon-sun" />,
}));

import ProjectDocumentationViewer from "../../src/pages/ProjectDocumentationViewer";

const DOCUMENT_PATH = "/docs/doc_proj.pdf";

const renderViewer = () => render(<ProjectDocumentationViewer />);

describe("ProjectDocumentationViewer", () => {
  let windowOpenSpy;
  let resizeListenerSpy;

  beforeEach(() => {
    vi.clearAllMocks();

    windowOpenSpy = vi
      .spyOn(window, "open")
      .mockImplementation(() => null);

    resizeListenerSpy = vi.spyOn(window, "addEventListener");

    mocks.Document.mockImplementation(
      ({ file, onLoadSuccess, loading, error, children }) => (
        <div data-testid="mock-document">
          <span data-testid="document-file">{file}</span>

          <button
            type="button"
            onClick={() => onLoadSuccess({ numPages: 3 })}
          >
            Simular carga del PDF
          </button>

          <span data-testid="document-loading">{loading}</span>
          <span data-testid="document-error">{error}</span>

          {children}
        </div>
      ),
    );

    mocks.Page.mockImplementation(
      ({
        pageNumber,
        width,
        renderAnnotationLayer,
        renderTextLayer,
        renderMode,
      }) => (
        <div
          data-testid="mock-pdf-page"
          data-page-number={pageNumber}
          data-width={width}
          data-render-annotation-layer={String(renderAnnotationLayer)}
          data-render-text-layer={String(renderTextLayer)}
          data-render-mode={renderMode}
        />
      ),
    );
  });

  afterEach(() => {
    cleanup();
    windowOpenSpy.mockRestore();
    resizeListenerSpy.mockRestore();
  });

  describe("Renderizado inicial", () => {
    it("renderiza el contenedor del visor", () => {
      renderViewer();

      expect(
        document.getElementById("pdf-container"),
      ).toBeInTheDocument();
    });

    it("muestra el estado inicial de carga de páginas", () => {
      renderViewer();

      expect(screen.getByText("Cargando...")).toBeInTheDocument();
    });

    it("utiliza la ruta correcta del documento PDF", () => {
      renderViewer();

      expect(screen.getByTestId("document-file")).toHaveTextContent(
        DOCUMENT_PATH,
      );
    });

    it("configura el worker de PDF.js", () => {
      renderViewer();

      expect(mocks.pdfjs.GlobalWorkerOptions.workerSrc).toBe(
        "/mock-pdf-worker.mjs",
      );
    });

    it("muestra inicialmente el icono de modo oscuro", () => {
      renderViewer();

      expect(screen.getByTestId("icon-moon")).toBeInTheDocument();
      expect(screen.queryByTestId("icon-sun")).not.toBeInTheDocument();
    });
  });

  describe("Carga del documento", () => {
    it("muestra la primera página al completar la carga", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-page-number", "1");
    });

    it("reinicia la página actual a la primera al cargar el documento", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-right"));

      expect(screen.getByText("Página 2 de 3")).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    });

    it("proporciona los mensajes de carga y error a Document", () => {
      renderViewer();

      const documentProps = mocks.Document.mock.calls[0][0];

      expect(documentProps.loading.props.children).toBe(
        "Cargando Reporte...",
      );

      expect(documentProps.error.props.children).toBe(
        "Error al cargar el PDF. Asegúrate de que existe en /docs/.",
      );
    });
  });

  describe("Navegación entre páginas", () => {
    it("deshabilita el botón anterior en la primera página", () => {
      renderViewer();

      const buttons = screen.getAllByRole("button");

      expect(buttons[1]).toBeDisabled();
    });

    it("deshabilita el botón siguiente mientras no conoce el total de páginas", () => {
      renderViewer();

      const buttons = screen.getAllByRole("button");

      expect(buttons[2]).toBeDisabled();
    });

    it("avanza a la página siguiente", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-right"));

      expect(screen.getByText("Página 2 de 3")).toBeInTheDocument();
    });

    it("retrocede a la página anterior", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-right"));
      fireEvent.click(screen.getByTestId("icon-chevron-left"));

      expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    });

    it("no permite retroceder más allá de la primera página", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-left"));

      expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    });

    it("no permite avanzar más allá de la última página", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-right"));
      fireEvent.click(screen.getByTestId("icon-chevron-right"));
      fireEvent.click(screen.getByTestId("icon-chevron-right"));

      expect(screen.getByText("Página 3 de 3")).toBeInTheDocument();
    });

    it("deshabilita el botón siguiente al alcanzar la última página", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-right"));
      fireEvent.click(screen.getByTestId("icon-chevron-right"));

      const buttons = screen.getAllByRole("button");

      expect(buttons[2]).toBeDisabled();
    });

    it("actualiza el número de página enviado al componente Page", () => {
      renderViewer();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Simular carga del PDF",
        }),
      );

      fireEvent.click(screen.getByTestId("icon-chevron-right"));

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-page-number", "2");
    });
  });

  describe("Cambio de tema", () => {
    it("alterna de tema claro a oscuro", () => {
      renderViewer();

      const container = document.getElementById("pdf-container");
      const themeButton = screen.getByTestId("icon-moon").closest("button");

      fireEvent.click(themeButton);

      expect(container.className).toContain("bg-gray-900");
      expect(container.className).toContain("text-gray-100");
      expect(container.className).toContain("border-gray-700");

      expect(screen.getByTestId("icon-sun")).toBeInTheDocument();
      expect(screen.queryByTestId("icon-moon")).not.toBeInTheDocument();
    });

    it("permite regresar al tema claro", () => {
      renderViewer();

      const container = document.getElementById("pdf-container");

      fireEvent.click(
        screen.getByTestId("icon-moon").closest("button"),
      );

      fireEvent.click(
        screen.getByTestId("icon-sun").closest("button"),
      );

      expect(container.className).toContain("libro-antiguo");
      expect(container.className).toContain("border-cafe-oscuro");
    });
  });

  describe("Descarga del documento", () => {
    it("utiliza la ruta del PDF como destino del enlace", () => {
      renderViewer();

      const downloadLink = document.querySelector("a[download]");

      expect(downloadLink).toHaveAttribute("href", DOCUMENT_PATH);
    });

    it("define un nombre de archivo con el año actual", () => {
      renderViewer();

      const downloadLink = document.querySelector("a[download]");
      const currentYear = new Date().getFullYear();

      expect(downloadLink).toHaveAttribute(
        "download",
        `reporte-proyectos-${currentYear}.pdf`,
      );
    });

    it("abre el documento en una pestaña nueva al hacer clic", () => {
      renderViewer();

      const downloadLink = document.querySelector("a[download]");

      fireEvent.click(downloadLink);

      expect(windowOpenSpy).toHaveBeenCalledWith(
        DOCUMENT_PATH,
        "_blank",
      );
    });
  });

  describe("Configuración del componente Page", () => {
    it("desactiva la capa de anotaciones", () => {
      renderViewer();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-render-annotation-layer", "false");
    });

    it("activa la capa de texto", () => {
      renderViewer();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-render-text-layer", "true");
    });

    it("utiliza el modo de renderizado SVG", () => {
      renderViewer();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-render-mode", "svg");
    });
  });

  describe("Adaptación del ancho", () => {
    it("registra un listener para el evento resize", () => {
      renderViewer();

      expect(resizeListenerSpy).toHaveBeenCalledWith(
        "resize",
        expect.any(Function),
      );
    });

    it("calcula el ancho de página descontando 48 píxeles del contenedor", () => {
      const offsetWidthSpy = vi
        .spyOn(HTMLElement.prototype, "offsetWidth", "get")
        .mockReturnValue(800);

      renderViewer();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-width", "752");

      offsetWidthSpy.mockRestore();
    });

    it("limita el ancho de página a un máximo de 1000 píxeles", () => {
      const offsetWidthSpy = vi
        .spyOn(HTMLElement.prototype, "offsetWidth", "get")
        .mockReturnValue(1500);

      renderViewer();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-width", "1000");

      offsetWidthSpy.mockRestore();
    });

    it("actualiza el ancho de página cuando cambia el tamaño de la ventana", () => {
      const offsetWidthSpy = vi
        .spyOn(HTMLElement.prototype, "offsetWidth", "get")
        .mockReturnValue(800);

      renderViewer();

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-width", "752");

      offsetWidthSpy.mockReturnValue(600);

      fireEvent(window, new Event("resize"));

      expect(
        screen.getByTestId("mock-pdf-page"),
      ).toHaveAttribute("data-width", "552");

      offsetWidthSpy.mockRestore();
    });

    it("retira el listener resize al desmontar", () => {
      const removeListenerSpy = vi.spyOn(
        window,
        "removeEventListener",
      );

      const { unmount } = renderViewer();

      unmount();

      expect(removeListenerSpy).toHaveBeenCalledWith(
        "resize",
        expect.any(Function),
      );

      removeListenerSpy.mockRestore();
    });
  });
});
