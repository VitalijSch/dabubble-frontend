export function toMultipart(body: object = {}): FormData {
  const form = new FormData();
  for (const [name, sent] of Object.entries(body)) {
    if (sent !== undefined) form.append(name, sent instanceof Blob ? sent : String(sent));
  }
  return form;
}
