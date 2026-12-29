import { act, cleanup, render, screen } from "@testing-library/react";
import { createRef, forwardRef, useImperativeHandle } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useCarousel from "../../src/hooks/useCarousel";

// Componente auxiliar para montar el hook sobre un elemento DOM real.
const Harness = forwardRef(function Harness(
  { baseScrollSpeed = 3, intervalTime = 40, totalUniqueSlides = 3 },
  ref,
) {
  const api = useCarousel(baseScrollSpeed, intervalTime, totalUniqueSlides);

  useImperativeHandle(ref, () => api, [api]);

  return <div ref={api.carouselRef} data-testid="carousel" />;
});

// Monta el carrusel y devuelve acceso a su elemento y API.
const createCarousel = ({ baseScrollSpeed = 3, intervalTime = 40, totalUniqueSlides = 3 } = {}) => {
  const apiRef = createRef();

  render(
    <Harness
      ref={apiRef}
      baseScrollSpeed={baseScrollSpeed}
      intervalTime={intervalTime}
      totalUniqueSlides={totalUniqueSlides}
    />,
  );

  const element = screen.getByTestId("carousel");

  Object.defineProperty(element, "scrollWidth", {
    configurable: true,
    value: 600,
  });

  return {
    element,
    get api() {
      return apiRef.current;
    },
  };
};

describe("useCarousel", () => {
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

  it("inicia con los valores predeterminados", () => {
    const { api } = createCarousel();

    expect(api.isPaused).toBe(false);
    expect(api.currentSpeed).toBe(3);
    expect(api.currentSlideIndex).toBe(0);
  });

  it("avanza automáticamente según la velocidad base", () => {
    const { element } = createCarousel({
      baseScrollSpeed: 3,
      intervalTime: 40,
    });

    act(() => {
      vi.advanceTimersByTime(120);
    });

    expect(element.scrollLeft).toBe(9);
  });

  it("detiene el desplazamiento cuando se pausa", () => {
    const { api, element } = createCarousel();

    act(() => {
      api.togglePause();
    });

    expect(api.isPaused).toBe(true);

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(element.scrollLeft).toBe(0);
  });

  it("reanuda el desplazamiento después de quitar la pausa", () => {
    const { api, element } = createCarousel();

    act(() => {
      api.togglePause();
      api.togglePause();
    });

    expect(api.isPaused).toBe(false);

    act(() => {
      vi.advanceTimersByTime(120);
    });

    expect(element.scrollLeft).toBe(9);
  });

  it("acelera hacia adelante al recibir dirección positiva", () => {
    const { api, element } = createCarousel();

    act(() => {
      api.startAcceleration(1);
    });

    expect(api.currentSpeed).toBe(15);

    act(() => {
      vi.advanceTimersByTime(120);
    });

    expect(element.scrollLeft).toBe(45);
  });

  it("acelera hacia atrás al recibir dirección negativa", () => {
    const { api, element } = createCarousel();

    element.scrollLeft = 100;

    act(() => {
      api.startAcceleration(-1);
    });

    expect(api.currentSpeed).toBe(15);

    act(() => {
      vi.advanceTimersByTime(120);
    });

    expect(element.scrollLeft).toBe(55);
  });

  it("detiene la aceleración y recupera la velocidad base", () => {
    const { api } = createCarousel();

    act(() => {
      api.startAcceleration(1);
    });

    expect(api.currentSpeed).toBe(15);

    act(() => {
      api.stopAcceleration();
    });

    expect(api.currentSpeed).toBe(3);
  });

  it("reinicia el desplazamiento al inicio al alcanzar la mitad del ancho hacia adelante", () => {
    const { element } = createCarousel({
      baseScrollSpeed: 3,
      intervalTime: 40,
    });

    element.scrollLeft = 298;

    act(() => {
      vi.advanceTimersByTime(40);
    });

    expect(element.scrollLeft).toBe(0);
  });

  it("salta a la mitad del carrusel al alcanzar el inicio desplazándose hacia atrás", () => {
    const { api, element } = createCarousel();

    element.scrollLeft = 2;

    act(() => {
      api.startAcceleration(-1);
      vi.advanceTimersByTime(40);
    });

    expect(element.scrollLeft).toBe(300);
  });

  it("incrementa la velocidad según la posición del scroll vertical", () => {
    const { element, api } = createCarousel();

    act(() => {
      window.scrollY = 100;
      window.dispatchEvent(new Event("scroll"));
    });

    expect(api.currentSpeed).toBeCloseTo(4.5);

    act(() => {
      vi.advanceTimersByTime(40);
    });

    expect(element.scrollLeft).toBeCloseTo(4.5);
  });

  it("limita el multiplicador de velocidad a 5", () => {
    const { api } = createCarousel();

    act(() => {
      window.scrollY = 10000;
      window.dispatchEvent(new Event("scroll"));
    });

    expect(api.currentSpeed).toBe(15);
  });

  it("no reduce la velocidad base cuando el multiplicador es menor que 1", () => {
    const { api } = createCarousel();

    act(() => {
      window.scrollY = -10;
      window.dispatchEvent(new Event("scroll"));
    });

    expect(api.currentSpeed).toBe(3);
  });

  it("actualiza el índice al llegar al centro de una diapositiva", () => {
    const { api, element } = createCarousel();

    act(() => {
      element.scrollLeft = 60;
      element.dispatchEvent(new Event("scroll"));
    });

    expect(api.currentSlideIndex).toBe(1);
  });

  it("calcula el índice usando el total de diapositivas únicas", () => {
    const { api, element } = createCarousel({
      totalUniqueSlides: 3,
    });

    act(() => {
      element.scrollLeft = 260;
      element.dispatchEvent(new Event("scroll"));
    });

    expect(api.currentSlideIndex).toBe(0);
  });

  it("evita errores cuando el total de diapositivas es cero", () => {
    const { api, element } = createCarousel({
      totalUniqueSlides: 0,
    });

    act(() => {
      element.scrollLeft = 150;
      element.dispatchEvent(new Event("scroll"));
    });

    expect(api.currentSlideIndex).toBe(0);
  });

  it("limpia el intervalo al desmontar el carrusel", () => {
    const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval");

    const { unmount } = render(<Harness />);

    expect(clearIntervalSpy).not.toHaveBeenCalled();

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });

  it("elimina el listener de scroll al desmontar el carrusel", () => {
    const { element } = createCarousel();

    const addListenerSpy = vi.spyOn(element, "addEventListener");
    const removeListenerSpy = vi.spyOn(element, "removeEventListener");

    // El listener ya fue registrado durante el montaje.
    // Montamos otro carrusel para observar el registro desde el principio.
    cleanup();

    const apiRef = createRef();

    render(<Harness ref={apiRef} />);

    const mountedElement = screen.getByTestId("carousel");

    const addSpy = vi.spyOn(mountedElement, "addEventListener");
    const removeSpy = vi.spyOn(mountedElement, "removeEventListener");

    const scrollRegistration = addSpy.mock.calls.find(([eventName]) => eventName === "scroll");

    expect(scrollRegistration).toBeDefined();

    cleanup();

    expect(removeSpy).toHaveBeenCalledWith("scroll", scrollRegistration[1]);

    // Evita dejar referencias innecesarias en el test.
    expect(element).toBeInTheDocument();
    expect(addListenerSpy).toBeDefined();
    expect(removeListenerSpy).toBeDefined();
  });
});
