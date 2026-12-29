import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Welcome from "../../src/components/Sections/Welcome";

const mocks = vi.hoisted(() => ({
  startTransition: vi.fn(),
}));

vi.mock("../../src/context/TransitionContext", () => ({
  useTransitionContext: () => ({
    startTransition: mocks.startTransition,
  }),
}));

vi.mock("../../src/components/UI/Avatar", () => ({
  default: ({ size }) => (
    <div data-testid="avatar" data-size={size}>
      Avatar
    </div>
  ),
}));

// Sustituimos motion.a por un enlace HTML normal.
// Así probamos la funcionalidad del componente sin depender
// de las animaciones ni del entorno visual de Framer Motion.
vi.mock("framer-motion", () => ({
  motion: {
    a: "a",
  },
}));

describe("Welcome", () => {
  beforeEach(() => {
    mocks.startTransition.mockReset();
  });

  // --------------------------------------------------
  // PRESENTACIÓN
  // --------------------------------------------------

  it("renders the welcome section title", () => {
    render(<Welcome />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Hola, soy WolveJC.",
      }),
    ).toBeInTheDocument();
  });

  it("renders the introductory description", () => {
    render(<Welcome />);

    expect(
      screen.getByText("Backend Developer. Bienvenido a mi rincón digital."),
    ).toBeInTheDocument();
  });

  it("renders the avatar with medium size", () => {
    render(<Welcome />);

    const avatar = screen.getByTestId("avatar");

    expect(avatar).toBeInTheDocument();
    expect(avatar).toHaveAttribute("data-size", "medium");
  });

  // --------------------------------------------------
  // ENLACE A DOCUMENTACIÓN
  // --------------------------------------------------

  it("renders the documentation link with the correct destination", () => {
    render(<Welcome />);

    const docsLink = screen.getByRole("link", {
      name: "Explorar mi Bosque de Proyectos",
    });

    expect(docsLink).toHaveAttribute("href", "/documentacion");
  });

  it("requests a transition to the documentation page when clicked", () => {
    render(<Welcome />);

    const docsLink = screen.getByRole("link", {
      name: "Explorar mi Bosque de Proyectos",
    });

    fireEvent.click(docsLink);

    expect(mocks.startTransition).toHaveBeenCalledTimes(1);
    expect(mocks.startTransition).toHaveBeenCalledWith("/documentacion");
  });

  it("prevents native browser navigation when clicking the documentation link", () => {
    render(<Welcome />);

    const docsLink = screen.getByRole("link", {
      name: "Explorar mi Bosque de Proyectos",
    });

    const eventWasNotCancelled = fireEvent.click(docsLink);

    expect(eventWasNotCancelled).toBe(false);
  });

  // --------------------------------------------------
  // ACTUALIZACIÓN DEL CALLBACK
  // --------------------------------------------------

  it("uses the latest transition function after rerendering", () => {
    const { rerender } = render(<Welcome />);

    const previousTransition = mocks.startTransition;
    const updatedTransition = vi.fn();

    mocks.startTransition = updatedTransition;

    rerender(<Welcome />);

    fireEvent.click(
      screen.getByRole("link", {
        name: "Explorar mi Bosque de Proyectos",
      }),
    );

    expect(updatedTransition).toHaveBeenCalledWith("/documentacion");

    expect(previousTransition).not.toHaveBeenCalled();

    mocks.startTransition = previousTransition;
  });
});
