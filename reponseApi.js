export function obtenirPayload(response) {
  if (response && response.data !== undefined) {
    return response.data;
  }

  return response;
}

export function obtenirListe(payload, cles = []) {
  if (Array.isArray(payload)) return payload;

  for (const cle of cles) {
    if (Array.isArray(payload?.[cle])) {
      return payload[cle];
    }
  }

  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;
  if (Array.isArray(payload?.livraisons)) return payload.livraisons;

  return [];
}