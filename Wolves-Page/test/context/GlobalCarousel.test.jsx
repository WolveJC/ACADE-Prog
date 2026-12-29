import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CarouselProvider, useCarouselContext } from "../../src/context/GlobalCarousel";

// Componente auxiliar para consumir y comprobar el contexto.
const Consumer = () => {
  const {
    carouselRef,
    isPaused,
    currentSpeed,
    currentSlideIndex,
    totalSlides,
    totalUniqueSlides,
    togglePause,
    startAcceleration,
    stopAcceleration,
  } = useCarouselContext();

  return (
    <div>
      <div ref={carouselRef} data-testid="carousel" />

      <span data-testid="paused">{String(isPaused)}</span>

      <span data-testid="speed">{currentSpeed}</span>

      <span data-testid="slide-index">{currentSlideIndex}</span>

      <span data-testid="total-slides">{totalSlides}</span>

      <span data-testid="unique-slides">{totalUniqueSlides}</span>

      <button type="button" onClick={togglePause}>
        Toggle pause
      </button>

      <button type="button" onClick={() => startAcceleration(1)}>
        Accelerate
      </button>

      <button type="button" onClick={stopAcceleration}>
        Stop acceleration
      </button>
    </div>
  );
};

describe("GlobalCarousel", () => {
  beforeEach(() => {
    vi.useFakeTimers();

    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: 100,
    });

    Object.defineProperty(window, "scrollY", {
      configurable: true,
      writable: true,
      value: 0,
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("proporciona los valores predeterminados del contexto", () => {
    render(
      <CarouselProvider>
        <Consumer />
      </CarouselProvider>,
    );

    expect(screen.getByTestId("total-slides")).toHaveTextContent("6");
    expect(screen.getByTestId("unique-slides")).toHaveTextContent("3");
  });

  it("acepta y proporciona valores personalizados", () => {
    render(
      <CarouselProvider totalSlides={12} totalUniqueSlides={5}>
        <Consumer />
      </CarouselProvider>,
    );

    expect(screen.getByTestId("total-slides")).toHaveTextContent("12");
    expect(screen.getByTestId("unique-slides")).toHaveTextContent("5");
  });

  it("inicializa useCarousel con la velocidad base configurada", () => {
    render(
      <CarouselProvider>
        <Consumer />
      </CarouselProvider>,
    );

    expect(screen.getByTestId("speed")).toHaveTextContent("5");
    expect(screen.getByTestId("paused")).toHaveTextContent("false");
    expect(screen.getByTestId("slide-index")).toHaveTextContent("0");
  });

  it("proporciona las funciones y estados del hook a los consumidores", () => {
    render(
      <CarouselProvider>
        <Consumer />
      </CarouselProvider>,
    );

    act(() => {
      screen
        .getByRole("button", {
          name: "Toggle pause",
        })
        .click();
    });

    expect(screen.getByTestId("paused")).toHaveTextContent("true");

    act(() => {
      screen
        .getByRole("button", {
          name: "Toggle pause",
        })
        .click();
    });

    expect(screen.getByTestId("paused")).toHaveTextContent("false");

    act(() => {
      screen
        .getByRole("button", {
          name: "Accelerate",
        })
        .click();
    });

    expect(screen.getByTestId("speed")).toHaveTextContent("15");

    act(() => {
      screen
        .getByRole("button", {
          name: "Stop acceleration",
        })
        .click();
    });

    expect(screen.getByTestId("speed")).toHaveTextContent("5");
  });

  it("transmite totalUniqueSlides a useCarousel", () => {
    render(
      <CarouselProvider totalUniqueSlides={2}>
        <Consumer />
      </CarouselProvider>,
    );

    const carousel = screen.getByTestId("carousel");

    act(() => {
      carousel.scrollLeft = 250;
      carousel.dispatchEvent(new Event("scroll"));
    });

    expect(screen.getByTestId("slide-index")).toHaveTextContent("1");
  });

  it("utiliza el valor predeterminado de totalUniqueSlides en el cálculo del índice", () => {
    render(
      <CarouselProvider>
        <Consumer />
      </CarouselProvider>,
    );

    const carousel = screen.getByTestId("carousel");

    act(() => {
      carousel.scrollLeft = 250;
      carousel.dispatchEvent(new Event("scroll"));
    });

    expect(screen.getByTestId("slide-index")).toHaveTextContent("0");
  });

  it("lanza un error cuando se consume fuera de CarouselProvider", () => {
    expect(() => {
      renderHook(() => useCarouselContext());
    }).toThrow("useCarouselContext debe usarse dentro de un CarouselProvider");
  });
});
