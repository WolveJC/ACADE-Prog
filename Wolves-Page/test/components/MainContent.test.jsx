import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MainContent from "../../src/components/UI/MainContent";
import { projectsData } from "../../src/data/projects";
import { chunkProjects, PROJECTS_PAGE_SIZE } from "../../src/utils/chunkProjects";

// Estado simulado del contexto global del carrusel.
const carouselMocks = vi.hoisted(() => ({
  carouselRef: { current: null },
  togglePause: vi.fn(),
  startAcceleration: vi.fn(),
  stopAcceleration: vi.fn(),
  isPaused: false,
  currentSpeed: 5,
}));

vi.mock("../../src/context/GlobalCarousel", () => ({
  useCarouselContext: () => carouselMocks,
}));

// Simulaciones de las secciones hijas.
vi.mock("../../src/components/Sections/Welcome", () => ({
  default: function MockWelcome() {
    return <div>Welcome</div>;
  },
}));

vi.mock("../../src/components/Sections/Projects", () => ({
  default: function MockProjects({ pageIndex }) {
    return <div>Projects page {pageIndex}</div>;
  },
}));

vi.mock("../../src/components/Sections/AboutMe", () => ({
  default: function MockAboutMe() {
    return <div>About Me</div>;
  },
}));

// Simulación del contenedor de cada sección.
vi.mock("../../src/components/UI/SectionWrapper.jsx", () => ({
  default: function MockSectionWrapper({ children, mode }) {
    return (
      <section data-testid="section-wrapper" data-mode={mode}>
        {children}
      </section>
    );
  },
}));

const renderMainContent = () => render(<MainContent />);

describe("MainContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    carouselMocks.isPaused = false;
    carouselMocks.currentSpeed = 5;
    carouselMocks.carouselRef.current = null;
  });

  afterEach(() => {
    cleanup();
  });

  // ---------------------------------------------------------
  // Renderizado y estructura
  // ---------------------------------------------------------

  it("establece el título correcto de la página", () => {
    renderMainContent();

    expect(document.title).toBe("WolveJC | Portafolio y Proyectos");
  });

  it("renderiza dos copias de todas las secciones", () => {
    renderMainContent();

    const projectPages = chunkProjects(projectsData, PROJECTS_PAGE_SIZE);

    const uniqueSectionsCount = projectPages.length + 2;

    expect(screen.getAllByTestId("section-wrapper")).toHaveLength(uniqueSectionsCount * 2);
  });

  it("mantiene el orden de las secciones en ambas copias", () => {
    renderMainContent();

    const projectPages = chunkProjects(projectsData, PROJECTS_PAGE_SIZE);

    const expectedOrder = [
      "Welcome",
      ...projectPages.map((_, index) => `Projects page ${index}`),
      "About Me",
    ];

    const renderedSections = screen
      .getAllByTestId("section-wrapper")
      .map((section) => section.textContent.trim());

    expect(renderedSections).toEqual([...expectedOrder, ...expectedOrder]);
  });

  it("renderiza cada página de proyectos dos veces", () => {
    renderMainContent();

    const projectPages = chunkProjects(projectsData, PROJECTS_PAGE_SIZE);

    expect(screen.getAllByText(/^Projects page \d+$/)).toHaveLength(projectPages.length * 2);

    projectPages.forEach((_, index) => {
      expect(screen.getAllByText(`Projects page ${index}`)).toHaveLength(2);
    });
  });

  // ---------------------------------------------------------
  // Pausa y controles de teclado
  // ---------------------------------------------------------

  it("asigna la referencia del carrusel al contenedor principal", () => {
    renderMainContent();

    expect(carouselMocks.carouselRef.current).toBe(
      screen.getByRole("button", {
        name: "Pausar o reanudar carrusel",
      }),
    );
  });

  it("activa la pausa al hacer clic en el carrusel", () => {
    renderMainContent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Pausar o reanudar carrusel",
      }),
    );

    expect(carouselMocks.togglePause).toHaveBeenCalledTimes(1);
  });

  it("activa la pausa al presionar Enter", () => {
    renderMainContent();

    const carousel = screen.getByRole("button", {
      name: "Pausar o reanudar carrusel",
    });

    fireEvent.keyDown(carousel, {
      key: "Enter",
    });

    expect(carouselMocks.togglePause).toHaveBeenCalledTimes(1);
  });

  it("activa la pausa al presionar Espacio", () => {
    renderMainContent();

    const carousel = screen.getByRole("button", {
      name: "Pausar o reanudar carrusel",
    });

    fireEvent.keyDown(carousel, {
      key: " ",
    });

    expect(carouselMocks.togglePause).toHaveBeenCalledTimes(1);
  });

  it("no activa la pausa al presionar una tecla diferente", () => {
    renderMainContent();

    const carousel = screen.getByRole("button", {
      name: "Pausar o reanudar carrusel",
    });

    fireEvent.keyDown(carousel, {
      key: "ArrowRight",
    });

    expect(carouselMocks.togglePause).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------
  // Aceleración con las flechas
  // ---------------------------------------------------------

  it("inicia la aceleración hacia la izquierda al entrar con el puntero", () => {
    renderMainContent();

    const leftArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la izquierda",
    });

    fireEvent.mouseEnter(leftArrow);

    expect(carouselMocks.startAcceleration).toHaveBeenCalledWith(-1);
  });

  it("inicia la aceleración hacia la derecha al entrar con el puntero", () => {
    renderMainContent();

    const rightArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la derecha",
    });

    fireEvent.mouseEnter(rightArrow);

    expect(carouselMocks.startAcceleration).toHaveBeenCalledWith(1);
  });

  it("detiene la aceleración al salir con el puntero", () => {
    renderMainContent();

    const leftArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la izquierda",
    });

    fireEvent.mouseEnter(leftArrow);
    fireEvent.mouseLeave(leftArrow);

    expect(carouselMocks.stopAcceleration).toHaveBeenCalledTimes(1);
  });

  it("inicia la aceleración cuando una flecha recibe el foco", () => {
    renderMainContent();

    const rightArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la derecha",
    });

    fireEvent.focus(rightArrow);

    expect(carouselMocks.startAcceleration).toHaveBeenCalledWith(1);
  });

  it("detiene la aceleración cuando una flecha pierde el foco", () => {
    renderMainContent();

    const rightArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la derecha",
    });

    fireEvent.focus(rightArrow);
    fireEvent.blur(rightArrow);

    expect(carouselMocks.stopAcceleration).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------
  // Indicador de estado
  // ---------------------------------------------------------

  it("no muestra el indicador cuando el carrusel está normal", () => {
    renderMainContent();

    expect(screen.queryByText("PAUSADO")).not.toBeInTheDocument();

    expect(screen.queryByText(/^VELOCIDAD:/)).not.toBeInTheDocument();
  });

  it("muestra PAUSADO cuando el carrusel está detenido", () => {
    carouselMocks.isPaused = true;

    renderMainContent();

    expect(screen.getByText("PAUSADO")).toBeInTheDocument();
  });

  it("muestra la velocidad cuando se supera el umbral de aceleración", () => {
    carouselMocks.currentSpeed = 8;

    renderMainContent();

    expect(screen.getByText("VELOCIDAD: 8.0x")).toBeInTheDocument();
  });

  it("muestra la velocidad absoluta cuando se acelera hacia atrás", () => {
    carouselMocks.currentSpeed = -12;

    renderMainContent();

    expect(screen.getByText("VELOCIDAD: 12.0x")).toBeInTheDocument();
  });

  it("prioriza el indicador de pausa sobre el de velocidad", () => {
    carouselMocks.isPaused = true;
    carouselMocks.currentSpeed = 10;

    renderMainContent();

    expect(screen.getByText("PAUSADO")).toBeInTheDocument();

    expect(screen.queryByText("VELOCIDAD: 10.0x")).not.toBeInTheDocument();
  });

  // ---------------------------------------------------------
  // Pruebas de regresión: propagación de eventos
  // ---------------------------------------------------------

  it("no activa la pausa al hacer clic en una flecha", () => {
    renderMainContent();

    const leftArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la izquierda",
    });

    fireEvent.click(leftArrow);

    expect(carouselMocks.togglePause).not.toHaveBeenCalled();
  });

  it("no activa la pausa al presionar Enter sobre una flecha", () => {
    renderMainContent();

    const rightArrow = screen.getByRole("button", {
      name: "Acelerar carrusel a la derecha",
    });

    fireEvent.keyDown(rightArrow, {
      key: "Enter",
    });

    expect(carouselMocks.togglePause).not.toHaveBeenCalled();
  });
});
