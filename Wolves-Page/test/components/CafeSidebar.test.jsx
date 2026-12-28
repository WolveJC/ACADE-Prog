
import React from "react";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CafeSidebar from "../../src/components/Cafe/CafeSidebar";
import NutritionBar from "../../src/components/Cafe/NutritionBar";
import { useNutritionContext } from "../../src/context/NutritionContext";
import { nutritionData } from "../../src/data/nutrition";

// Aislamos NutritionBar para comprobar los datos que recibe
// CafeSidebar, sin probar aquí su presentación o animaciones.
vi.mock("../../src/components/Cafe/NutritionBar", () => ({
  default: ({ staticData, apiData, mousePosition, isSidebarHovering }) => (
    <div
      data-testid="nutrition-bar"
      data-name={staticData.name}
      data-quantity={apiData.quantity}
      data-unit={apiData.unit}
      data-icon-color={staticData.iconColor}
      data-mouse-x={mousePosition.x}
      data-mouse-y={mousePosition.y}
      data-sidebar-hovering={String(isSidebarHovering)}
    />
  ),
}));

vi.mock("../../src/context/NutritionContext", () => ({
  useNutritionContext: vi.fn(),
}));

// Genera una respuesta con el contrato normalizado acordado.
// Las claves se corresponden con los nombres de nutrition.js
// después de eliminar sus espacios.
const createNormalizedNutritionData = () => ({
  totalNutrients: Object.fromEntries(
    nutritionData.map((item, index) => [
      item.name.replace(/\s+/g, ""),
      {
        quantity: (index + 1) * 10,
        unit: item.unit,
      },
    ]),
  ),
});

const defaultContext = {
  nutritionData: null,
  isNutritionLoading: false,
  nutritionError: null,
};

describe("CafeSidebar", () => {
  let animationFrames;
  let nextFrameId;

  beforeEach(() => {
    vi.clearAllMocks();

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

    useNutritionContext.mockReturnValue(defaultContext);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  describe("Estados de presentación", () => {
    it("debe mostrar el título de nutrición", () => {
      render(<CafeSidebar />);

      expect(
        screen.getByRole("heading", { name: "Nutrición" }),
      ).toBeInTheDocument();
    });

    it("debe mostrar el estado de carga cuando está cargando", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        isNutritionLoading: true,
      });

      render(<CafeSidebar />);

      expect(screen.getByText("Cargando...")).toBeInTheDocument();
      expect(screen.queryAllByTestId("nutrition-bar")).toHaveLength(0);
    });

    it("debe dar prioridad al estado de carga sobre los datos y errores", () => {
      useNutritionContext.mockReturnValue({
        nutritionData: createNormalizedNutritionData(),
        isNutritionLoading: true,
        nutritionError: "Error de prueba",
      });

      render(<CafeSidebar />);

      expect(screen.getByText("Cargando...")).toBeInTheDocument();
      expect(
        screen.queryByText("No hay datos de nutrición disponibles."),
      ).not.toBeInTheDocument();
      expect(screen.queryAllByTestId("nutrition-bar")).toHaveLength(0);
    });

    it("debe mostrar el mensaje de error cuando no hay datos nutricionales", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionError: "Error al consultar la API",
      });

      render(<CafeSidebar />);

      expect(
        screen.getByText("No hay datos de nutrición disponibles."),
      ).toBeInTheDocument();
    });

    it("debe mostrar el mensaje de ausencia de datos si no hay error", () => {
      render(<CafeSidebar />);

      expect(screen.getByText("Sin datos nutricionales.")).toBeInTheDocument();
    });

    it("debe mostrar ausencia de datos cuando falta totalNutrients", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: {},
      });

      render(<CafeSidebar />);

      expect(screen.getByText("Sin datos nutricionales.")).toBeInTheDocument();
    });
  });

  describe("Integración con el contrato normalizado", () => {
    it("debe representar los 23 nutrientes cuando todos están disponibles", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: createNormalizedNutritionData(),
      });

      render(<CafeSidebar />);

      expect(screen.getAllByTestId("nutrition-bar")).toHaveLength(
        nutritionData.length,
      );
    });

    it("debe relacionar cada nutriente con su clave normalizada", () => {
      const normalizedData = createNormalizedNutritionData();

      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: normalizedData,
      });

      render(<CafeSidebar />);

      for (const item of nutritionData) {
        const nutrientKey = item.name.replace(/\s+/g, "");
        const bar = screen.getAllByTestId("nutrition-bar").find((element) => element.dataset.name === item.name);

        expect(bar).toBeDefined();

        expect(bar).toHaveAttribute(
          "data-quantity",
          String(normalizedData.totalNutrients[nutrientKey].quantity),
        );
        expect(bar).toHaveAttribute(
          "data-unit",
          normalizedData.totalNutrients[nutrientKey].unit,
        );
      }
    });

    it("debe conservar los atributos visuales de nutrition.js", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: createNormalizedNutritionData(),
      });

      render(<CafeSidebar />);

      for (const item of nutritionData) {
        const bar = screen.getAllByTestId("nutrition-bar").find((element) => element.dataset.name === item.name);  expect(bar).toBeDefined();

        expect(bar).toHaveAttribute("data-icon-color", item.iconColor);
      }
    });

    it("debe conservar los cuatro macronutrientes principales aunque falten sus datos", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: {
          totalNutrients: {},
        },
      });

      render(<CafeSidebar />);

      const coreMacros = [
        "Calorías",
        "Proteínas",
        "Carbohidratos",
        "Grasas Totales",
      ];

      expect(screen.getAllByTestId("nutrition-bar")).toHaveLength(4);

      for (const name of coreMacros) {
        const bar = screen.getAllByTestId("nutrition-bar").find((element) => element.dataset.name === item.name);  expect(bar).toBeDefined();

        expect(bar).toHaveAttribute("data-quantity", "0");
      }
    });

    it("debe omitir nutrientes secundarios cuando no están disponibles", () => {
      const normalizedData = createNormalizedNutritionData();

      delete normalizedData.totalNutrients.Fibra;

      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: normalizedData,
      });

      render(<CafeSidebar />);

      expect(
        screen.queryByTestId("nutrition-bar", { name: "Fibra" }),
      ).not.toBeInTheDocument();

      expect(screen.getAllByTestId("nutrition-bar")).toHaveLength(
        nutritionData.length - 1,
      );
    });

    it("debe utilizar la unidad del backend cuando está disponible", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: {
          totalNutrients: {
            Proteínas: {
              quantity: 25,
              unit: "mg",
            },
          },
        },
      });

      render(<CafeSidebar />);

      const bar = screen.getAllByTestId("nutrition-bar").find((element) => element.dataset.name === item.name);  expect(bar).toBeDefined();

      expect(bar).toHaveAttribute("data-quantity", "25");
      expect(bar).toHaveAttribute("data-unit", "mg");
    });

    it("debe utilizar la unidad estática cuando la respuesta no proporciona una", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: {
          totalNutrients: {
            Proteínas: {
              quantity: 25,
              unit: "",
            },
          },
        },
      });

      render(<CafeSidebar />);

      const protein = nutritionData.find(
        (item) => item.name === "Proteínas",
      );

      const bar = screen.getAllByTestId("nutrition-bar").find((element) => element.dataset.name === item.name);  expect(bar).toBeDefined();

      expect(bar).toHaveAttribute("data-unit", protein.unit);
    });

    it("debe sustituir cantidades no numéricas por cero", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: {
          totalNutrients: {
            Proteínas: {
              quantity: "25",
              unit: "g",
            },
          },
        },
      });

      render(<CafeSidebar />);

      const bar = screen.getAllByTestId("nutrition-bar").find((element) => element.dataset.name === item.name);  expect(bar).toBeDefined();

      expect(bar).toHaveAttribute("data-quantity", "0");
    });
  });

  describe("Interacción y seguimiento del ratón", () => {
    it("debe activar el estado de hover al entrar en el sidebar", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: createNormalizedNutritionData(),
      });

      const { container } = render(<CafeSidebar />);

      fireEvent.mouseEnter(container.firstChild);

      const bars = screen.getAllByTestId("nutrition-bar");

      for (const bar of bars) {
        expect(bar).toHaveAttribute("data-sidebar-hovering", "true");
      }
    });

    it("debe desactivar el estado de hover al salir del sidebar", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: createNormalizedNutritionData(),
      });

      const { container } = render(<CafeSidebar />);

      fireEvent.mouseEnter(container.firstChild);
      fireEvent.mouseLeave(container.firstChild);

      const bars = screen.getAllByTestId("nutrition-bar");

      for (const bar of bars) {
        expect(bar).toHaveAttribute("data-sidebar-hovering", "false");
      }
    });

    it("debe agrupar movimientos del ratón y conservar la posición más reciente", () => {
      useNutritionContext.mockReturnValue({
        ...defaultContext,
        nutritionData: createNormalizedNutritionData(),
      });

      render(<CafeSidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 150,
      });

      fireEvent.mouseMove(window, {
        clientX: 250,
        clientY: 300,
      });

      expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
      expect(requestAnimationFrame).toHaveBeenCalledTimes(2);

      const latestCallback = animationFrames.get(2);

      act(() => {
        latestCallback(100);
      });

      const bars = screen.getAllByTestId("nutrition-bar");

      for (const bar of bars) {
        expect(bar).toHaveAttribute("data-mouse-x", "250");
        expect(bar).toHaveAttribute("data-mouse-y", "300");
      }
    });

    it("debe retirar el listener global de mousemove al desmontarse", () => {
      const removeListener = vi.spyOn(window, "removeEventListener");

      const { unmount } = render(<CafeSidebar />);

      unmount();

      expect(removeListener).toHaveBeenCalledWith(
        "mousemove",
        expect.any(Function),
      );
    });

    it("debe cancelar un frame pendiente al desmontarse", () => {
      const { unmount } = render(<CafeSidebar />);

      fireEvent.mouseMove(window, {
        clientX: 100,
        clientY: 150,
      });

      unmount();

      expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
    });
  });
});
