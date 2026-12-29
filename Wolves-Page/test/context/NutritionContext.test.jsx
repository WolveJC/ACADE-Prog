import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NutritionProvider, useNutritionContext } from "../../src/context/NutritionContext";

// Componente auxiliar para comprobar el consumo del contexto.
const Consumer = () => {
  const {
    nutritionData,
    isNutritionLoading,
    nutritionError,
    setIsNutritionLoading,
    setEdamamData,
  } = useNutritionContext();

  return (
    <div>
      <span data-testid="nutrition-data">{JSON.stringify(nutritionData)}</span>

      <span data-testid="loading-state">{String(isNutritionLoading)}</span>

      <span data-testid="nutrition-error">{nutritionError ?? "null"}</span>

      <button type="button" onClick={() => setIsNutritionLoading(true)}>
        Start loading
      </button>

      <button type="button" onClick={() => setEdamamData({ calories: 250 })}>
        Save nutrition data
      </button>

      <button type="button" onClick={() => setEdamamData(null, "API error")}>
        Save nutrition error
      </button>
    </div>
  );
};

describe("NutritionContext", () => {
  it("inicia con los valores predeterminados", () => {
    const { result } = renderHook(() => useNutritionContext(), {
      wrapper: NutritionProvider,
    });

    expect(result.current.nutritionData).toBe(null);
    expect(result.current.isNutritionLoading).toBe(false);
    expect(result.current.nutritionError).toBe(null);
  });

  it("actualiza los datos nutricionales", () => {
    const { result } = renderHook(() => useNutritionContext(), {
      wrapper: NutritionProvider,
    });

    const mockData = {
      calories: 250,
      totalWeight: 150,
      totalNutrients: {
        PROCNT: {
          label: "Protein",
          quantity: 12,
          unit: "g",
        },
      },
    };

    act(() => {
      result.current.setEdamamData(mockData);
    });

    expect(result.current.nutritionData).toEqual(mockData);
  });

  it("actualiza el mensaje de error cuando se proporciona", () => {
    const { result } = renderHook(() => useNutritionContext(), {
      wrapper: NutritionProvider,
    });

    act(() => {
      result.current.setEdamamData(null, "API error");
    });

    expect(result.current.nutritionError).toBe("API error");
    expect(result.current.nutritionData).toBe(null);
  });

  it("limpia el error anterior cuando se guardan datos sin proporcionar un error", () => {
    const { result } = renderHook(() => useNutritionContext(), {
      wrapper: NutritionProvider,
    });

    act(() => {
      result.current.setEdamamData(null, "API error");
    });

    expect(result.current.nutritionError).toBe("API error");

    const mockData = {
      calories: 300,
    };

    act(() => {
      result.current.setEdamamData(mockData);
    });

    expect(result.current.nutritionData).toEqual(mockData);
    expect(result.current.nutritionError).toBe(null);
  });

  it("permite modificar el estado de carga independientemente", () => {
    const { result } = renderHook(() => useNutritionContext(), {
      wrapper: NutritionProvider,
    });

    act(() => {
      result.current.setIsNutritionLoading(true);
    });

    expect(result.current.isNutritionLoading).toBe(true);

    act(() => {
      result.current.setIsNutritionLoading(false);
    });

    expect(result.current.isNutritionLoading).toBe(false);
  });

  it("no desactiva automáticamente la carga al guardar datos", () => {
    const { result } = renderHook(() => useNutritionContext(), {
      wrapper: NutritionProvider,
    });

    act(() => {
      result.current.setIsNutritionLoading(true);
    });

    act(() => {
      result.current.setEdamamData({
        calories: 250,
      });
    });

    expect(result.current.nutritionData).toEqual({
      calories: 250,
    });

    expect(result.current.isNutritionLoading).toBe(true);
  });

  it("lanza un error cuando se consume fuera de NutritionProvider", () => {
    expect(() => {
      renderHook(() => useNutritionContext());
    }).toThrow("useNutritionContext debe usarse dentro de un NutritionProvider");
  });

  it("proporciona los estados y sus actualizaciones a los componentes descendientes", () => {
    render(
      <NutritionProvider>
        <Consumer />
      </NutritionProvider>,
    );

    expect(screen.getByTestId("nutrition-data")).toHaveTextContent("null");
    expect(screen.getByTestId("loading-state")).toHaveTextContent("false");
    expect(screen.getByTestId("nutrition-error")).toHaveTextContent("null");

    act(() => {
      screen
        .getByRole("button", {
          name: "Start loading",
        })
        .click();
    });

    expect(screen.getByTestId("loading-state")).toHaveTextContent("true");

    act(() => {
      screen
        .getByRole("button", {
          name: "Save nutrition data",
        })
        .click();
    });

    expect(screen.getByTestId("nutrition-data")).toHaveTextContent('{"calories":250}');

    expect(screen.getByTestId("loading-state")).toHaveTextContent("true");
  });

  it("permite comunicar errores a los componentes consumidores", () => {
    render(
      <NutritionProvider>
        <Consumer />
      </NutritionProvider>,
    );

    act(() => {
      screen
        .getByRole("button", {
          name: "Save nutrition error",
        })
        .click();
    });

    expect(screen.getByTestId("nutrition-error")).toHaveTextContent("API error");
  });
});
