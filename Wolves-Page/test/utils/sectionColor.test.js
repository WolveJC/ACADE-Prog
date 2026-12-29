import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSectionBackgroundColor } from "../../src/utils/sectionColor";

const CSS_VARS = ["--color-forest-start", "--color-forest-mid", "--color-forest-end"];

const PROJECT_COLORS = ["#1b4d3e", "#4b3621", "#2c2016"];

const ALTERNATE_COLORS = ["#ff0000", "#00ff00", "#0000ff"];

let originalInlineValues = {};

beforeEach(() => {
  originalInlineValues = {};

  CSS_VARS.forEach((variable, index) => {
    originalInlineValues[variable] = document.documentElement.style.getPropertyValue(variable);

    document.documentElement.style.setProperty(variable, PROJECT_COLORS[index]);
  });
});

afterEach(() => {
  // Restaurar los objetos globales antes de acceder al documento.
  vi.unstubAllGlobals();

  CSS_VARS.forEach((variable) => {
    const originalValue = originalInlineValues[variable];

    if (originalValue) {
      document.documentElement.style.setProperty(variable, originalValue);
    } else {
      document.documentElement.style.removeProperty(variable);
    }
  });
});

describe("getSectionBackgroundColor", () => {
  describe("Interpolación de colores", () => {
    it("devuelve el color inicial para la primera sección", () => {
      expect(getSectionBackgroundColor(0, 5)).toBe("rgb(27, 77, 62)");
    });

    it("devuelve el color intermedio en el punto medio del recorrido", () => {
      expect(getSectionBackgroundColor(2, 5)).toBe("rgb(75, 54, 33)");
    });

    it("devuelve el color final para la última sección", () => {
      expect(getSectionBackgroundColor(4, 5)).toBe("rgb(44, 32, 22)");
    });

    it("interpola correctamente entre el color inicial y el intermedio", () => {
      expect(getSectionBackgroundColor(1, 5)).toBe("rgb(51, 66, 48)");
    });

    it("interpola correctamente entre el color intermedio y el final", () => {
      expect(getSectionBackgroundColor(3, 5)).toBe("rgb(60, 43, 28)");
    });
  });

  describe("Límites de los índices", () => {
    it("limita un índice negativo al primer color", () => {
      expect(getSectionBackgroundColor(-1, 5)).toBe("rgb(27, 77, 62)");
    });

    it("limita un índice superior al último color", () => {
      expect(getSectionBackgroundColor(10, 5)).toBe("rgb(44, 32, 22)");
    });

    it("devuelve el color inicial cuando solo existe una sección", () => {
      expect(getSectionBackgroundColor(0, 1)).toBe("#1b4d3e");
    });

    it("devuelve el color inicial cuando el total es cero", () => {
      expect(getSectionBackgroundColor(0, 0)).toBe("#1b4d3e");
    });

    it("devuelve el color inicial cuando el total es negativo", () => {
      expect(getSectionBackgroundColor(0, -1)).toBe("#1b4d3e");
    });

    it("devuelve el color inicial cuando el total no está definido", () => {
      expect(getSectionBackgroundColor(0)).toBe("#1b4d3e");
    });
  });

  describe("Lectura de variables CSS", () => {
    it("utiliza los valores definidos en el documento", () => {
      CSS_VARS.forEach((variable, index) => {
        document.documentElement.style.setProperty(variable, ALTERNATE_COLORS[index]);
      });

      expect(getSectionBackgroundColor(0, 3)).toBe("rgb(255, 0, 0)");

      expect(getSectionBackgroundColor(1, 3)).toBe("rgb(0, 255, 0)");

      expect(getSectionBackgroundColor(2, 3)).toBe("rgb(0, 0, 255)");
    });

    it("utiliza los colores alternativos cuando faltan las variables CSS", () => {
      vi.stubGlobal(
        "getComputedStyle",
        vi.fn(() => ({
          getPropertyValue: () => "",
        })),
      );

      expect(getSectionBackgroundColor(0, 3)).toBe("rgb(27, 77, 62)");

      expect(getSectionBackgroundColor(1, 3)).toBe("rgb(75, 54, 33)");

      expect(getSectionBackgroundColor(2, 3)).toBe("rgb(44, 32, 22)");
    });

    it("utiliza los colores alternativos cuando no existe el entorno del navegador", () => {
      vi.stubGlobal("window", undefined);
      vi.stubGlobal("document", undefined);

      expect(getSectionBackgroundColor(0, 3)).toBe("rgb(27, 77, 62)");

      expect(getSectionBackgroundColor(1, 3)).toBe("rgb(75, 54, 33)");

      expect(getSectionBackgroundColor(2, 3)).toBe("rgb(44, 32, 22)");
    });
  });
});
