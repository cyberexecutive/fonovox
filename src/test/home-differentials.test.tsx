import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { afterEach, describe, expect, it } from "vitest";

import { DIFFERENTIALS, HomeDifferentials } from "@/components/fonovox/differentials";

async function renderDifferentials() {
  const rootRoute = createRootRoute();
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <HomeDifferentials />,
  });
  const bookingRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/agendamento",
    component: () => <h1>Página de agendamento</h1>,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, bookingRoute]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });

  await router.load();
  const utils = render(<RouterProvider router={router} />);
  return { ...utils, router };
}

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
});

describe("HomeDifferentials interactive cards and Liquid Glass modals", () => {
  it("renders all four clickable differential cards with exact titles and short texts", async () => {
    await renderDifferentials();

    for (const item of DIFFERENTIALS) {
      const button = screen.getByRole("button", { name: new RegExp(item.title, "i") });
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute("aria-haspopup", "dialog");
      expect(button).toHaveAttribute("aria-expanded", "false");
      expect(within(button).getByText(item.shortText)).toBeInTheDocument();
    }
  });

  it("opens each individual modal with complete content and booking CTA", async () => {
    await renderDifferentials();

    for (const item of DIFFERENTIALS) {
      const cardButton = screen.getByRole("button", { name: new RegExp(item.title, "i") });
      fireEvent.click(cardButton);

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(cardButton).toHaveAttribute("aria-expanded", "true");
      expect(document.body.style.overflow).toBe("hidden");

      expect(
        within(dialog).getByRole("heading", { level: 2, name: item.modalTitle }),
      ).toBeInTheDocument();
      for (const paragraph of item.paragraphs) {
        expect(within(dialog).getByText(paragraph)).toBeInTheDocument();
      }
      expect(
        within(dialog).getByRole("heading", { level: 3, name: item.listSubtitle }),
      ).toBeInTheDocument();
      for (const point of item.listItems) {
        expect(within(dialog).getByText(point)).toBeInTheDocument();
      }
      expect(within(dialog).getByText(item.closingQuote)).toBeInTheDocument();

      const ctaLink = within(dialog).getByRole("link", { name: /agendar atendimento/i });
      expect(ctaLink).toHaveAttribute("href", "/agendamento");

      fireEvent.click(within(dialog).getByRole("button", { name: /fechar janela/i }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe("");
    }
  });

  it("closes modal when pressing Escape or clicking outside on the backdrop", async () => {
    await renderDifferentials();

    const firstCard = screen.getByRole("button", { name: /acolhimento que faz a diferença/i });

    // Close via Escape
    fireEvent.click(firstCard);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");

    // Close via backdrop click
    fireEvent.click(firstCard);
    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.parentElement as HTMLElement;
    fireEvent.click(backdrop);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("navigates to the existing /agendamento flow when clicking Agendar atendimento", async () => {
    const { router } = await renderDifferentials();

    fireEvent.click(screen.getByRole("button", { name: /conhecimento que acolhe/i }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("link", { name: /agendar atendimento/i }));

    expect(
      await screen.findByRole("heading", { name: "Página de agendamento" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/agendamento");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("traps Tab focus inside the open modal and keeps accessible dialog attributes", async () => {
    await renderDifferentials();

    const trigger = screen.getByRole("button", { name: /cuidado pensado para você/i });
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.getAttribute("aria-labelledby")).toBeTruthy();
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();

    const closeBtn = within(dialog).getByRole("button", { name: /fechar janela/i });
    const ctaLink = within(dialog).getByRole("link", { name: /agendar atendimento/i });

    // Simulate Tab cycling from last focusable element back to first
    ctaLink.focus();
    expect(document.activeElement).toBe(ctaLink);
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(closeBtn);

    // Simulate Shift+Tab cycling from first focusable element back to last
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(ctaLink);
  });
});
