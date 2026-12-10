import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <span className="eyebrow">
          <span className="eyebrow-dot" /> ERRO 404
        </span>
        <h1 style={{ marginTop: 18 }}>Página não encontrada</h1>
        <p style={{ marginTop: 10, color: "var(--muted-foreground)" }}>
          O endereço solicitado não existe ou foi movido.
        </p>
        <div className="form-actions" style={{ justifyContent: "center" }}>
          <Link to="/" className="button">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <span className="eyebrow">
          <span className="eyebrow-dot" /> ATENÇÃO
        </span>
        <h1 style={{ marginTop: 18, fontSize: 24 }}>Não foi possível carregar esta página</h1>
        <p style={{ marginTop: 10, color: "var(--muted-foreground)" }}>
          Ocorreu uma instabilidade temporária. Tente atualizar ou retorne à página inicial.
        </p>
        <div className="form-actions" style={{ justifyContent: "center" }}>
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="button"
          >
            Tentar novamente
          </button>
          <a href="/" className="button outline">
            Voltar ao início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Fonovox — Fonoaudiologia Integrada" },
      {
        name: "description",
        content: "Fonovox — Fonoaudiologia Integrada. Escuta que acolhe e cuidado que transforma.",
      },
      { name: "author", content: "Fonovox" },
      { property: "og:title", content: "Fonovox — Fonoaudiologia Integrada" },
      { property: "og:description", content: "Escuta que acolhe. Cuidado que transforma." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png?v=2", type: "image/png" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
