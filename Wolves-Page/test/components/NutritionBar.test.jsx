import React from "react";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import NutritionBar from "../../src/components/Cafe/NutritionBar";

// Icono de prueba: permite comprobar que el componente lo representa
// sin depender de los paquetes de iconos de producción.
const TestIcon = ({ className, style }) => (
  <svg
    data-testid="nutrition-icon"
    className={className}
    style={style}
  />
);

const createStaticData = (overrides = {}) => ({
  name: "Proteínas",
  Icon: TestIcon,
  iconColor: "text-blue-500",
  barColor: "bg-purple-500",
  unit: "g",
  value: null,
  ...overrides,
});

const createApiData = (overrides = {}) => ({
  quantity: 20,
  unit: "g",
  ...overrides,
});

const createSidebarRef = () => ({
  current: document.createElement("div"),
});

describe("NutritionBar", () => {
  let animationFrames;
  let nextFrameId;

  const renderBar = ({
    staticData = createStaticData(),
    apiData = createApiData(),
    mousePosition = { x: 0, y: 0 },
    sidebarRef = createSidebarRef(),
    isSidebarHovering = false,
  } = {}) => {
    return render(
      <NutritionBar
        staticData={staticData}
        apiData={apiData}
        mousePosition={mousePosition}
        sidebarRef={sidebarRef}
        isSidebarHovering={isSidebarHovering}
      />,
    );
  };

  const runNextFrame = (timestamp) => {
    const nextFrame = animationFrames.entries().next().value;

    if (!nextFrame) {
      throw new Error("No hay ningún frame de animación pendiente.");
    }

    const [id, callback] = nextFrame;

    animationFrames.delete(id);

    act(() => {
      callback(timestamp);
    });
  };

  const getTooltip = () => screen.getByText("Proteínas:").parentElement;

  const getProgressBar = () => {
    const tooltip = getTooltip();
    return tooltip.querySelector(".h-full");
  };

  beforeEach(() => {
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
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  describe("Renderizado inicial", () => {
    it("debe representar el icono del nutriente", () => {
      renderBar();

      expect(screen.getByTestId("nutrition-icon")).toBeInTheDocument();
    });

    it("debe utilizar el color de icono definido en staticData", () => {
      renderBar();

      expect(screen.getByTestId("nutrition-icon")).toHaveClass(
        "text-blue-500",
      );
    });

    it("debe mantener el icono sin magnificación cuando el ratón está lejos", () => {
      renderBar({
        mousePosition: { x: 1000, y: 1000 },
      });

      expect(screen.getByTestId("nutrition-icon")).toHaveStyle({
        transform: "scale(1)",
      });
    });

    it("no debe mostrar el tooltip inicialmente", () => {
      renderBar();

      expect(screen.queryByText("Proteínas:")).not.toBeInTheDocument();
    });

    it("debe mostrar el tooltip cuando el icono y el sidebar están en hover", () => {
      const { container } = renderBar({
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(container.firstChild);

      expect(screen.getByText("Proteínas:")).toBeInTheDocument();
    });

    it("no debe mostrar el tooltip si el icono está en hover pero el sidebar no", () => {
      const { container } = renderBar();

      fireEvent.mouseEnter(container.firstChild);

      expect(screen.queryByText("Proteínas:")).not.toBeInTheDocument();
    });

    it("no debe mostrar el tooltip si el sidebar está en hover pero el icono no", () => {
      renderBar({
        isSidebarHovering: true,
      });

      expect(screen.queryByText("Proteínas:")).not.toBeInTheDocument();
    });
  });

  describe("Cálculo del porcentaje de llenado", () => {
    const cases = [
      { quantity: 0, unit: "g", expected: "0%" },
      { quantity: 20, unit: "g", expected: "20%" },
      { quantity: 50, unit: "g", expected: "50%" },
      { quantity: 70, unit: "g", expected: "70%" },
      { quantity: 100, unit: "g", expected: "100%" },
      { quantity: 150, unit: "g", expected: "100%" },
      { quantity: 750, unit: "kcal", expected: "50%" },
      { quantity: 1500, unit: "kcal", expected: "100%" },
      { quantity: 1800, unit: "kcal", expected: "100%" },
    ];

    it.each(cases)(
      "debe calcular $quantity $unit como $expected",
      ({ quantity, unit, expected }) => {
        const { container } = renderBar({
          apiData: createApiData({ quantity, unit }),
        });

        const iconContainer = container.firstChild.firstChild;

        // Colocamos el icono en una posición conocida para que
        // la magnificación no dependa de la posición inicial.
        vi.spyOn(iconContainer, "getBoundingClientRect").mockReturnValue({
          left: 1000,
          top: 1000,
          width: 20,
          height: 20,
        });

        const rerenderWithHover = () => {
          return renderBar;
        };

        // El porcentaje real se refleja en la barra animada.
        // Activamos el tooltip y avanzamos la animación completa.
        fireEvent.mouseEnter(container.firstChild);

        // El render inicial no muestra el tooltip porque sidebarHovering
        // está desactivado. Se actualiza mediante rerender.
        // La prueba de porcentaje se realiza con el tooltip visible.
        const sidebarRef = createSidebarRef();

        cleanup();

        const view = render(
          <NutritionBar
            staticData={createStaticData()}
            apiData={createApiData({ quantity, unit })}
            mousePosition={{ x: 0, y: 0 }}
            sidebarRef={sidebarRef}
            isSidebarHovering={true}
          />,
        );

        fireEvent.mouseEnter(view.container.firstChild);

        runNextFrame(100);
        runNextFrame(900);

        expect(getProgressBar()).toHaveStyle({
          width: expected,
        });

        expect(rerenderWithHover).toBeDefined();
      },
    );
  });

  describe("Colores de la barra", () => {
    const cases = [
      { quantity: 0, expected: "bg-green-500" },
      { quantity: 19, expected: "bg-green-500" },
      { quantity: 20, expected: "bg-yellow-500" },
      { quantity: 49, expected: "bg-yellow-500" },
      { quantity: 50, expected: "bg-orange-500" },
      { quantity: 69, expected: "bg-orange-500" },
      { quantity: 70, expected: "bg-red-600" },
      { quantity: 100, expected: "bg-red-600" },
    ];

    it.each(cases)(
      "debe utilizar $expected para una cantidad de $quantity %",
      ({ quantity, expected }) => {
        const view = renderBar({
          apiData: createApiData({ quantity, unit: "g" }),
          isSidebarHovering: true,
        });

        fireEvent.mouseEnter(view.container.firstChild);

        runNextFrame(100);
        runNextFrame(900);

        expect(getProgressBar()).toHaveClass(expected);
      },
    );

    it("debe calcular el color independientemente de staticData.barColor", () => {
      const view = renderBar({
        staticData: createStaticData({
          barColor: "bg-purple-500",
        }),
        apiData: createApiData({
          quantity: 70,
          unit: "g",
        }),
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      runNextFrame(100);
      runNextFrame(900);

      expect(getProgressBar()).toHaveClass("bg-red-600");
      expect(getProgressBar()).not.toHaveClass("bg-purple-500");
    });
  });

  describe("Animación del contador", () => {
    it("debe iniciar el contador en cero", () => {
      const view = renderBar({
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      expect(screen.getByText("0 g")).toBeInTheDocument();
    });

    it("debe animar el contador durante 800 ms", () => {
      const view = renderBar({
        apiData: createApiData({
          quantity: 80,
          unit: "g",
        }),
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      runNextFrame(100);
      expect(screen.getByText("0 g")).toBeInTheDocument();

      runNextFrame(500);
      expect(screen.getByText("40 g")).toBeInTheDocument();

      runNextFrame(900);
      expect(screen.getByText("80 g")).toBeInTheDocument();
    });

    it("debe limitar el contador a la cantidad real", () => {
      const view = renderBar({
        apiData: createApiData({
          quantity: 35,
          unit: "g",
        }),
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      runNextFrame(100);
      runNextFrame(900);

      expect(screen.getByText("35 g")).toBeInTheDocument();
    });

    it("debe utilizar un decimal para gramos y kcal", () => {
      const view = renderBar({
        apiData: createApiData({
          quantity: 25.678,
          unit: "g",
        }),
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      runNextFrame(100);
      runNextFrame(900);

      expect(screen.getByText("25.7 g")).toBeInTheDocument();
    });

    it.each(["mg", "µg"])(
      "debe utilizar cero decimales para la unidad %s",
      (unit) => {
        const view = renderBar({
          apiData: createApiData({
            quantity: 25.678,
            unit,
          }),
          isSidebarHovering: true,
        });

        fireEvent.mouseEnter(view.container.firstChild);

        runNextFrame(100);
        runNextFrame(900);

        expect(
          screen.getByText(`26 ${unit}`),
        ).toBeInTheDocument();
      },
    );

    it("debe reiniciar el contador cuando el ratón abandona el icono", () => {
      const view = renderBar({
        apiData: createApiData({
          quantity: 80,
          unit: "g",
        }),
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      runNextFrame(100);
      runNextFrame(900);

      expect(screen.getByText("80 g")).toBeInTheDocument();

      fireEvent.mouseLeave(view.container.firstChild);

      expect(screen.queryByText("80 g")).not.toBeInTheDocument();
    });
  });

  describe("Magnificación del icono", () => {
    const setIconPosition = (container, rect) => {
      const iconContainer = container.firstChild.firstChild;

      vi.spyOn(iconContainer, "getBoundingClientRect").mockReturnValue({
        ...rect,
      });
    };

    it("debe aplicar la escala máxima cuando el ratón está en el centro", () => {
      const view = renderBar({
        mousePosition: { x: 50, y: 50 },
      });

      setIconPosition(view.container, {
        left: 40,
        top: 40,
        width: 20,
        height: 20,
      });

      view.rerender(
        <NutritionBar
          staticData={createStaticData()}
          apiData={createApiData()}
          mousePosition={{ x: 50, y: 50 }}
          sidebarRef={createSidebarRef()}
          isSidebarHovering={false}
        />,
      );

      expect(screen.getByTestId("nutrition-icon")).toHaveStyle({
        transform: "scale(1.6)",
      });
    });

    it("debe reducir la escala según la distancia al ratón", () => {
      const view = renderBar({
        mousePosition: { x: 110, y: 50 },
      });

      setIconPosition(view.container, {
        left: 40,
        top: 40,
        width: 20,
        height: 20,
      });

      view.rerender(
        <NutritionBar
          staticData={createStaticData()}
          apiData={createApiData()}
          mousePosition={{ x: 110, y: 50 }}
          sidebarRef={createSidebarRef()}
          isSidebarHovering={false}
        />,
      );

      expect(screen.getByTestId("nutrition-icon")).toHaveStyle({
        transform: "scale(1.3)",
      });
    });

    it("debe volver a escala normal en el límite de influencia", () => {
      const view = renderBar({
        mousePosition: { x: 170, y: 50 },
      });

      setIconPosition(view.container, {
        left: 40,
        top: 40,
        width: 20,
        height: 20,
      });

      view.rerender(
        <NutritionBar
          staticData={createStaticData()}
          apiData={createApiData()}
          mousePosition={{ x: 170, y: 50 }}
          sidebarRef={createSidebarRef()}
          isSidebarHovering={false}
        />,
      );

      expect(screen.getByTestId("nutrition-icon")).toHaveStyle({
        transform: "scale(1)",
      });
    });
  });

  describe("Limpieza de animaciones", () => {
    it("debe cancelar el frame pendiente cuando el tooltip deja de mostrarse", () => {
      const view = renderBar({
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      expect(animationFrames.size).toBe(1);

      fireEvent.mouseLeave(view.container.firstChild);

      expect(cancelAnimationFrame).toHaveBeenCalled();
      expect(animationFrames.size).toBe(0);
    });

    it("debe cancelar el frame pendiente al desmontarse", () => {
      const view = renderBar({
        isSidebarHovering: true,
      });

      fireEvent.mouseEnter(view.container.firstChild);

      expect(animationFrames.size).toBe(1);

      view.unmount();

      expect(cancelAnimationFrame).toHaveBeenCalled();
      expect(animationFrames.size).toBe(0);
    });
  });
});
