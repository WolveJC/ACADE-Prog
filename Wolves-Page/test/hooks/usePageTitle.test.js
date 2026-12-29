import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import usePageTitle from "../../src/hooks/usePageTitle";

describe("usePageTitle", () => {
  beforeEach(() => {
    document.title = "Título inicial";
  });

  afterEach(() => {
    cleanup();
  });

  it("establece el título al montar el componente", () => {
    renderHook(() => usePageTitle("Inicio"));

    expect(document.title).toBe("Inicio");
  });

  it("actualiza el título cuando cambia la propiedad title", () => {
    const { rerender } = renderHook(({ title }) => usePageTitle(title), {
      initialProps: {
        title: "Inicio",
      },
    });

    expect(document.title).toBe("Inicio");

    rerender({
      title: "Proyectos",
    });

    expect(document.title).toBe("Proyectos");
  });

  it("mantiene el título actualizado después de varios cambios", () => {
    const { rerender } = renderHook(({ title }) => usePageTitle(title), {
      initialProps: {
        title: "Inicio",
      },
    });

    rerender({ title: "Proyectos" });
    rerender({ title: "Acerca de mí" });

    expect(document.title).toBe("Acerca de mí");
  });

  it("no restaura el título anterior al desmontar el componente", () => {
    const { unmount } = renderHook(() => usePageTitle("Página de proyectos"));

    expect(document.title).toBe("Página de proyectos");

    unmount();

    expect(document.title).toBe("Página de proyectos");
  });
});
