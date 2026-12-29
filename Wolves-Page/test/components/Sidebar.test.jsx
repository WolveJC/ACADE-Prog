import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Sidebar from "../../src/components/UI/Sidebar";
import { skillsData } from "../../src/data/skills";

// Estado compartido para inspeccionar las referencias recibidas
// por los SkillIcon simulados.
const mockState = vi.hoisted(() => ({
  sidebarRefs: [],
}));

// Aislamos SkillIcon: aquí probamos Sidebar, no el comportamiento
// interno de cada icono.
vi.mock("../../src/components/UI/Skill-Icon", () => ({
  default: ({ skill, mousePosition, sidebarRef, isSidebarHovering }) => {
    if (sidebarRef && !mockState.sidebarRefs.includes(sidebarRef)) {
      mockState.sidebarRefs.push(sidebarRef);
    }

    return (
      <div
        data-testid="skill-icon"
        data-skill-name={skill.name}
        data-mouse-x={mousePosition.x}
        data-mouse-y={mousePosition.y}
        data-sidebar-hovering={String(isSidebarHovering)}
        data-sidebar-ref={sidebarRef ? "provided" : "missing"}
      />
    );
  },
}));

// Control manual de requestAnimationFrame.
let animationFrames;
let nextFrameId;

const setupAnimationFrame = () => {
  animationFrames = new Map();
  nextFrameId = 1;

  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback) => {
      const id = nextFrameId++;
      animationFrames.set(id, callback);
      return id;
    }),
  );

  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((id) => {
      animationFrames.delete(id);
    }),
  );
};

// Ejecuta los callbacks pendientes en un timestamp determinado.
const advanceAnimationFrame = (timestamp = 0) => {
  const pendingFrames = [...animationFrames.values()];
  animationFrames.clear();

  act(() => {
    for (const callback of pendingFrames) {
      callback(timestamp);
    }
  });
};

const getSkillIcons = () => screen.getAllByTestId("skill-icon");

describe("Sidebar", () => {
  beforeEach(() => {
    setupAnimationFrame();
    mockState.sidebarRefs.length = 0;
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // --------------------------------------------------
  // 1. Estructura y renderizado
  // --------------------------------------------------

  describe("Estructura", () => {
    it("renderiza un aside con su etiqueta accesible", () => {
      render(<Sidebar />);

      expect(
        screen.getByRole("complementary", {
          name: "Barra lateral de habilidades",
        }),
      ).toBeInTheDocument();
    });

    it("aplica las clases estructurales y responsive", () => {
      render(<Sidebar />);

      const sidebar = screen.getByRole("complementary", {
        name: "Barra lateral de habilidades",
      });

      expect(sidebar).toHaveClass(
        "fixed",
        "top-0",
        "left-0",
        "h-dvh",
        "z-40",
        "bg-forest-start/90",
        "w-14",
        "sm:w-16",
        "flower-trigger",
      );
    });

    it("renderiza un contenedor para la colección de habilidades", () => {
      const { container } = render(<Sidebar />);

      const sidebar = screen.getByRole("complementary");
      const skillsContainer = sidebar.querySelector(":scope > div.flex.flex-col");

      expect(skillsContainer).toBeInTheDocument();
      expect(container.contains(skillsContainer)).toBe(true);
    });
  });

  // --------------------------------------------------
  // 2. Renderizado de habilidades
  // --------------------------------------------------

  describe("Habilidades", () => {
    it("renderiza un SkillIcon por cada elemento de skillsData", () => {
      render(<Sidebar />);

      expect(getSkillIcons()).toHaveLength(skillsData.length);
    });

    it("conserva el orden original de skillsData", () => {
      render(<Sidebar />);

      const renderedNames = getSkillIcons().map((icon) => icon.getAttribute("data-skill-name"));

      const expectedNames = skillsData.map((skill) => skill.name);

      expect(renderedNames).toEqual(expectedNames);
    });

    it("transmite el objeto de habilidad correcto a cada icono", () => {
      render(<Sidebar />);

      const renderedNames = getSkillIcons().map((icon) => icon.getAttribute("data-skill-name"));

      expect(renderedNames).toEqual(skillsData.map((skill) => skill.name));
    });
  });

  // --------------------------------------------------
  // 3. Comunicación con SkillIcon
  // --------------------------------------------------

  describe("Props transmitidas", () => {
    it("inicializa la posición del cursor en cero", () => {
      render(<Sidebar />);

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-mouse-x", "0");
        expect(icon).toHaveAttribute("data-mouse-y", "0");
      }
    });

    it("transmite una referencia compartida a todos los iconos", () => {
      render(<Sidebar />);

      const sidebar = screen.getByRole("complementary");

      expect(mockState.sidebarRefs).toHaveLength(1);

      const sharedRef = mockState.sidebarRefs[0];

      expect(sharedRef.current).toBe(sidebar);
    });

    it("transmite la referencia a todos los iconos", () => {
      render(<Sidebar />);

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-sidebar-ref", "provided");
      }
    });

    it("inicializa el estado de hover como falso", () => {
      render(<Sidebar />);

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-sidebar-hovering", "false");
      }
    });
  });

  // --------------------------------------------------
  // 4. Seguimiento del cursor
  // --------------------------------------------------

  describe("Seguimiento del cursor", () => {
    it("registra un listener global de mousemove", () => {
      const addEventListenerSpy = vi.spyOn(window, "addEventListener");

      render(<Sidebar />);

      const mouseMoveCalls = addEventListenerSpy.mock.calls.filter(
        ([eventName]) => eventName === "mousemove",
      );

      expect(mouseMoveCalls).toHaveLength(1);
    });

    it("solicita un frame cuando se mueve el cursor", () => {
      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 150,
        clientY: 250,
      });

      expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
      expect(animationFrames.size).toBe(1);
    });

    it("actualiza la posición transmitida a los iconos al ejecutar el frame", () => {
      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 150,
        clientY: 250,
      });

      advanceAnimationFrame();

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-mouse-x", "150");
        expect(icon).toHaveAttribute("data-mouse-y", "250");
      }
    });

    it("actualiza correctamente la posición en movimientos sucesivos", () => {
      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 200,
      });

      advanceAnimationFrame();

      fireEvent.mouseMove(window, {
        clientX: 300,
        clientY: 400,
      });

      advanceAnimationFrame();

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-mouse-x", "300");
        expect(icon).toHaveAttribute("data-mouse-y", "400");
      }
    });

    it("cancela el frame anterior cuando llega otro movimiento", () => {
      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 100,
      });

      const firstFrameId = [...animationFrames.keys()][0];

      fireEvent.mouseMove(window, {
        clientX: 200,
        clientY: 200,
      });

      expect(cancelAnimationFrame).toHaveBeenCalledWith(firstFrameId);

      expect(animationFrames.size).toBe(1);
    });

    it("conserva la posición del movimiento más reciente", () => {
      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 100,
      });

      fireEvent.mouseMove(window, {
        clientX: 200,
        clientY: 300,
      });

      advanceAnimationFrame();

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-mouse-x", "200");
        expect(icon).toHaveAttribute("data-mouse-y", "300");
      }
    });
  });

  // --------------------------------------------------
  // 5. Estado de hover
  // --------------------------------------------------

  describe("Interacción hover", () => {
    it("activa el estado al entrar en el sidebar", () => {
      render(<Sidebar />);

      const sidebar = screen.getByRole("complementary");

      fireEvent.mouseEnter(sidebar);

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-sidebar-hovering", "true");
      }
    });

    it("desactiva el estado al salir del sidebar", () => {
      render(<Sidebar />);

      const sidebar = screen.getByRole("complementary");

      fireEvent.mouseEnter(sidebar);
      fireEvent.mouseLeave(sidebar);

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-sidebar-hovering", "false");
      }
    });

    it("no modifica la posición del cursor al cambiar el hover", () => {
      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 120,
        clientY: 240,
      });

      advanceAnimationFrame();

      const sidebar = screen.getByRole("complementary");

      fireEvent.mouseEnter(sidebar);

      for (const icon of getSkillIcons()) {
        expect(icon).toHaveAttribute("data-mouse-x", "120");
        expect(icon).toHaveAttribute("data-mouse-y", "240");
      }
    });
  });

  // --------------------------------------------------
  // 6. Limpieza de recursos
  // --------------------------------------------------

  describe("Limpieza", () => {
    it("elimina el listener global al desmontar", () => {
      const addEventListenerSpy = vi.spyOn(window, "addEventListener");
      const removeEventListenerSpy = vi.spyOn(window, "removeEventListener");

      const { unmount } = render(<Sidebar />);

      const registeredListener = addEventListenerSpy.mock.calls.find(
        ([eventName]) => eventName === "mousemove",
      )?.[1];

      expect(registeredListener).toBeDefined();

      unmount();

      const removedListener = removeEventListenerSpy.mock.calls.find(
        ([eventName]) => eventName === "mousemove",
      )?.[1];

      expect(removedListener).toBe(registeredListener);
    });

    it("cancela el frame pendiente al desmontar", () => {
      const { unmount } = render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 200,
      });

      const pendingFrameId = [...animationFrames.keys()][0];

      expect(animationFrames.size).toBe(1);

      unmount();

      expect(cancelAnimationFrame).toHaveBeenCalledWith(pendingFrameId);

      expect(animationFrames.size).toBe(0);
    });
  });

  // --------------------------------------------------
  // 7. Regresión: identificador de frame igual a cero
  // --------------------------------------------------

  describe("Identificadores de requestAnimationFrame", () => {
    it("cancela correctamente un frame cuyo identificador es cero", () => {
      nextFrameId = 0;

      render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 100,
      });

      expect(animationFrames.has(0)).toBe(true);

      fireEvent.mouseMove(window, {
        clientX: 200,
        clientY: 200,
      });

      expect(cancelAnimationFrame).toHaveBeenCalledWith(0);
      expect(animationFrames.has(0)).toBe(false);
      expect(animationFrames.size).toBe(1);
    });

    it("cancela un frame con identificador cero al desmontar", () => {
      nextFrameId = 0;

      const { unmount } = render(<Sidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 100,
      });

      expect(animationFrames.has(0)).toBe(true);

      unmount();

      expect(cancelAnimationFrame).toHaveBeenCalledWith(0);
      expect(animationFrames.size).toBe(0);
    });
  });
});
