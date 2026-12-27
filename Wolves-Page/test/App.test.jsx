import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import App from "../src/App.jsx";
import { projectsData } from "../src/data/projects";
import { getUniqueSectionsCount } from "../src/utils/chunkProjects";

// --------------------------------------------------
// Componentes visuales simulados
// --------------------------------------------------

vi.mock("../src/components/Layout/Header.jsx", () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock("../src/components/Layout/Sidebar.jsx", () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>,
}));

vi.mock("../src/components/Layout/MainContent.jsx", () => ({
  default: () => <div data-testid="main-content">MainContent</div>,
}));

vi.mock("../src/pages/ContactPage.jsx", () => ({
  default: () => <div data-testid="contact-page">ContactPage</div>,
}));

vi.mock("../src/components/Layout/CafeLayout.jsx", () => ({
  default: () => <div data-testid="cafe-layout">CafeLayout</div>,
}));

vi.mock("../src/pages/ProjectDocumentationViewer.jsx", () => ({
  default: () => (
    <div data-testid="documentation-viewer">
      ProjectDocumentationViewer
    </div>
  ),
}));

vi.mock("../src/components/Layout/TransitionOverlay", () => ({
  default: () => (
    <div data-testid="transition-overlay">TransitionOverlay</div>
  ),
}));

vi.mock("../src/components/Cursor/CustomCursor.jsx", () => ({
  default: () => <div data-testid="custom-cursor">CustomCursor</div>,
}));

// --------------------------------------------------
// Providers simulados
// --------------------------------------------------

vi.mock("../src/context/GlobalCarousel.jsx", () => ({
  CarouselProvider: ({ children, totalUniqueSlides, totalSlides }) => (
    <div
      data-testid="carousel-provider"
      data-total-unique-slides={totalUniqueSlides}
      data-total-slides={totalSlides}
    >
      {children}
    </div>
  ),
}));

vi.mock("../src/context/TransitionContext", () => ({
  TransitionProvider: ({ children }) => (
    <div data-testid="transition-provider">{children}</div>
  ),
}));

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const renderAtRoute = (path) => {
  window.history.replaceState({}, "", path);
  return render(<App />);
};

afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
});

// --------------------------------------------------
// Tests
// --------------------------------------------------

describe("App", () => {
  describe("Enrutamiento", () => {
    it.each([
      ["/", "main-content", true],
      ["/contact", "contact-page", true],
      ["/cafe", "cafe-layout", false],
      ["/documentacion", "documentation-viewer", false],
    ])(
      "muestra el contenido correcto en %s",
      (path, expectedContent, sidebarVisible) => {
        renderAtRoute(path);

        expect(screen.getByTestId(expectedContent)).toBeInTheDocument();

        if (sidebarVisible) {
          expect(screen.getByTestId("sidebar")).toBeInTheDocument();
        } else {
          expect(screen.queryByTestId("sidebar")).not.toBeInTheDocument();
        }
      },
    );

    it("mantiene el layout compartido ante una ruta desconocida", () => {
      renderAtRoute("/ruta-inexistente");

      expect(screen.getByTestId("header")).toBeInTheDocument();
      expect(screen.getByTestId("transition-overlay")).toBeInTheDocument();

      expect(screen.getByTestId("sidebar")).toBeInTheDocument();

      expect(screen.queryByTestId("main-content")).not.toBeInTheDocument();
      expect(screen.queryByTestId("contact-page")).not.toBeInTheDocument();
      expect(screen.queryByTestId("cafe-layout")).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("documentation-viewer"),
      ).not.toBeInTheDocument();
    });
  });

  describe("Rutas con barra final", () => {
    it("reconoce /cafe/ como ruta del café, pero conserva el Sidebar", () => {
      renderAtRoute("/cafe/");

      expect(screen.getByTestId("cafe-layout")).toBeInTheDocument();

      // Comportamiento actual: location.pathname !== "/cafe".
      expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    });

    it("reconoce /documentacion/ como ruta de documentación, pero conserva el Sidebar", () => {
      renderAtRoute("/documentacion/");

      expect(
        screen.getByTestId("documentation-viewer"),
      ).toBeInTheDocument();

      // Comportamiento actual: location.pathname !== "/documentacion".
      expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    });
  });

  describe("Elementos compartidos", () => {
    it.each([
      "/",
      "/contact",
      "/cafe",
      "/documentacion",
    ])("mantiene Header, Cursor y Overlay en %s", (path) => {
      renderAtRoute(path);

      expect(screen.getByTestId("header")).toBeInTheDocument();
      expect(screen.getByTestId("custom-cursor")).toBeInTheDocument();
      expect(screen.getByTestId("transition-overlay")).toBeInTheDocument();
    });

    it("mantiene el cursor fuera de los providers de contexto", () => {
      renderAtRoute("/");

      const cursor = screen.getByTestId("custom-cursor");
      const transitionProvider = screen.getByTestId("transition-provider");

      expect(cursor.parentElement).toHaveClass("cursor-none");
      expect(transitionProvider).not.toContainElement(cursor);
    });
  });

  describe("Providers y configuración del carrusel", () => {
    it("anida CarouselProvider dentro de TransitionProvider", () => {
      renderAtRoute("/");

      const transitionProvider = screen.getByTestId("transition-provider");
      const carouselProvider = screen.getByTestId("carousel-provider");

      expect(transitionProvider).toContainElement(carouselProvider);
    });

    it("calcula totalUniqueSlides a partir de projectsData", () => {
      renderAtRoute("/");

      const expectedUniqueSlides = getUniqueSectionsCount(projectsData);
      const carouselProvider = screen.getByTestId("carousel-provider");

      expect(carouselProvider).toHaveAttribute(
        "data-total-unique-slides",
        String(expectedUniqueSlides),
      );
    });

    it("duplica el número de secciones para el loop infinito", () => {
      renderAtRoute("/");

      const expectedUniqueSlides = getUniqueSectionsCount(projectsData);
      const carouselProvider = screen.getByTestId("carousel-provider");

      expect(carouselProvider).toHaveAttribute(
        "data-total-slides",
        String(expectedUniqueSlides * 2),
      );
    });
  });
});
