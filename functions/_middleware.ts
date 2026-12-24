// Content negotiation: markdown twin for clients that ask for text/markdown.
// Pages ignores netlify.toml, so the equivalent of the old Netlify edge function
// lives here, in a Pages Function middleware.

type Fetcher = { fetch: (input: URL | Request | string) => Promise<Response> };

type PagesContext<Env = { ASSETS: Fetcher }> = {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
};

type LogLevel = "warn" | "error";

const MARKDOWN: Record<string, string> = {
  "/": "/index.md",
  "/index.html": "/index.md",
  "/en": "/index-en.md",
  "/en/": "/index-en.md",
};

function sanitizeText(value: string): string {
  return value
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1[REDACTED]")
    .replace(
      /(^|[?&\s])((?:token|secret|key|password|senha|email|e-mail|phone|telefone|cpf|cnpj)=)[^&\s"'<>]+/gi,
      "$1$2[REDACTED]",
    )
    .slice(0, 1000);
}

function logEvent(level: LogLevel, event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service: "treinamento-pages",
    environment: "pages",
    event,
    ...fields,
  });
  if (level === "error") console.error(line);
  else console.warn(line);
}

function errorDetails(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    return {
      error: err.name || "Error",
      ...(err.message ? { errorMessage: sanitizeText(err.message) } : {}),
    };
  }
  return { error: typeof err === "string" ? sanitizeText(err) : "UnknownError" };
}

export const onRequest = async (context: PagesContext): Promise<Response> => {
  const url = new URL(context.request.url);

  try {
    const accept = (context.request.headers.get("accept") ?? "").toLowerCase();
    const target = MARKDOWN[url.pathname];

    if (accept.includes("text/markdown") && target) {
      const asset = await context.env.ASSETS.fetch(new URL(target, context.request.url));
      if (asset.ok) {
        const text = await asset.text();
        return new Response(text, {
          status: 200,
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "x-markdown-tokens": String(Math.ceil(text.length / 4)),
            "Vary": "Accept",
            "Cache-Control": "public, max-age=3600, must-revalidate",
          },
        });
      }
      logEvent("warn", "markdown_asset_unavailable", {
        path: url.pathname,
        status: asset.status,
      });
    }

    const response = await context.next();
    const headers = new Headers(response.headers);
    headers.set("Vary", "Accept");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  } catch (err: unknown) {
    logEvent("error", "middleware_error", {
      method: context.request.method,
      path: url.pathname,
      ...errorDetails(err),
    });
    return new Response("Erro interno ao carregar a página.", {
      status: 500,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
};
