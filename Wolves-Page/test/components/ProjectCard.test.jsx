import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectCard from "../../src/components/UI/ProjectCard";

const project = {
  title: "Wolves Portfolio",
  imageUrl: "/images/wolves.png",
  repoLink: "https://github.com/WolveJC/Wolves-Page",
  description: "Portfolio personal desarrollado con React y Vite.",
};

describe("ProjectCard", () => {
  // --------------------------------------------------
  // INFORMACIÓN DEL PROYECTO
  // --------------------------------------------------

  it("renders the project title", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
  });

  it("renders the project logo with the correct source", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    const image = screen.getByRole("img", {
      name: `Logo de ${project.title}`,
    });

    expect(image).toHaveAttribute("src", project.imageUrl);
  });

  it("provides a descriptive alternative text for the project logo", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    expect(screen.getByAltText(`Logo de ${project.title}`)).toBeInTheDocument();
  });

  // --------------------------------------------------
  // ENLACE AL REPOSITORIO
  // --------------------------------------------------

  it("renders a link to the project's repository", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    const link = screen.getByRole("link", {
      name: `Ver el repositorio de ${project.title} en GitHub`,
    });

    expect(link).toHaveAttribute("href", project.repoLink);
  });

  it("opens the repository in a new tab", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    const link = screen.getByRole("link", {
      name: `Ver el repositorio de ${project.title} en GitHub`,
    });

    expect(link).toHaveAttribute("target", "_blank");
  });

  it("protects the new tab using noopener and noreferrer", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    const link = screen.getByRole("link", {
      name: `Ver el repositorio de ${project.title} en GitHub`,
    });

    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("displays the repository call to action", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    expect(screen.getByText("Ver Repositorio")).toBeInTheDocument();
  });

  // --------------------------------------------------
  // TOOLTIP Y ESTADO DEL CARRUSEL
  // --------------------------------------------------

  it("does not render the description tooltip when the carousel is active", () => {
    render(<ProjectCard {...project} isPaused={false} />);

    expect(screen.queryByText(project.description)).not.toBeInTheDocument();
  });

  it("renders the description tooltip when the carousel is paused", () => {
    render(<ProjectCard {...project} isPaused={true} />);

    expect(screen.getByText(project.description)).toBeInTheDocument();
  });

  it("displays the exact description received through props", () => {
    const customDescription =
      "Aplicación experimental con arquitectura modular y pruebas automatizadas.";

    render(<ProjectCard {...project} description={customDescription} isPaused={true} />);

    expect(screen.getByText(customDescription)).toBeInTheDocument();
  });

  it("removes the tooltip when the carousel changes from paused to active", () => {
    const { rerender } = render(<ProjectCard {...project} isPaused={true} />);

    expect(screen.getByText(project.description)).toBeInTheDocument();

    rerender(<ProjectCard {...project} isPaused={false} />);

    expect(screen.queryByText(project.description)).not.toBeInTheDocument();
  });

  it("renders the tooltip container even when the description is empty", () => {
    const { container } = render(<ProjectCard {...project} description="" isPaused={true} />);

    const tooltip = container.querySelector(".absolute.bottom-full");

    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toBeEmptyDOMElement();
  });

  it("does not render a tooltip when the description is empty and the carousel is active", () => {
    const { container } = render(<ProjectCard {...project} description="" isPaused={false} />);

    expect(container.querySelector(".absolute.bottom-full")).not.toBeInTheDocument();
  });
});
