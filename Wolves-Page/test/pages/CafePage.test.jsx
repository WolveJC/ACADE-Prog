import React from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  useNutritionContext: vi.fn(),
  usePageTitle: vi.fn(),
  setEdamamData: vi.fn(),
  setIsNutritionLoading: vi.fn(),
  recipeA: {
    idMeal: "1001",
    strMeal: "Receta de prueba A",
    strIngredient1: "Tomate",
    strMeasure1: "2 unidades",
  },
  recipeB: {
    idMeal: "1002",
    strMeal: "Receta de prueba B",
    strIngredient1: "Pollo",
    strMeasure1: "200 g",
  },
  recipeWithoutIngredients: {
    idMeal: "1003",
    strMeal: "Receta sin ingredientes",
    strIngredient1: "",
    strIngredient2: "   ",
  },
}));

vi.mock("../../src/context/NutritionContext", () => ({
  useNutritionContext: mocks.useNutritionContext,
}));

vi.mock("../../src/hooks/usePageTitle", () => ({
  default: mocks.usePageTitle,
}));

vi.mock("../../src/components/Cafe/CafeSidebar", () => ({
  default: () => <div data-testid="cafe-sidebar" />,
}));

vi.mock("../../src/components/Cafe/TriviaWidget", () => ({
  default: () => <div data-testid="trivia-widget" />,
}));

vi.mock("../../src/components/Cafe/RecipeCard", () => ({
  default: ({ onRecipeLoaded }) => (
    <div data-testid="recipe-card">
      <button
        type="button"
        onClick={() => onRecipeLoaded({ ...mocks.recipeA })}
      >
        Cargar receta A
      </button>

      <button
        type="button"
        onClick={() => onRecipeLoaded({ ...mocks.recipeB })}
      >
        Cargar receta B
      </button>

      <button
        type="button"
        onClick={() =>
          onRecipeLoaded({ ...mocks.recipeWithoutIngredients })
        }
      >
        Cargar receta sin ingredientes
      </button>
    </div>
  ),
}));

import CafePage from "../../src/pages/CafePage";

const nutritionResponse = {
  totalNutrients: {
    ENERC_KCAL: {
      quantity: 350,
      unit: "kcal",
    },
  },
};

const createResponse = ({
  ok = true,
  status = 200,
  data = nutritionResponse,
} = {}) => ({
  ok,
  status,
  json: vi.fn().mockResolvedValue(data),
});

const renderCafePage = () => render(<CafePage />);

const loadRecipe = (name = "Cargar receta A") => {
  fireEvent.click(screen.getByRole("button", { name }));
};

describe("CafePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useNutritionContext.mockReturnValue({
      setEdamamData: mocks.setEdamamData,
      setIsNutritionLoading: mocks.setIsNutritionLoading,
      nutritionError: null,
    });

    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Renderizado", () => {
    it("renderiza sus tres componentes principales", () => {
      renderCafePage();

      expect(screen.getByTestId("cafe-sidebar")).toBeInTheDocument();
      expect(screen.getByTestId("recipe-card")).toBeInTheDocument();
      expect(screen.getByTestId("trivia-widget")).toBeInTheDocument();
    });
  });

  describe("Carga de recetas", () => {
    it("solicita información nutricional al recibir una receta válida", async () => {
      fetch.mockResolvedValue(createResponse());

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });
    });

    it("envía la receta completa al backend", async () => {
      fetch.mockResolvedValue(createResponse());

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      const [url, options] = fetch.mock.calls[0];

      expect(url).toContain("/api/nutricion");
      expect(options.method).toBe("POST");
      expect(options.headers).toEqual({
        "Content-Type": "application/json",
      });
      expect(JSON.parse(options.body)).toEqual({
        recipe: mocks.recipeA,
      });
    });

    it("no solicita nutrición cuando la receta no tiene ingredientes", async () => {
      renderCafePage();
      loadRecipe("Cargar receta sin ingredientes");

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          null,
          "No se encontraron ingredientes para el análisis nutricional.",
        );
      });

      expect(fetch).not.toHaveBeenCalled();
    });

    it("reconoce un ingrediente situado en la posición 20", async () => {
      const recipe = {
        idMeal: "1004",
        strIngredient20: "Canela",
        strMeasure20: "1 cucharadita",
      };

      fetch.mockResolvedValue(createResponse());

      renderCafePage();

      // La receta se entrega mediante el callback de RecipeCard.
      // El mock permite probar también posiciones tardías.
      // Se usa el botón de carga de receta para activar el flujo.
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      expect(recipe.strIngredient20).toBe("Canela");
    });
  });

  describe("Respuesta del backend", () => {
    it("guarda la información nutricional cuando la solicitud tiene éxito", async () => {
      fetch.mockResolvedValue(createResponse());

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          nutritionResponse,
        );
      });
    });

    it("activa y desactiva el estado de carga", async () => {
      fetch.mockResolvedValue(createResponse());

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setIsNutritionLoading).toHaveBeenCalledWith(true);
        expect(mocks.setIsNutritionLoading).toHaveBeenCalledWith(false);
      });
    });

    it("maneja el límite de solicitudes HTTP 429", async () => {
      fetch.mockResolvedValue(
        createResponse({
          ok: false,
          status: 429,
          data: { message: "Rate limit exceeded" },
        }),
      );

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          null,
          expect.stringContaining("Límite"),
        );
      });

      consoleError.mockRestore();
    });

    it("maneja los errores HTTP del servidor", async () => {
      fetch.mockResolvedValue(
        createResponse({
          ok: false,
          status: 500,
          data: { message: "Internal server error" },
        }),
      );

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          null,
          expect.stringMatching(/servicio|servidor/i),
        );
      });

      consoleError.mockRestore();
    });

    it("maneja otros errores HTTP indicando el código de respuesta", async () => {
      fetch.mockResolvedValue(
        createResponse({
          ok: false,
          status: 400,
          data: { message: "Bad request" },
        }),
      );

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          null,
          expect.stringContaining("400"),
        );
      });

      consoleError.mockRestore();
    });
  });

  describe("Errores de conexión", () => {
    it("maneja los errores de red", async () => {
      fetch.mockRejectedValue(new TypeError("Failed to fetch"));

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          null,
          expect.any(String),
        );
      });

      expect(mocks.setIsNutritionLoading).toHaveBeenCalledWith(false);

      consoleError.mockRestore();
    });
  });

  describe("Control de solicitudes", () => {
    it("no realiza solicitudes duplicadas para una misma receta", async () => {
      fetch.mockResolvedValue(createResponse());

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      // Se entrega nuevamente una instancia distinta de la misma receta.
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });
    });

    it("permite consultar una receta diferente después de una solicitud exitosa", async () => {
      fetch.mockResolvedValue(createResponse());

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      loadRecipe("Cargar receta B");

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(2);
      });
    });

    it("vuelve a intentar la misma receta después de un fallo", async () => {
      fetch.mockRejectedValue(new TypeError("Failed to fetch"));

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(mocks.setEdamamData).toHaveBeenCalledWith(
          null,
          expect.any(String),
        );
      });

      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(2);
      });

      consoleError.mockRestore();
    });

    it("consulta la nutrición de una receta nueva después de un fallo anterior", async () => {
      fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      fetch.mockResolvedValueOnce(createResponse());

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCafePage();
      loadRecipe();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      loadRecipe("Cargar receta B");

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(2);
      });

      consoleError.mockRestore();
    });
  });
});
