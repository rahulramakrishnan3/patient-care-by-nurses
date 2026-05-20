export function getCurrentRoute() {
  const rawHash = window.location.hash.replace("#", "");
  const [path] = rawHash.split("?");
  return path || "";
}

export function navigateTo(route) {
  window.location.hash = route;
}
