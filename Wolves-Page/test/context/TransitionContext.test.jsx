import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TransitionProvider, useTransitionContext } from "../../src/context/TransitionContext";

// Componente auxiliar definido fuera de las pruebas.
const Consumer = () => {
  const { isTransitioning, destinationPath, startTransition, endTransition } =
    useTransitionContext();

  return (
    <div>
      <span data-testid="transition-state">{String(isTransitioning)}</span>

      <span data-testid="destination">{destinationPath}</span>

      <button type="button" onClick={() => startTransition("/projects")}>
        Start transition
      </button>

      <button type="button" onClick={endTransition}>
        End transition
      </button>
    </div>
  );
};

describe("TransitionContext", () => {
  it("inicia con la transición inactiva y la ruta predeterminada", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    expect(result.current.isTransitioning).toBe(false);
    expect(result.current.destinationPath).toBe("/");
  });

  it("activa la transición y establece la ruta de destino", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    act(() => {
      result.current.startTransition("/projects");
    });

    expect(result.current.isTransitioning).toBe(true);
    expect(result.current.destinationPath).toBe("/projects");
  });

  it("reemplaza el destino anterior al iniciar otra transición", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    act(() => {
      result.current.startTransition("/projects");
    });

    act(() => {
      result.current.startTransition("/about");
    });

    expect(result.current.isTransitioning).toBe(true);
    expect(result.current.destinationPath).toBe("/about");
  });

  it("desactiva la transición al ejecutar endTransition", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    act(() => {
      result.current.startTransition("/projects");
    });

    act(() => {
      result.current.endTransition();
    });

    expect(result.current.isTransitioning).toBe(false);
  });

  it("conserva la ruta de destino después de finalizar la transición", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    act(() => {
      result.current.startTransition("/projects");
    });

    act(() => {
      result.current.endTransition();
    });

    expect(result.current.destinationPath).toBe("/projects");
    expect(result.current.isTransitioning).toBe(false);
  });

  it("permite iniciar una nueva transición después de finalizar la anterior", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    act(() => {
      result.current.startTransition("/projects");
      result.current.endTransition();
      result.current.startTransition("/contact");
    });

    expect(result.current.isTransitioning).toBe(true);
    expect(result.current.destinationPath).toBe("/contact");
  });

  it("mantiene estables las referencias de sus funciones entre renders", () => {
    const { result } = renderHook(() => useTransitionContext(), {
      wrapper: TransitionProvider,
    });

    const initialStartTransition = result.current.startTransition;
    const initialEndTransition = result.current.endTransition;

    act(() => {
      result.current.startTransition("/projects");
    });

    expect(result.current.startTransition).toBe(initialStartTransition);
    expect(result.current.endTransition).toBe(initialEndTransition);
  });

  it("proporciona el contexto a los componentes descendientes", () => {
    render(
      <TransitionProvider>
        <Consumer />
      </TransitionProvider>,
    );

    expect(screen.getByTestId("transition-state")).toHaveTextContent("false");

    expect(screen.getByTestId("destination")).toHaveTextContent("/");
  });

  it("actualiza los componentes consumidores cuando cambia el contexto", () => {
    render(
      <TransitionProvider>
        <Consumer />
      </TransitionProvider>,
    );

    act(() => {
      screen
        .getByRole("button", {
          name: "Start transition",
        })
        .click();
    });

    expect(screen.getByTestId("transition-state")).toHaveTextContent("true");

    expect(screen.getByTestId("destination")).toHaveTextContent("/projects");

    act(() => {
      screen
        .getByRole("button", {
          name: "End transition",
        })
        .click();
    });

    expect(screen.getByTestId("transition-state")).toHaveTextContent("false");

    expect(screen.getByTestId("destination")).toHaveTextContent("/projects");
  });
});
