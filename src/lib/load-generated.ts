const requests = new Map<string, Promise<unknown>>();

/** Fetches a compressed static snapshot; failed requests can be retried without reloading the page. */
export function loadGeneratedJson<T>(path: string): Promise<T> {
  let request = requests.get(path);
  if (!request) {
    request = fetch(path).then(async (response) => {
      if (!response.ok || !response.body) throw new Error(`Não foi possível carregar os dados (${response.status}).`);
      return new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).json();
    }).catch((error) => {
      requests.delete(path);
      throw error;
    });
    requests.set(path, request);
  }
  return request as Promise<T>;
}
