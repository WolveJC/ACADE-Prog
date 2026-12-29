import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Projects from "../../src/components/Sections/Projects";
import { projectsData } from "../../src/data/projects";
import { chunkProjects, PROJECTS_PAGE_SIZE } from "../../src/utils/chunkProjects";

const mocks = vi.hoisted(() => ({
  isPaused: false,
}));

vi.mock("../../src/context/GlobalCarousel", () => ({
  useCarouselContext: () => ({
    isPaused: mocks.isPaused,
  }),
}));

vi.mock("../../src/components/UI/ProjectCard", () => ({
  default: ({ title, imageUrl, repoLink, description, isPaused }) => (
    <article
      data-testid="project-card"
      data-title={title}
      data-image={imageUrl}
      data-repo={repoLink}
      data-description={description}
      data-paused={String(isPaused)}
    >
      {title}
    </article>
  ),
}));

describe("Projects", () => {
  let warnSpy;

  beforeEach(() => {
    mocks.isPaused = false;
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  // --------------------------------------------------
  // PAGINACIÓN
  // --------------------------------------------------

  it("renders only the projects belonging to the first page", () => {
    render(<Projects />);

    const expectedProjects = chunkProjects(projectsData, PROJECTS_PAGE_SIZE)[0];

    const cards = screen.getAllByTestId("project-card");

    expect(cards).toHaveLength(expectedProjects.length);

    expectedProjects.forEach((project, index) => {
      expect(cards[index]).toHaveAttribute("data-title", project.title);
    });
  });

  it("renders only the projects belonging to the requested page", () => {
    const secondPageIndex = 1;

    render(<Projects pageIndex={secondPageIndex} />);

    const expectedProjects = chunkProjects(projectsData, PROJECTS_PAGE_SIZE)[secondPageIndex];

    const cards = screen.getAllByTestId("project-card");

    expect(cards).toHaveLength(expectedProjects.length);

    expectedProjects.forEach((project, index) => {
      expect(cards[index]).toHaveAttribute("data-title", project.title);
    });
  });

  it("does not render projects belonging to other pages", () => {
    render(<Projects pageIndex={1} />);

    const secondPage = chunkProjects(projectsData, PROJECTS_PAGE_SIZE)[1];

    const renderedTitles = screen
      .getAllByTestId("project-card")
      .map((card) => card.getAttribute("data-title"));

    const secondPageTitles = secondPage.map((project) => project.title);

    expect(renderedTitles).toEqual(secondPageTitles);
  });

  // --------------------------------------------------
  // PORTADA DEL PORTAFOLIO
  // --------------------------------------------------

  it("renders the portfolio title on the first page", () => {
    render(<Projects pageIndex={0} />);

    expect(
      screen.getByRole("heading", {
        name: /Mi Portafolio/i,
      }),
    ).toBeInTheDocument();
  });

  it("renders the portfolio description on the first page", () => {
    render(<Projects pageIndex={0} />);

    expect(
      screen.getByText(/Una colección de mis trabajos más representativos/i),
    ).toBeInTheDocument();
  });

  it("does not repeat the portfolio title on subsequent pages", () => {
    render(<Projects pageIndex={1} />);

    expect(
      screen.queryByRole("heading", {
        name: /Mi Portafolio/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not repeat the portfolio description on subsequent pages", () => {
    render(<Projects pageIndex={1} />);

    expect(
      screen.queryByText(/Una colección de mis trabajos más representativos/i),
    ).not.toBeInTheDocument();
  });

  // --------------------------------------------------
  // ESTRUCTURA DE LA CUADRÍCULA
  // --------------------------------------------------

  it("maintains a five-column and two-row grid", () => {
    render(<Projects />);

    const grid = screen.getByTestId("project-grid");

    expect(grid).toHaveClass("grid-cols-5");
    expect(grid).toHaveClass("grid-rows-2");
  });

  it("fills the grid with invisible placeholders when the page is incomplete", () => {
    render(<Projects />);

    const grid = screen.getByTestId("project-grid");

    const cards = grid.querySelectorAll('[data-testid="project-card"]');

    const placeholders = Array.from(grid.children).filter(
      (child) =>
        child.classList.contains("opacity-0") && child.classList.contains("pointer-events-none"),
    );

    expect(cards.length + placeholders.length).toBe(PROJECTS_PAGE_SIZE);
  });

  it("does not create placeholders beyond the ten grid positions", () => {
    render(<Projects pageIndex={0} />);

    const grid = screen.getByTestId("project-grid");

    expect(grid.children).toHaveLength(PROJECTS_PAGE_SIZE);
  });

  // --------------------------------------------------
  // ESTADO DEL CARRUSEL
  // --------------------------------------------------

  it("passes the paused state to every project card", () => {
    mocks.isPaused = true;

    render(<Projects />);

    const cards = screen.getAllByTestId("project-card");

    expect(cards.length).toBeGreaterThan(0);

    cards.forEach((card) => {
      expect(card).toHaveAttribute("data-paused", "true");
    });
  });

  it("passes the unpaused state to every project card", () => {
    mocks.isPaused = false;

    render(<Projects />);

    const cards = screen.getAllByTestId("project-card");

    cards.forEach((card) => {
      expect(card).toHaveAttribute("data-paused", "false");
    });
  });

  // --------------------------------------------------
  // ÍNDICES INVÁLIDOS
  // --------------------------------------------------

  it("warns when the requested page index exceeds the available pages", () => {
    const invalidIndex = chunkProjects(projectsData, PROJECTS_PAGE_SIZE).length;

    render(<Projects pageIndex={invalidIndex} />);

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining(`pageIndex=${invalidIndex} fuera de rango`),
    );
  });

  it("does not render project cards when the page index is invalid", () => {
    const invalidIndex = chunkProjects(projectsData, PROJECTS_PAGE_SIZE).length;

    render(<Projects pageIndex={invalidIndex} />);

    expect(screen.queryAllByTestId("project-card")).toHaveLength(0);
  });

  it("does not render the portfolio cover for an invalid page index", () => {
    render(<Projects pageIndex={-1} />);

    expect(
      screen.queryByRole("heading", {
        name: /Mi Portafolio/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("warns when the requested page index is negative", () => {
    render(<Projects pageIndex={-1} />);

    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("pageIndex=-1 fuera de rango"));
  });

  // --------------------------------------------------
  // CAMBIO DE PÁGINA
  // --------------------------------------------------

  it("updates the rendered projects when pageIndex changes", () => {
    const { rerender } = render(<Projects pageIndex={0} />);

    const firstPage = chunkProjects(projectsData, PROJECTS_PAGE_SIZE)[0];

    expect(screen.getAllByTestId("project-card")).toHaveLength(firstPage.length);

    rerender(<Projects pageIndex={1} />);

    const secondPage = chunkProjects(projectsData, PROJECTS_PAGE_SIZE)[1];

    const cards = screen.getAllByTestId("project-card");

    expect(cards).toHaveLength(secondPage.length);

    secondPage.forEach((project, index) => {
      expect(cards[index]).toHaveAttribute("data-title", project.title);
    });
  });
});
