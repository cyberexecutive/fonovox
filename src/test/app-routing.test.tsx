import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { adminNavItem, headerNavItems, navItems } from "@/components/fonovox/layout";

describe("App routing and navigation", () => {
  const routes = [
    "/",
    "/a-fonovox",
    "/especialidades",
    "/agendamento",
    "/blog",
    "/contato",
    "/painel",
    "/painel/atendimentos",
    "/painel/agenda",
    "/painel/clientes",
    "/painel/servicos",
    "/painel/financeiro",
    "/painel/blog",
    "/painel/relatorios",
    "/painel/configuracoes",
  ];

  for (const path of routes) {
    it(`matches ${path} instead of falling back to not found`, () => {
      const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    });
  }

  it("exposes all required destinations in the Explorar navigation without standalone /sobre-ines", () => {
    const allTargets = [...navItems.map((i) => i.to), adminNavItem.to];
    expect(allTargets).toEqual([
      "/",
      "/a-fonovox",
      "/especialidades",
      "/agendamento",
      "/blog",
      "/contato",
      "/painel",
    ]);
    expect(allTargets).not.toContain("/sobre-ines");
    expect(headerNavItems.map((i) => i.to)).toEqual([
      "/",
      "/a-fonovox",
      "/especialidades",
      "/blog",
    ]);
  });
});
