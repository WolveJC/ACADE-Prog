import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Header from "../../src/components/UI/Header";

const mocks = vi.hoisted(() => ({
  location: { pathname: "/" },
  scrollY: 0,
  currentSlideIndex: 0,
  totalUniqueSlides: 3,
  startTransition: vi.fn(),
  getSectionBackgroundColor: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  Link: ({ children, ...props }) => <a {...props}>{children}</a>,
  useLocation: () => mocks.location,
}));

vi.mock("../../src/context/GlobalCarousel", () => ({
  useCarouselContext: () => ({
    currentSlideIndex: mocks.currentSlideIndex,
    totalUniqueSlides: mocks.totalUniqueSlides,
  }),
}));

vi.mock("../../src/hooks/useScrollPosition", () => ({
  default: () => mocks.scrollY,
}));

vi.mock("../../src/context/TransitionContext", () => ({
  useTransitionContext: () => ({
    startTransition: mocks.startTransition,
  }),
}));

vi.mock("../../src/utils/sectionColor", () => ({
  getSectionBackgroundColor: mocks.getSectionBackgroundColor,
}));

vi.mock("../../src/components/UI/Avatar", () => ({
  default: ({ size }) => <div data-testid="avatar">Avatar {size}</div>,
}));

describe("Header", () => {
  beforeEach(() => {
    mocks.location = { pathname: "/" };
    mocks.scrollY = 0;
    mocks.currentSlideIndex = 0;
    mocks.totalUniqueSlides = 3;

    mocks.startTransition.mockReset();
    mocks.getSectionBackgroundColor.mockReset();
    mocks.getSectionBackgroundColor.mockReturnValue("rgb(27, 77, 62)");
  });

  // --------------------------------------------------
  // ESTRUCTURA Y APARIENCIA GENERAL
  // --------------------------------------------------

  it("renders the header and its avatar", () => {
    render(<Header />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByTestId("avatar")).toBeInTheDocument();
    expect(screen.getByText("WolveJC")).toBeInTheDocument();
  });

  it("uses the forest appearance on the home page", () => {
    render(<Header />);

    const header = screen.getByRole("banner");

    expect(header).toHaveClass("border-transparent");
    expect(header).toHaveClass("opacity-90");
    expect(header).toHaveClass("backdrop-blur-xs");
    expect(header.style.backgroundColor).toBe("rgb(27, 77, 62)");
  });

  // --------------------------------------------------
  // NAVEGACIÓN INTERNA
  // --------------------------------------------------

  it("requests a transition to the home page when clicking the avatar", () => {
    render(<Header />);

    const avatarLink = screen.getByRole("link", {
      name: "Volver a la página principal",
    });

    fireEvent.click(avatarLink);

    expect(mocks.startTransition).toHaveBeenCalledWith("/");
  });

  it("requests a transition to the cafe page from the forest", () => {
    render(<Header />);

    const cafeLink = screen.getByRole("link", {
      name: "Ir al Café ☕",
    });

    fireEvent.click(cafeLink);

    expect(mocks.startTransition).toHaveBeenCalledWith("/cafe");
  });

  it("requests a transition to the contact page", () => {
    render(<Header />);

    const contactLink = screen.getByRole("link", {
      name: "Ir a la página de contacto",
    });

    fireEvent.click(contactLink);

    expect(mocks.startTransition).toHaveBeenCalledWith("/contact");
  });

  it("prevents native navigation when clicking an internal link", () => {
    render(<Header />);

    const cafeLink = screen.getByRole("link", {
      name: "Ir al Café ☕",
    });

    const eventWasNotCancelled = fireEvent.click(cafeLink);

    expect(eventWasNotCancelled).toBe(false);
  });

  // --------------------------------------------------
  // RUTA DEL CAFÉ
  // --------------------------------------------------

  it("changes the main button text and destination on the cafe page", () => {
    mocks.location = { pathname: "/cafe" };

    render(<Header />);

    const returnLink = screen.getByRole("link", {
      name: "Volver al Bosque",
    });

    expect(returnLink).toHaveAttribute("href", "/");
    expect(
      screen.queryByRole("link", {
        name: "Ir al Café ☕",
      }),
    ).not.toBeInTheDocument();
  });

  it("uses the cafe-specific background and border classes", () => {
    mocks.location = { pathname: "/cafe" };

    render(<Header />);

    const header = screen.getByRole("banner");
    const returnLink = screen.getByRole("link", {
      name: "Volver al Bosque",
    });

    expect(header).toHaveClass("bg-cafe-oscuro");
    expect(header).toHaveClass("border-b");
    expect(header).toHaveClass("border-pan-tostado");
    expect(header).toHaveClass("backdrop-blur-none");
    expect(header.style.backgroundColor).toBe("");

    expect(returnLink).toHaveClass("bg-bosque-verde");
  });

  it("requests a transition back to the forest from the cafe page", () => {
    mocks.location = { pathname: "/cafe" };

    render(<Header />);

    fireEvent.click(screen.getByRole("link", { name: "Volver al Bosque" }));

    expect(mocks.startTransition).toHaveBeenCalledWith("/");
  });

  // --------------------------------------------------
  // COLOR DEL BOSQUE Y CARRUSEL
  // --------------------------------------------------

  it("calculates the forest background using the current slide and total slides", () => {
    mocks.currentSlideIndex = 2;
    mocks.totalUniqueSlides = 5;

    render(<Header />);

    expect(mocks.getSectionBackgroundColor).toHaveBeenCalledWith(2, 5);
  });

  it("updates the forest background when the current slide changes", () => {
    const { rerender } = render(<Header />);

    expect(screen.getByRole("banner").style.backgroundColor).toBe("rgb(27, 77, 62)");

    mocks.currentSlideIndex = 1;
    mocks.getSectionBackgroundColor.mockReturnValue("rgb(75, 54, 33)");

    rerender(<Header />);

    expect(mocks.getSectionBackgroundColor).toHaveBeenLastCalledWith(1, 3);
    expect(screen.getByRole("banner").style.backgroundColor).toBe("rgb(75, 54, 33)");
  });

  it("recalculates the background when the total number of slides changes", () => {
    const { rerender } = render(<Header />);

    mocks.totalUniqueSlides = 6;

    rerender(<Header />);

    expect(mocks.getSectionBackgroundColor).toHaveBeenLastCalledWith(0, 6);
  });

  // --------------------------------------------------
  // REDES SOCIALES
  // --------------------------------------------------

  it("renders the three social media links with their correct destinations", () => {
    render(<Header />);

    const linkedin = screen.getByRole("link", {
      name: "Enlace a mi perfil de LinkedIn",
    });

    const github = screen.getByRole("link", {
      name: "Enlace a mi perfil de GitHub",
    });

    const instagram = screen.getByRole("link", {
      name: "Enlace a mi perfil de Instagram",
    });

    expect(linkedin).toHaveAttribute("href", "https://ve.linkedin.com/in/wolvejc-467456172");

    expect(github).toHaveAttribute("href", "https://github.com/WolveJC");

    expect(instagram).toHaveAttribute(
      "href",
      "https://www.instagram.com/wolvejc05?igsh=bTFqem5scnU1cGh4",
    );
  });

  it("opens social media links in a new tab with safe rel attributes", () => {
    render(<Header />);

    const socialLinks = [
      "Enlace a mi perfil de LinkedIn",
      "Enlace a mi perfil de GitHub",
      "Enlace a mi perfil de Instagram",
    ];

    for (const accessibleName of socialLinks) {
      const link = screen.getByRole("link", {
        name: accessibleName,
      });

      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  // --------------------------------------------------
  // COMPORTAMIENTO SEGÚN EL SCROLL
  // --------------------------------------------------

  it("keeps the initial opacity when scroll position is 50 or less", () => {
    mocks.scrollY = 50;

    render(<Header />);

    expect(screen.getByRole("banner")).toHaveClass("opacity-90");
  });

  it("uses full opacity when scroll position exceeds 50", () => {
    mocks.scrollY = 51;

    render(<Header />);

    const header = screen.getByRole("banner");

    expect(header).toHaveClass("opacity-100");
    expect(header).not.toHaveClass("opacity-90");
  });

  it("updates opacity when the scroll position changes", () => {
    const { rerender } = render(<Header />);

    expect(screen.getByRole("banner")).toHaveClass("opacity-90");

    mocks.scrollY = 100;

    rerender(<Header />);

    expect(screen.getByRole("banner")).toHaveClass("opacity-100");
  });

  // --------------------------------------------------
  // CAMBIOS DE RUTA
  // --------------------------------------------------

  it("switches its appearance when navigating from forest to cafe", () => {
    const { rerender } = render(<Header />);

    expect(
      screen.getByRole("link", {
        name: "Ir al Café ☕",
      }),
    ).toBeInTheDocument();

    mocks.location = { pathname: "/cafe" };

    rerender(<Header />);

    expect(
      screen.getByRole("link", {
        name: "Volver al Bosque",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("banner")).toHaveClass("bg-cafe-oscuro");
  });

  it("uses the forest appearance again when returning from cafe", () => {
    mocks.location = { pathname: "/cafe" };

    const { rerender } = render(<Header />);

    mocks.location = { pathname: "/" };

    rerender(<Header />);

    expect(screen.getByRole("banner")).not.toHaveClass("bg-cafe-oscuro");
    expect(
      screen.getByRole("link", {
        name: "Ir al Café ☕",
      }),
    ).toBeInTheDocument();
  });
});
