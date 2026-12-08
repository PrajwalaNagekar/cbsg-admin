export const DEFAULT_PAGE_SIZE = 10;

export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100];

export const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: String(size),
}));

export const normalizePageSize = (value, fallback = DEFAULT_PAGE_SIZE) => {
  const parsed = Number.parseInt(value, 10);
  return PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : fallback;
};
