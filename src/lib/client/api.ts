export const api = async (path: string, method = "GET", data?: unknown) => {
  const multipart = data instanceof FormData;
  const res = await fetch("/api/" + path, {
    method,
    headers: data && !multipart ? { "Content-Type": "application/json" } : undefined,
    body: multipart ? data : data ? JSON.stringify(data) : undefined,
    credentials: "same-origin",
  });
  const json = await res.json();
  if (!res.ok) throw Error(json.error || "Permintaan gagal");
  return json;
};
