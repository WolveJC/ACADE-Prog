import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useScrollPosition from "../../src/hooks/useScrollPosition";

let originalScrollYDescriptor;

const setScrollPosition = (position) => {
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    value: position,
  });
};

const dispatchScroll = (position) => {
  act(() => {
    setScrollPosition(position);
    window.dispatchEvent(new Event("scroll"));
  });
};

describe("useScrollPosition", () => {
  beforeEach(() => {
    originalScrollYDescriptor = Object.getOwnPropertyDescriptor(window, "scrollY");

    setScrollPosition(0);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();

    if (originalScrollYDescriptor) {
      Object.defineProperty(window, "scrollY", originalScrollYDescriptor);
    } else {
      delete window.scrollY;
    }
  });

  it("comienza devolviendo una posición de scroll igual a cero", () => {
    const { result } = renderHook(() => useScrollPosition());

    expect(result.current).toBe(0);
  });

  it("actualiza la posición cuando ocurre un evento scroll", () => {
    const { result } = renderHook(() => useScrollPosition());

    dispatchScroll(250);

    expect(result.current).toBe(250);
  });

  it("refleja correctamente varios cambios de posición", () => {
    const { result } = renderHook(() => useScrollPosition());

    dispatchScroll(150);
    expect(result.current).toBe(150);

    dispatchScroll(500);
    expect(result.current).toBe(500);

    dispatchScroll(75);
    expect(result.current).toBe(75);
  });

  it("registra un listener scroll al montar el hook", () => {
    const addEventListenerSpy = vi.spyOn(window, "addEventListener");

    renderHook(() => useScrollPosition());

    const scrollRegistrations = addEventListenerSpy.mock.calls.filter(
      ([eventName]) => eventName === "scroll",
    );

    expect(scrollRegistrations).toHaveLength(1);
    expect(scrollRegistrations[0][2]).toEqual({
      passive: true,
    });
  });

  it("elimina el listener scroll al desmontar el hook", () => {
    const removeEventListenerSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = renderHook(() => useScrollPosition());

    unmount();

    const scrollRemovals = removeEventListenerSpy.mock.calls.filter(
      ([eventName]) => eventName === "scroll",
    );

    expect(scrollRemovals).toHaveLength(1);
  });
});
