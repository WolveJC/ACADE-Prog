import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CafeLayout from "../../../src/components/Cafe/CafeLayout";
import { useNutritionContext } from "../../../src/context/NutritionContext";

vi.mock("../../../src/pages/CafePage", () => ({
  default: () => <CafePageConsumer />,
}));

// Consumidor de prueba definido fuera del mock.
// Así evitamos crear componentes que utilicen hooks dentro
// de otras funciones de componentes.
const CafePageConsumer = () => {
  const { nutritionData, isNutritionLoading, nutritionError, setEdamamData } =
    useNutritionContext();

  return (
    <div>
      <span data-testid="nutrition-data">{nutritionData ? "Datos disponibles" : "Sin datos"}</span>

      <span data-testid="nutrition-loading">{String(isNutritionLoading)}</span>

      <span data-testid="nutrition-error">{nutritionError || "Sin errores"}</span>

      <button type="button" onClick={() => setEdamamData({ calories: 450 })}>
        Actualizar nutrición
      </button>
    </div>
  );
};

describe("CafeLayout", () => {
  it("renders CafePage", () => {
    render(<CafeLayout />);

    expect(screen.getByTestId("nutrition-data")).toBeInTheDocument();
  });

  it("provides the default nutrition context to CafePage", () => {
    render(<CafeLayout />);

    expect(screen.getByTestId("nutrition-data")).toHaveTextContent("Sin datos");

    expect(screen.getByTestId("nutrition-loading")).toHaveTextContent("false");

    expect(screen.getByTestId("nutrition-error")).toHaveTextContent("Sin errores");
  });

  it("allows CafePage to update the nutrition context", () => {
    render(<CafeLayout />);

    screen
      .getByRole("button", {
        name: "Actualizar nutrición",
      })
      .click();

    expect(screen.getByTestId("nutrition-data")).toHaveTextContent("Datos disponibles");
  });

  it("does not throw when mounting the nutrition consumer", () => {
    expect(() => render(<CafeLayout />)).not.toThrow();
  });
});
