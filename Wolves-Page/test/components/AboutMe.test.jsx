import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import profilePic from "../../src/assets/profile-pic.webp";
import AboutMe from "../../src/components/Sections/AboutMe";

describe("AboutMe", () => {
  // --------------------------------------------------
  // TÍTULO
  // --------------------------------------------------

  it("renders the section title as an h2 heading", () => {
    render(<AboutMe />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Sobre Mí",
      }),
    ).toBeInTheDocument();
  });

  // --------------------------------------------------
  // FOTOGRAFÍA
  // --------------------------------------------------

  it("renders the personal profile image", () => {
    render(<AboutMe />);

    expect(
      screen.getByRole("img", {
        name: "Foto Personal",
      }),
    ).toBeInTheDocument();
  });

  it("uses the imported profile image asset", () => {
    render(<AboutMe />);

    const image = screen.getByRole("img", {
      name: "Foto Personal",
    });

    expect(image).toHaveAttribute("src", profilePic);
  });

  it("provides alternative text for the profile image", () => {
    render(<AboutMe />);

    const image = screen.getByRole("img");

    expect(image).toHaveAttribute("alt", "Foto Personal");
    expect(image.getAttribute("alt")).not.toBe("");
  });

  // --------------------------------------------------
  // CONTENIDO BIOGRÁFICO
  // --------------------------------------------------

  it("renders the first biographical paragraph", () => {
    render(<AboutMe />);

    expect(screen.getByText(/desarrollador en constante crecimiento/i)).toBeInTheDocument();

    expect(screen.getByText(/curiosidad por diversas tecnologías/i)).toBeInTheDocument();
  });

  it("renders the second biographical paragraph", () => {
    render(<AboutMe />);

    expect(screen.getByText(/aprender de manera continua y estructurada/i)).toBeInTheDocument();

    expect(screen.getByText(/lectura y escritura/i)).toBeInTheDocument();
  });

  it("renders the third biographical paragraph", () => {
    render(<AboutMe />);

    expect(screen.getByText(/videojuegos/i)).toBeInTheDocument();

    expect(screen.getByText(/música/i)).toBeInTheDocument();

    expect(screen.getByText(/cocina/i)).toBeInTheDocument();
  });

  it("renders the closing personal quote", () => {
    render(<AboutMe />);

    expect(
      screen.getByText(/Siempre buscando la intersección entre la creatividad y la funcionalidad/i),
    ).toBeInTheDocument();
  });

  // --------------------------------------------------
  // TEXTO DESTACADO
  // --------------------------------------------------

  it("preserves the emphasized technologies", () => {
    render(<AboutMe />);

    const technologies = ["Python, Java y Javascript"];

    for (const technology of technologies) {
      const emphasizedText = screen.getByText(technology);

      expect(emphasizedText.tagName).toBe("STRONG");
    }
  });

  it("preserves the emphasized personal interests and skills", () => {
    render(<AboutMe />);

    const emphasizedTexts = [
      "novato en muchas áreas",
      "lectura y escritura",
      "videojuegos",
      "música",
      "cocina",
    ];

    for (const text of emphasizedTexts) {
      expect(screen.getByText(text, { selector: "strong" })).toBeInTheDocument();
    }
  });

  // --------------------------------------------------
  // ESTRUCTURA VISUAL
  // --------------------------------------------------

  it("renders the main biography container", () => {
    const { container } = render(<AboutMe />);

    const mainContainer = container.querySelector(".bg-black\\/40");

    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer).toHaveClass(
      "rounded-xl",
      "shadow-xl",
      "flex",
      "flex-col",
      "md:flex-row",
      "items-center",
    );
  });

  it("groups the biography paragraphs inside the text container", () => {
    render(<AboutMe />);

    const firstParagraph = screen.getByText(/desarrollador en constante crecimiento/i);

    const biographyContainer = firstParagraph.parentElement;

    expect(biographyContainer).toHaveClass("text-left", "max-w-xl");

    expect(within(biographyContainer).getAllByText(/./, { selector: "p" })).toHaveLength(4);
  });

  it("does not require external context providers to render", () => {
    expect(() => render(<AboutMe />)).not.toThrow();
  });
});
