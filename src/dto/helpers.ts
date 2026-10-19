// numeric(12, 2) columns come from pg as strings, the API returns numbers.
export const toNumber = (value: string | number | null | undefined) =>
  value === null || value === undefined ? null : Number(value);

// Keeps only the last characters of sensitive values: document numbers, payment details.
export const maskTail = (value: string, visible = 4) =>
  value.length <= visible ? '*'.repeat(value.length) : '*'.repeat(value.length - visible) + value.slice(-visible);

// A relation that was not loaded stays undefined (and disappears from JSON), a loaded empty one becomes null.
export const mapOne = <T, R>(value: T | null | undefined, map: (item: T) => R): R | null | undefined => {
  if (value === undefined) return undefined;
  return value === null ? null : map(value);
};

export const mapMany = <T, R>(values: T[] | undefined, map: (item: T) => R): R[] | undefined => values?.map(map);
