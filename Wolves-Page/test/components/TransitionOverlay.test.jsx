import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Estado controlado de las dependencias simuladas.
const mockState = vi.hoisted(() => ({
  isTransitioning: false,
  destinationPath: "/",
  endTransition: vi.fn(),
  navigate: vi.fn(),
  location: { pathname: "/" },
  motionProps: [],
}));

// Contexto de transición.
vi.mock("../../src/context/TransitionContext", () => ({
  useTransitionContext: () => ({
    isTransitioning: mockState.isTransitioning,
    destinationPath: mockState.destinationPath,
    endTransition: mockState.endTransition,
  }),
}));

// React Router.
vi.mock("react-router-dom", () => ({
  useNavigate: () => mockState.navigate,
  useLocation: () => mockState.location,
}));

// Framer Motion.
// Conservamos las variantes recibidas para poder comprobar
// la decisión de animación sin ejecutar animaciones reales.
vi.mock("framer-motion", () => {
  const MotionDiv = ({ initial, animate, exit, variants, transition, ...props }) => {
    if (props.className?.includes("fixed")) {
      mockState.motionProps.push({
        initial,
        animate,
        exit,
        variants,
        transition,
        className: props.className,
      });
    }

    return <div {...props} />;
  };

  return {
    motion: {
      div: MotionDiv,
    },
    AnimatePresence: ({ children }) => children,
  };
});

import TransitionOverlay from "../../src/components/UI/TransitionOverlay";

const setTransitionState = ({
  isTransitioning = true,
  destinationPath = "/contact",
  pathname = "/",
} = {}) => {
  mockState.isTransitioning = isTransitioning;
  mockState.destinationPath = destinationPath;
  mockState.location = { pathname };
};

const advanceTime = (milliseconds) => {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
};

describe("TransitionOverlay", () => {
  beforeEach(() => {
    vi.useFakeTimers();

    mockState.isTransitioning = false;
    mockState.destinationPath = "/";
    mockState.location = { pathname: "/" };

    mockState.navigate.mockReset();
    mockState.endTransition.mockReset();
    mockState.motionProps.length = 0;
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  // --------------------------------------------------
  // 1. Visibilidad del overlay
  // --------------------------------------------------

  describe("Visibilidad", () => {
    it("no muestra el overlay cuando no hay transición", () => {
      setTransitionState({
        isTransitioning: false,
      });

      render(<TransitionOverlay />);

      expect(screen.queryByText("Explorando...")).not.toBeInTheDocument();

      expect(mockState.motionProps).toHaveLength(0);
    });

    it("muestra el overlay cuando hay una transición activa", () => {
      setTransitionState({
        isTransitioning: true,
        destinationPath: "/contact",
        pathname: "/",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Contactando...")).toBeInTheDocument();

      expect(mockState.motionProps).toHaveLength(1);
    });

    it("aplica la estructura visual del overlay", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      const overlay = screen.getByText("Contactando...").parentElement;

      expect(overlay).toHaveClass(
        "fixed",
        "top-0",
        "left-0",
        "w-full",
        "h-full",
        "z-[9999]",
        "flex",
        "items-center",
        "justify-center",
      );
    });

    it("permite eventos de puntero durante la animación", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      const overlay = screen.getByText("Contactando...").parentElement;

      expect(overlay).toHaveStyle({
        pointerEvents: "auto",
      });
    });
  });

  // --------------------------------------------------
  // 2. Decisión de animación y contenido
  // --------------------------------------------------

  describe("Selección de transición", () => {
    it("selecciona la animación de café al navegar hacia /cafe", () => {
      setTransitionState({
        destinationPath: "/cafe",
        pathname: "/",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Preparando...")).toBeInTheDocument();

      const overlay = screen.getByText("Preparando...").parentElement;

      expect(overlay).toHaveClass("bg-cafe-oscuro");

      expect(mockState.motionProps[0].variants).toMatchObject({
        initial: {
          y: "-100%",
          opacity: 0,
        },
        animate: {
          y: "0%",
          opacity: 1,
          transition: {
            duration: 0.6,
            ease: "easeOut",
          },
        },
        exit: {
          y: "-100%",
          opacity: 0,
          transition: {
            duration: 0.8,
            ease: "easeIn",
            delay: 0.6,
          },
        },
      });
    });

    it("selecciona la animación del bosque al salir de /cafe", () => {
      setTransitionState({
        destinationPath: "/",
        pathname: "/cafe",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Volviendo al Bosque...")).toBeInTheDocument();

      const overlay = screen.getByText("Volviendo al Bosque...").parentElement;

      expect(overlay).toHaveClass("bg-forest-start");

      expect(mockState.motionProps[0].variants).toMatchObject({
        initial: {
          scaleX: 0,
          opacity: 0,
        },
        animate: {
          scaleX: 1,
          opacity: 1,
          transition: {
            duration: 0.7,
            ease: "easeIn",
          },
        },
        exit: {
          scaleX: 0,
          opacity: 0,
          transition: {
            duration: 0.7,
            ease: "easeOut",
            delay: 0.7,
          },
        },
      });
    });

    it("selecciona la animación del bosque para transiciones internas", () => {
      setTransitionState({
        destinationPath: "/documentacion",
        pathname: "/",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Explorando...")).toBeInTheDocument();

      const overlay = screen.getByText("Explorando...").parentElement;

      expect(overlay).toHaveClass("bg-forest-start");

      expect(mockState.motionProps[0].variants).toMatchObject({
        initial: {
          scaleX: 0,
          opacity: 0,
        },
        animate: {
          scaleX: 1,
          opacity: 1,
        },
        exit: {
          scaleX: 0,
          opacity: 0,
        },
      });
    });

    it("muestra el texto de contacto cuando el destino es /contact", () => {
      setTransitionState({
        destinationPath: "/contact",
        pathname: "/",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Contactando...")).toBeInTheDocument();
    });

    it("muestra el texto de exploración para otros destinos del bosque", () => {
      setTransitionState({
        destinationPath: "/about",
        pathname: "/",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Explorando...")).toBeInTheDocument();
    });

    it("prioriza la transición hacia el café si el destino es /cafe", () => {
      setTransitionState({
        destinationPath: "/cafe",
        pathname: "/cafe",
      });

      render(<TransitionOverlay />);

      expect(screen.getByText("Preparando...")).toBeInTheDocument();

      expect(screen.queryByText("Volviendo al Bosque...")).not.toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // 3. Temporizador de navegación
  // --------------------------------------------------

  describe("Navegación", () => {
    it("no navega antes de los 600 ms", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      advanceTime(599);

      expect(mockState.navigate).not.toHaveBeenCalled();
    });

    it("navega exactamente al cumplir los 600 ms", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      advanceTime(600);

      expect(mockState.navigate).toHaveBeenCalledTimes(1);
      expect(mockState.navigate).toHaveBeenCalledWith("/contact");
    });

    it("navega al destino actualizado si cambia antes de cumplirse el plazo", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      const { rerender } = render(<TransitionOverlay />);

      advanceTime(300);

      mockState.destinationPath = "/documentacion";

      rerender(<TransitionOverlay />);

      advanceTime(599);

      expect(mockState.navigate).not.toHaveBeenCalled();

      advanceTime(1);

      expect(mockState.navigate).toHaveBeenCalledTimes(1);
      expect(mockState.navigate).toHaveBeenCalledWith("/documentacion");
    });
  });

  // --------------------------------------------------
  // 4. Finalización de la transición
  // --------------------------------------------------

  describe("Finalización", () => {
    it("no finaliza la transición antes de los 1400 ms", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      advanceTime(1399);

      expect(mockState.endTransition).not.toHaveBeenCalled();
    });

    it("finaliza la transición exactamente a los 1400 ms", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      advanceTime(1400);

      expect(mockState.endTransition).toHaveBeenCalledTimes(1);
    });

    it("navega antes de finalizar la transición", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      render(<TransitionOverlay />);

      advanceTime(600);

      expect(mockState.navigate).toHaveBeenCalledTimes(1);
      expect(mockState.endTransition).not.toHaveBeenCalled();

      advanceTime(800);

      expect(mockState.endTransition).toHaveBeenCalledTimes(1);
    });
  });

  // --------------------------------------------------
  // 5. Limpieza de temporizadores
  // --------------------------------------------------

  describe("Limpieza de temporizadores", () => {
    it("cancela ambos temporizadores cuando la transición se desactiva", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      const { rerender } = render(<TransitionOverlay />);

      expect(vi.getTimerCount()).toBe(2);

      mockState.isTransitioning = false;

      rerender(<TransitionOverlay />);

      expect(vi.getTimerCount()).toBe(0);

      advanceTime(1400);

      expect(mockState.navigate).not.toHaveBeenCalled();
      expect(mockState.endTransition).not.toHaveBeenCalled();
    });

    it("cancela ambos temporizadores al desmontar el componente", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      const { unmount } = render(<TransitionOverlay />);

      expect(vi.getTimerCount()).toBe(2);

      unmount();

      expect(vi.getTimerCount()).toBe(0);

      advanceTime(1400);

      expect(mockState.navigate).not.toHaveBeenCalled();
      expect(mockState.endTransition).not.toHaveBeenCalled();
    });

    it("reinicia los temporizadores cuando cambia el destino", () => {
      setTransitionState({
        destinationPath: "/contact",
      });

      const { rerender } = render(<TransitionOverlay />);

      advanceTime(300);

      mockState.destinationPath = "/about";

      rerender(<TransitionOverlay />);

      expect(vi.getTimerCount()).toBe(2);

      advanceTime(300);

      expect(mockState.navigate).not.toHaveBeenCalled();

      advanceTime(300);

      expect(mockState.navigate).toHaveBeenCalledTimes(1);
      expect(mockState.navigate).toHaveBeenCalledWith("/about");
    });
  });
});
