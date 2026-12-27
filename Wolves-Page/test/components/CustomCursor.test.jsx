import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";

import CustomCursor from "../../src/components/Cursor/CustomCursor";

import TrunkImage from "../../src/components/Cursor/wood_32x32.png";
import LeafImage from "../../src/components/Cursor/leaf_32x32.png";
import FlowerImage from "../../src/components/Cursor/flower_32x32.png";
import CoffeeImage from "../../src/components/Cursor/coffee_32x32.png";
import BreadImage from "../../src/components/Cursor/bread_32x32.png";

const CAFE_PATH = "/cafe";
const ICON_CYCLE_INTERVAL = 5000;
const SPIN_DURATION = 300;

const NavigationControls = () => {
  const navigate = useNavigate();

  return (
    <div>
      <button type="button" onClick={() => navigate("/")}>
        Bosque
      </button>
      <button type="button" onClick={() => navigate(CAFE_PATH)}>
        Café
      </button>
      <button type="button" onClick={() => navigate("/certificaciones")}>
        Certificaciones
      </button>
    </div>
  );
};

const renderCursor = (initialPath = "/") => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <CustomCursor />
      <NavigationControls />
    </MemoryRouter>
  );
};

const getCursorImage = () => screen.getByRole("img");

const advanceTime = (milliseconds) => {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
};

describe("CustomCursor", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("Renderizado e inicialización", () => {
    it("debe renderizar siempre el cursor personalizado", () => {
      renderCursor();
      expect(getCursorImage()).toBeInTheDocument();
    });

    it("debe comenzar fuera de la pantalla", () => {
      const { container } = renderCursor();
      expect(container.firstChild.style.transform).toBe("translate(-100px, -100px)");
    });

    it("debe mostrar el tronco inicialmente en el bosque", () => {
      renderCursor("/");
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
      expect(getCursorImage()).toHaveAttribute("alt", "Tronco");
    });

    it("debe mostrar café inicialmente en la ruta /cafe", () => {
      renderCursor(CAFE_PATH);
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);
      expect(getCursorImage()).toHaveAttribute("alt", "Café");
    });

    it("debe utilizar el cursor del bosque en rutas no especiales", () => {
      renderCursor("/certificaciones");
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
    });

    it("debe mantener el cursor fijo y sin interceptar eventos", () => {
      const { container } = renderCursor();
      const cursor = container.firstChild;
      expect(cursor).toHaveClass("fixed");
      expect(cursor).toHaveClass("pointer-events-none");
      expect(cursor).toHaveClass("z-[9999]");
    });
  });

  describe("Seguimiento del mouse", () => {
    it("debe actualizar la posición con las coordenadas del mouse", () => {
      const { container } = renderCursor();
      fireEvent.mouseMove(document.body, { clientX: 250, clientY: 400 });
      expect(container.firstChild.style.transform).toBe("translate(250px, 400px)");
    });

    it("debe actualizar ambas coordenadas independientemente", () => {
      const { container } = renderCursor();
      fireEvent.mouseMove(document.body, { clientX: 120, clientY: 0 });
      expect(container.firstChild.style.transform).toBe("translate(120px, 0px)");

      fireEvent.mouseMove(document.body, { clientX: 0, clientY: 350 });
      expect(container.firstChild.style.transform).toBe("translate(0px, 350px)");
    });

    it("debe conservar el movimiento del cursor en la ruta Café", () => {
      const { container } = renderCursor(CAFE_PATH);
      fireEvent.mouseMove(document.body, { clientX: 300, clientY: 200 });
      expect(container.firstChild.style.transform).toBe("translate(300px, 200px)");
    });

    it("debe registrar un listener mousemove", () => {
      const addEventListenerSpy = vi.spyOn(window, "addEventListener");
      renderCursor();
      expect(addEventListenerSpy).toHaveBeenCalledWith(
        "mousemove",
        expect.any(Function)
      );
    });

    it("debe retirar el listener mousemove al desmontarse", () => {
      const addEventListenerSpy = vi.spyOn(window, "addEventListener");
      const removeEventListenerSpy = vi.spyOn(window, "removeEventListener");

      const { unmount } = renderCursor();
      const registeredHandler = addEventListenerSpy.mock.calls.find(
        ([eventName]) => eventName === "mousemove"
      )?.[1];

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        "mousemove",
        registeredHandler
      );
    });
  });

  describe("Detección de elementos en el bosque", () => {
    it("debe mostrar tronco sobre un elemento normal", () => {
      renderCursor();
      const target = document.createElement("div");
      document.body.appendChild(target);

      fireEvent.mouseMove(target, { clientX: 100, clientY: 100 });
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
      target.remove();
    });

    it("debe mostrar hoja sobre elementos con leaf-trigger", () => {
      renderCursor();
      const target = document.createElement("div");
      target.className = "leaf-trigger";
      document.body.appendChild(target);

      fireEvent.mouseMove(target);
      expect(getCursorImage()).toHaveAttribute("src", LeafImage);
      expect(getCursorImage()).toHaveAttribute("alt", "Hoja");
      target.remove();
    });

    it("debe mostrar flor sobre elementos con flower-trigger", () => {
      renderCursor();
      const target = document.createElement("div");
      target.className = "flower-trigger";
      document.body.appendChild(target);

      fireEvent.mouseMove(target);
      expect(getCursorImage()).toHaveAttribute("src", FlowerImage);
      expect(getCursorImage()).toHaveAttribute("alt", "Flor");
      target.remove();
    });

    it("debe mostrar hoja sobre enlaces", () => {
      renderCursor();
      const target = document.createElement("a");
      target.href = "#";
      document.body.appendChild(target);

      fireEvent.mouseMove(target);
      expect(getCursorImage()).toHaveAttribute("src", LeafImage);
      target.remove();
    });

    it("debe mostrar hoja sobre botones", () => {
      renderCursor();
      const target = document.createElement("button");
      target.type = "button";
      document.body.appendChild(target);

      fireEvent.mouseMove(target);
      expect(getCursorImage()).toHaveAttribute("src", LeafImage);
      target.remove();
    });

    it("debe detectar elementos interactivos anidados", () => {
      renderCursor();
      const button = document.createElement("button");
      const nestedElement = document.createElement("span");
      button.type = "button";
      button.appendChild(nestedElement);
      document.body.appendChild(button);

      fireEvent.mouseMove(nestedElement);
      expect(getCursorImage()).toHaveAttribute("src", LeafImage);
      button.remove();
    });

    it("debe dar prioridad a flower-trigger sobre leaf-trigger", () => {
      renderCursor();
      const target = document.createElement("div");
      target.className = "flower-trigger leaf-trigger";
      document.body.appendChild(target);

      fireEvent.mouseMove(target);
      expect(getCursorImage()).toHaveAttribute("src", FlowerImage);
      target.remove();
    });

    it("debe volver a tronco al abandonar un elemento interactivo", () => {
      renderCursor();
      const button = document.createElement("button");
      button.type = "button";
      document.body.appendChild(button);

      fireEvent.mouseMove(button);
      expect(getCursorImage()).toHaveAttribute("src", LeafImage);

      fireEvent.mouseMove(document.body);
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
      button.remove();
    });

    it("debe aplicar la transformación correspondiente a cada icono", () => {
      renderCursor();

      const leaf = document.createElement("div");
      leaf.className = "leaf-trigger";
      document.body.appendChild(leaf);
      fireEvent.mouseMove(leaf);
      expect(getCursorImage().parentElement.style.transform).toContain("scale(1.4)");

      const flower = document.createElement("div");
      flower.className = "flower-trigger";
      document.body.appendChild(flower);
      fireEvent.mouseMove(flower);
      expect(getCursorImage().parentElement.style.transform).toContain("opacity(0.7)");

      leaf.remove();
      flower.remove();
    });
  });

  describe("Ciclo de iconos del Café", () => {
    it("debe comenzar mostrando café sin iniciar el giro", () => {
      renderCursor(CAFE_PATH);
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(0deg)");
    });

    it("no debe iniciar el giro antes de los 5000 ms", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL - 1);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(0deg)");
    });

    it("debe iniciar el giro exactamente a los 5000 ms", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(360deg)");
    });

    it("debe conservar el icono durante los 300 ms de animación", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL);
      advanceTime(SPIN_DURATION - 1);
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);
    });

    it("debe cambiar de café a pan al completar los 300 ms", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL + SPIN_DURATION);
      expect(getCursorImage()).toHaveAttribute("src", BreadImage);
      expect(getCursorImage()).toHaveAttribute("alt", "Pan");
    });

    it("debe terminar el giro al cambiar el icono", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL + SPIN_DURATION);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(0deg)");
    });

    it("debe aplicar la escala correspondiente al icono de pan", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL + SPIN_DURATION);
      expect(getCursorImage().parentElement.style.transform).toContain("scale(1.2)");
    });

    it("debe iniciar el siguiente giro después de otros 5000 ms", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL + SPIN_DURATION);
      expect(getCursorImage()).toHaveAttribute("src", BreadImage);

      advanceTime(ICON_CYCLE_INTERVAL - 1);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(0deg)");

      advanceTime(1);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(360deg)");
    });

    it("debe alternar nuevamente de pan a café", () => {
      renderCursor(CAFE_PATH);
      advanceTime((ICON_CYCLE_INTERVAL + SPIN_DURATION) * 2);
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);
      expect(getCursorImage()).toHaveAttribute("alt", "Café");
    });

    it("debe ignorar los triggers del bosque en la ruta Café", () => {
      renderCursor(CAFE_PATH);
      const flower = document.createElement("div");
      flower.className = "flower-trigger";
      document.body.appendChild(flower);

      fireEvent.mouseMove(flower);
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);
      flower.remove();
    });
  });

  describe("Cambios de ruta", () => {
    it("debe cambiar de tronco a café al entrar al Café", () => {
      renderCursor("/");
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
      fireEvent.click(screen.getByRole("button", { name: "Café" }));
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);
    });

    it("debe volver a tronco al salir del Café hacia el bosque", () => {
      renderCursor(CAFE_PATH);
      fireEvent.click(screen.getByRole("button", { name: "Bosque" }));
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
    });

    it("debe conservar el cursor del bosque al cambiar a otra ruta", () => {
      renderCursor("/");
      fireEvent.click(screen.getByRole("button", { name: "Certificaciones" }));
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
    });

    it("debe detener el intervalo del Café al abandonar esa ruta", () => {
      renderCursor(CAFE_PATH);
      expect(vi.getTimerCount()).toBe(1);
      fireEvent.click(screen.getByRole("button", { name: "Bosque" }));
      expect(vi.getTimerCount()).toBe(0);
    });

    it("debe limpiar el listener anterior al cambiar de ruta", () => {
      const addEventListenerSpy = vi.spyOn(window, "addEventListener");
      const removeEventListenerSpy = vi.spyOn(window, "removeEventListener");

      renderCursor("/");
      const previousHandler = addEventListenerSpy.mock.calls.find(
        ([eventName]) => eventName === "mousemove"
      )?.[1];

      fireEvent.click(screen.getByRole("button", { name: "Café" }));

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        "mousemove",
        previousHandler
      );
    });

    it("debe balancear altas y bajas de mousemove tras cambiar de ruta", () => {
      const addEventListenerSpy = vi.spyOn(window, "addEventListener");
      const removeEventListenerSpy = vi.spyOn(window, "removeEventListener");

      renderCursor("/");
      fireEvent.click(screen.getByRole("button", { name: "Café" }));
      fireEvent.click(screen.getByRole("button", { name: "Bosque" }));

      const adds = addEventListenerSpy.mock.calls.filter(
        ([eventName]) => eventName === "mousemove"
      ).length;
      const removes = removeEventListenerSpy.mock.calls.filter(
        ([eventName]) => eventName === "mousemove"
      ).length;

      expect(adds).toBeGreaterThan(0);
      expect(removes).toBeGreaterThanOrEqual(adds - 1);
    });

    it("no debe mantener el giro activo al abandonar el Café", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(360deg)");

      fireEvent.click(screen.getByRole("button", { name: "Bosque" }));
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
      expect(getCursorImage().parentElement.style.transform).toContain("rotate(0deg)");
    });

    it("no debe ejecutar un cambio de icono pendiente después de abandonar el Café", () => {
      renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL);
      expect(getCursorImage()).toHaveAttribute("src", CoffeeImage);

      fireEvent.click(screen.getByRole("button", { name: "Bosque" }));
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);

      advanceTime(SPIN_DURATION);
      expect(getCursorImage()).toHaveAttribute("src", TrunkImage);
    });
  });

  describe("Desmontaje y limpieza", () => {
    it("debe limpiar el intervalo al desmontarse en la ruta Café", () => {
      const { unmount } = renderCursor(CAFE_PATH);
      expect(vi.getTimerCount()).toBe(1);
      unmount();
      expect(vi.getTimerCount()).toBe(0);
    });

    it("debe cancelar el timeout de animación al desmontarse", () => {
      const { unmount } = renderCursor(CAFE_PATH);
      advanceTime(ICON_CYCLE_INTERVAL);
      unmount();
      expect(() => advanceTime(ICON_CYCLE_INTERVAL + SPIN_DURATION)).not.toThrow();
    });

    it("no debe registrar intervalos en rutas del bosque", () => {
      renderCursor("/");
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
