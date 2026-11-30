/** The value of one query parameter in a hash route, or an empty string. */
export function routeQuery(route: string, name: string): string {
  return new URLSearchParams(route.split("?")[1] ?? "").get(name) ?? "";
}
