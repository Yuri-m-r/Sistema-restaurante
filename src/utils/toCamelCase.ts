// Transform a key-value object with snake_case keys into a key-value object with camelCase keys
export function toCamelCase<T>(data: Record<string, unknown>): T {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter: string) =>
      letter.toUpperCase(),
    );

    result[camelKey] = value;
  }

  return result as T;
}
