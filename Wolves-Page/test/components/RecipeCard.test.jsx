import React, { useCallback, useState } from "react";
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

import RecipeCard from "../../src/components/Cafe/RecipeCard";

const BACKEND_URL = process.env.VITE_BACKEND_URL;

const recipe = {
  idMeal: "52772",
  strMeal: "Teriyaki Chicken Casserole",
  strMealThumb: "https://example.com/recipe.jpg",
  strInstructions: "Mix the ingredients and cook.",
  strIngredient1: "Chicken",
  strMeasure1: "500 g",
  strIngredient2: "Soy sauce",
  strMeasure2: "2 tbsp",
  strIngredient3: "   ",
  strMeasure3: "1 tsp",
  strIngredient20: "Sesame seeds",
  strMeasure20: "To taste",
};

const createResponse = ({
  status = 200,
  ok = true,
  data = { meals: [recipe] },
  jsonError = null,
} = {}) => ({
  status,
  ok,
  json: jsonError
    ? vi.fn().mockRejectedValue(jsonError)
    : vi.fn().mockResolvedValue(data),
});

const renderRecipeCard = (onRecipeLoaded = vi.fn()) =>
  render(<RecipeCard onRecipeLoaded={onRecipeLoaded} />);

describe("RecipeCard", () => {
  let consoleError;

  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubGlobal("fetch", vi.fn());

    consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
    vi.unstubAllGlobals();
  });

  describe("Solicitud inicial", () => {
    it("solicita una receta al montarse", async () => {
      fetch.mockResolvedValue(createResponse());

      renderRecipeCard();

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      expect(fetch).toHaveBeenCalledWith(
        `${BACKEND_URL}/api/receta`,
      );
    });

    it("muestra el indicador de carga mientras espera la respuesta", () => {
      fetch.mockReturnValue(new Promise(() => {}));

      renderRecipeCard();

      expect(
        screen.getByText(/Preparando el plato del día/i),
      ).toBeInTheDocument();
    });

    it("retira el indicador de carga cuando termina la solicitud", async () => {
      fetch.mockResolvedValue(createResponse());

      renderRecipeCard();

      await screen.findByRole("heading", {
        name: recipe.strMeal,
      });

      expect(
        screen.queryByText(/Preparando el plato del día/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("Respuesta exitosa", () => {
    it("muestra los datos principales de la receta", async () => {
      fetch.mockResolvedValue(createResponse());

      renderRecipeCard();

      expect(
        await screen.findByRole("heading", {
          name: recipe.strMeal,
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByText(recipe.strInstructions),
      ).toBeInTheDocument();
    });

    it("notifica al padre con la receta completa", async () => {
      fetch.mockResolvedValue(createResponse());

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(recipe);
      });

      expect(onRecipeLoaded).toHaveBeenCalledTimes(1);
    });

    it("extrae los ingredientes y sus medidas", async () => {
      fetch.mockResolvedValue(createResponse());

      renderRecipeCard();

      await screen.findByRole("heading", {
        name: recipe.strMeal,
      });

      expect(screen.getByText("Chicken")).toBeInTheDocument();
      expect(screen.getByText("500 g")).toBeInTheDocument();

      expect(screen.getByText("Soy sauce")).toBeInTheDocument();
      expect(screen.getByText("2 tbsp")).toBeInTheDocument();

      expect(screen.getByText("Sesame seeds")).toBeInTheDocument();
      expect(screen.getByText("To taste")).toBeInTheDocument();

      expect(screen.queryByText("   ")).not.toBeInTheDocument();
    });

    it("muestra la imagen mediante el proxy del backend", async () => {
      fetch.mockResolvedValue(createResponse());

      renderRecipeCard();

      const image = await screen.findByRole("img", {
        name: `Imagen de ${recipe.strMeal}`,
      });

      const expectedUrl =
        `${BACKEND_URL}/api/proxy-imagen?url=` +
        encodeURIComponent(recipe.strMealThumb);

      expect(image).toHaveAttribute("src", expectedUrl);
    });

    it("no muestra una imagen si la receta no tiene miniatura", async () => {
      const recipeWithoutImage = {
        ...recipe,
        strMealThumb: null,
      };

      fetch.mockResolvedValue(
        createResponse({
          data: { meals: [recipeWithoutImage] },
        }),
      );

      renderRecipeCard();

      await screen.findByRole("heading", {
        name: recipe.strMeal,
      });

      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });
  });

  describe("Respuestas sin receta", () => {
    it.each([
      ["meals es null", { meals: null }],
      ["meals está vacío", { meals: [] }],
      ["meals no existe", {}],
    ])("notifica al padre cuando %s", async (_description, data) => {
      fetch.mockResolvedValue(createResponse({ data }));

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(null);
      });

      expect(
        screen.getByText(/no pudimos cargar la receta/i),
      ).toBeInTheDocument();
    });
  });

  describe("Errores HTTP", () => {
    it("maneja el límite de solicitudes HTTP 429", async () => {
      fetch.mockResolvedValue(
        createResponse({
          status: 429,
          ok: false,
        }),
      );

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(
          null,
          "Ya usaste tu receta del día. Vuelve más tarde.",
        );
      });

      expect(
        screen.getByText(/no pudimos cargar la receta/i),
      ).toBeInTheDocument();
    });

    it("maneja otros errores HTTP", async () => {
      fetch.mockResolvedValue(
        createResponse({
          status: 500,
          ok: false,
        }),
      );

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(
          null,
          "No se pudo cargar la receta del día (MealDB).",
        );
      });
    });
  });

  describe("Errores de procesamiento", () => {
    it("maneja los errores de red", async () => {
      fetch.mockRejectedValue(new TypeError("Failed to fetch"));

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(
          null,
          "Failed to fetch",
        );
      });

      expect(
        screen.getByText(/no pudimos cargar la receta/i),
      ).toBeInTheDocument();
    });

    it("maneja un JSON inválido", async () => {
      fetch.mockResolvedValue(
        createResponse({
          jsonError: new SyntaxError("Unexpected token"),
        }),
      );

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(
          null,
          "Unexpected token",
        );
      });
    });

    it("maneja una respuesta con meals que no es un arreglo", async () => {
      fetch.mockResolvedValue(
        createResponse({
          data: { meals: "invalid" },
        }),
      );

      const onRecipeLoaded = vi.fn();

      renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledWith(
          null,
          expect.any(String),
        );
      });
    });
  });

  describe("Control de solicitudes", () => {
    it("no repite la solicitud después de recibir una receta válida", async () => {
      fetch.mockResolvedValue(createResponse());

      const onRecipeLoaded = vi.fn();

      const { rerender } = renderRecipeCard(onRecipeLoaded);

      await waitFor(() => {
        expect(onRecipeLoaded).toHaveBeenCalledTimes(1);
      });

      rerender(
        <RecipeCard onRecipeLoaded={onRecipeLoaded} />,
      );

      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("no repite la solicitud durante los renders del componente padre", async () => {
      fetch.mockResolvedValue(createResponse());

      const Parent = () => {
        const [count, setCount] = useState(0);

        const handleRecipeLoaded = useCallback(() => {}, []);

        return (
          <>
            <button
              type="button"
              onClick={() => setCount((value) => value + 1)}
            >
              Actualizar padre
            </button>

            <span>{count}</span>

            <RecipeCard onRecipeLoaded={handleRecipeLoaded} />
          </>
        );
      };

      render(<Parent />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Actualizar padre",
        }),
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Actualizar padre",
        }),
      );

      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("repite la solicitud si el callback cambia después de una respuesta vacía", async () => {
      fetch
        .mockResolvedValueOnce(
          createResponse({
            data: { meals: [] },
          }),
        )
        .mockResolvedValueOnce(createResponse());

      const Parent = () => {
        const [version, setVersion] = useState(0);

        const handleRecipeLoaded = useCallback(() => {}, [version]);

        return (
          <>
            <button
              type="button"
              onClick={() => setVersion((value) => value + 1)}
            >
              Cambiar callback
            </button>

            <RecipeCard onRecipeLoaded={handleRecipeLoaded} />
          </>
        );
      };

      render(<Parent />);

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Cambiar callback",
        }),
      );

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(2);
      });
    });
  });
});
