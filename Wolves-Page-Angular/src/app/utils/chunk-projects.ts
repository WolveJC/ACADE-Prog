export const PROJECTS_PAGE_SIZE = 10;

export function chunkProjects<T>(arr: T[], size: number = PROJECTS_PAGE_SIZE): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

const FIXED_SECTIONS_COUNT = 2; // Welcome + AboutMe

export function getUniqueSectionsCount<T>(
  arr: T[],
  size: number = PROJECTS_PAGE_SIZE
): number {
  return FIXED_SECTIONS_COUNT + chunkProjects(arr, size).length;
}
