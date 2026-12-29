import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SectionWrapper from "../../src/components/UI/SectionWrapper";

describe("SectionWrapper", () => {
  // --------------------------------------------------
  // MODO DEFAULT
  // --------------------------------------------------

  it("uses default mode when no mode is provided", () => {
    const { container } = render(
      <SectionWrapper>
        <p>Contenido de prueba</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    expect(section).toHaveClass("flex", "flex-col", "justify-start");
  });

  it("applies the default layout when mode is explicitly default", () => {
    const { container } = render(
      <SectionWrapper mode="default">
        <p>Contenido de prueba</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    expect(section).toHaveClass("flex", "flex-col", "justify-start");
  });

  // --------------------------------------------------
  // MODO CENTER
  // --------------------------------------------------

  it("centers its content horizontally and vertically in center mode", () => {
    const { container } = render(
      <SectionWrapper mode="center">
        <p>Contenido centrado</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    expect(section).toHaveClass("flex", "flex-col", "justify-center", "items-center");
  });

  it("does not create the inner panel container in center mode", () => {
    const { container } = render(
      <SectionWrapper mode="center">
        <p>Contenido centrado</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    expect(section.children).toHaveLength(1);
    expect(section.firstElementChild.tagName).toBe("P");
  });

  // --------------------------------------------------
  // MODO PANEL
  // --------------------------------------------------

  it("applies the panel layout classes", () => {
    const { container } = render(
      <SectionWrapper mode="panel">
        <p>Contenido del panel</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    expect(section).toHaveClass("flex", "flex-col");
  });

  it("wraps panel content in a flexible overflow-hidden container", () => {
    const { container } = render(
      <SectionWrapper mode="panel">
        <p>Contenido del panel</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");
    const innerContainer = section.firstElementChild;

    expect(innerContainer).toHaveClass("flex-1");
    expect(innerContainer).toHaveClass("overflow-hidden");
  });

  it("renders panel children inside the inner container", () => {
    render(
      <SectionWrapper mode="panel">
        <p>Contenido interno</p>
      </SectionWrapper>,
    );

    const innerContent = screen.getByText("Contenido interno");

    expect(innerContent.parentElement).toHaveClass("flex-1");
    expect(innerContent.parentElement).toHaveClass("overflow-hidden");
  });

  it("does not create an additional inner container for an empty panel", () => {
    const { container } = render(<SectionWrapper mode="panel" />);

    const section = container.querySelector("section");

    expect(section.children).toHaveLength(1);
    expect(section.firstElementChild).toHaveClass("flex-1");
    expect(section.firstElementChild).toHaveClass("overflow-hidden");
  });

  // --------------------------------------------------
  // CONTENIDO
  // --------------------------------------------------

  it("renders its children in every supported mode", () => {
    const modes = ["default", "center", "panel"];

    for (const mode of modes) {
      const { unmount } = render(
        <SectionWrapper mode={mode}>
          <p>Contenido {mode}</p>
        </SectionWrapper>,
      );

      expect(screen.getByText(`Contenido ${mode}`)).toBeInTheDocument();

      unmount();
    }
  });

  it("preserves the order of multiple children", () => {
    const { container } = render(
      <SectionWrapper mode="default">
        <p>Primero</p>
        <p>Segundo</p>
        <p>Tercero</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    const renderedTexts = Array.from(section.children).map((child) => child.textContent);

    expect(renderedTexts).toEqual(["Primero", "Segundo", "Tercero"]);
  });

  // --------------------------------------------------
  // CLASES ESTRUCTURALES COMPARTIDAS
  // --------------------------------------------------

  it.each(["default", "center", "panel"])(
    "preserves the common structural classes in %s mode",
    (mode) => {
      const { container } = render(
        <SectionWrapper mode={mode}>
          <p>Contenido</p>
        </SectionWrapper>,
      );

      const section = container.querySelector("section");

      expect(section).toHaveClass(
        "shrink-0",
        "w-screen",
        "h-full",
        "overflow-hidden",
        "bg-black/30",
        "backdrop-blur-xs",
        "shadow-2xl",
        "border-x",
        "border-gray-700/50",
      );
    },
  );

  // --------------------------------------------------
  // MODO DESCONOCIDO
  // --------------------------------------------------

  it("does not crash when receiving an unknown mode", () => {
    render(
      <SectionWrapper mode="unknown">
        <p>Contenido desconocido</p>
      </SectionWrapper>,
    );

    expect(screen.getByText("Contenido desconocido")).toBeInTheDocument();
  });

  it("does not apply a layout mode when receiving an unknown mode", () => {
    const { container } = render(
      <SectionWrapper mode="unknown">
        <p>Contenido desconocido</p>
      </SectionWrapper>,
    );

    const section = container.querySelector("section");

    expect(section).not.toHaveClass("justify-start");
    expect(section).not.toHaveClass("justify-center");
    expect(section).not.toHaveClass("items-center");
  });
});
