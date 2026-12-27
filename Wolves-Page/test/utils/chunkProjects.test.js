
import { describe, expect, it } from "vitest";
import {
  chunkProjects,
  getUniqueSectionsCount,
  PROJECTS_PAGE_SIZE,
} from "../../src/utils/chunkProjects";

describe("chunkProjects", () => {
  it("devuelve un array vacío cuando no hay proyectos", () => {
    expect(chunkProjects([])).toEqual([]);
  });

  it("agrupa los proyectos usando el tamaño predeterminado", () => {
    const projects = Array.from({ length: 15 }, (_, i) => i + 1);

    const result = chunkProjects(projects);

    expect(result).toHaveLength(2);
    expect(result[0]).toHaveLength(10);
    expect(result[1]).toHaveLength(5);
  });

  it("permite utilizar un tamaño personalizado", () => {
    expect(chunkProjects([1, 2, 3, 4, 5], 2)).toEqual([
      [1, 2],
      [3, 4],
      [5],
    ]);
  });

  it("no modifica el array original", () => {
    const projects = [1, 2, 3];

    chunkProjects(projects, 2);

    expect(projects).toEqual([1, 2, 3]);
  });
});

describe("getUniqueSectionsCount", () => {
  it("incluye las dos secciones fijas", () => {
    expect(getUniqueSectionsCount([])).toBe(2);
  });

  it("suma las páginas de proyectos a las secciones fijas", () => {
    const projects = Array.from({ length: 15 }, (_, i) => i + 1);

    expect(getUniqueSectionsCount(projects)).toBe(4);
  });

  it("utiliza el tamaño de página predeterminado", () => {
    expect(PROJECTS_PAGE_SIZE).toBe(10);
  });
});
