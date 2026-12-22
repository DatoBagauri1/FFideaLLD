export const uid = () => Math.random().toString(36).slice(2, 10);

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
