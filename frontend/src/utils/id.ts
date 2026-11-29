// Short unique ids for records, fields and custom categories. No imports, so any module can use it.
export function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}
