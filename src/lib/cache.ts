const cache = new Map<string, any>();

export function getCached(url: string) {
  return cache.get(url);
}

export function setCached(url: string, data: any) {
  cache.set(url, data);
}
