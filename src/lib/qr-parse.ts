export function extractCertIdFromInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";

  // Try parsing as JSON payload e.g. {"certId":"CERT-2026-AIT-0001"}
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { certId?: string; id?: string };
      const candidate = parsed.certId || parsed.id;
      if (candidate) return candidate.trim().toUpperCase();
    } catch {
      // Ignore invalid JSON
    }
  }

  // Try parsing as URL e.g. http://localhost:3000/verify?id=CERT-2026-AIT-0001
  if (trimmed.includes("://") || trimmed.includes("?id=")) {
    try {
      const url = new URL(
        trimmed.startsWith("http") ? trimmed : `http://localhost${trimmed.startsWith("/") ? "" : "/"}${trimmed}`
      );
      const paramId = url.searchParams.get("id") || url.searchParams.get("certId");
      if (paramId) return paramId.trim().toUpperCase();
    } catch {
      // Fall through to regex
    }
  }

  // Fallback: match CERT-... pattern anywhere in text
  const match = trimmed.match(/CERT-\d{4}-[A-Z0-9]+-[A-Z0-9]+/i);
  if (match) return match[0].toUpperCase();

  return trimmed.toUpperCase();
}
