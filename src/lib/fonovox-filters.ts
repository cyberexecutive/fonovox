import type { DemoData } from "./demo";

const SEED_SERVICE_IDS = new Set([
  "00000000-0000-0000-0000-000000000001",
  "00000000-0000-0000-0000-000000000002",
  "00000000-0000-0000-0000-000000000003",
  "00000000-0000-0000-0000-000000000004",
]);

const SEED_CLIENT_IDS = new Set([
  "10000000-0000-0000-0000-000000000001",
  "10000000-0000-0000-0000-000000000002",
  "10000000-0000-0000-0000-000000000003",
]);

const PLACEHOLDER_TEXT_RE =
  /^(horários a confirmar|biografia profissional a preencher\.?|público.*a confirmar.*|informações a preencher.*)$/i;

const DEMO_CONTENT_RE =
  /(serviço demonstrativo|artigo demonstrativo|conteúdo demonstrativo|cliente fictíci|atendimentos demonstrativos|sessões demonstrativas|aluguel fictício|materiais fictícios)/i;

export function isConfirmedText(value: string | null | undefined): boolean {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_TEXT_RE.test(trimmed)) return false;
  if (DEMO_CONTENT_RE.test(trimmed)) return false;
  return true;
}

export function isPlaceholderService(
  service: Pick<DemoData["services"][number], "id" | "description">,
): boolean {
  return SEED_SERVICE_IDS.has(service.id) && DEMO_CONTENT_RE.test(service.description);
}

export function isPlaceholderClient(
  client: Pick<DemoData["clients"][number], "id" | "name" | "email">,
): boolean {
  return (
    SEED_CLIENT_IDS.has(client.id) ||
    /cliente fictíci/i.test(client.name) ||
    /@example\.com$/i.test(client.email)
  );
}

export function isPlaceholderFinance(
  finance: Pick<DemoData["finances"][number], "description">,
): boolean {
  return DEMO_CONTENT_RE.test(finance.description);
}

export function isPlaceholderPost(
  post: Pick<DemoData["posts"][number], "summary" | "content">,
): boolean {
  return DEMO_CONTENT_RE.test(post.content) || DEMO_CONTENT_RE.test(post.summary);
}

export function sanitizeServiceDescription(description: string): string {
  return description.replace(/\s*Serviço demonstrativo[^.]*\.?/gi, "").trim();
}

export function filterConfirmedData(data: DemoData): DemoData {
  const placeholderClientIds = new Set(data.clients.filter(isPlaceholderClient).map((c) => c.id));
  const placeholderServiceIds = new Set(
    data.services.filter(isPlaceholderService).map((s) => s.id),
  );

  const services = data.services
    .filter((s) => !placeholderServiceIds.has(s.id))
    .map((s) => ({
      ...s,
      description: sanitizeServiceDescription(s.description),
      audience: isConfirmedText(s.audience) ? s.audience.trim() : "",
    }));

  const clients = data.clients.filter((c) => !placeholderClientIds.has(c.id));

  const appointments = data.appointments.filter((a) => {
    if (a.client_id && placeholderClientIds.has(a.client_id)) return false;
    if (a.service_id && placeholderServiceIds.has(a.service_id) && !a.client_id) return false;
    return true;
  });

  const finances = data.finances.filter((f) => !isPlaceholderFinance(f));
  const posts = data.posts.filter((p) => !isPlaceholderPost(p));

  const settings = {
    ...data.settings,
    hours: isConfirmedText(data.settings.hours) ? data.settings.hours.trim() : "",
    bio: isConfirmedText(data.settings.bio) ? data.settings.bio.trim() : "",
    whatsapp: data.settings.whatsapp.trim(),
    phone: isConfirmedText(data.settings.phone) ? data.settings.phone.trim() : "",
    address: isConfirmedText(data.settings.address) ? data.settings.address.trim() : "",
    instagram: isConfirmedText(data.settings.instagram) ? data.settings.instagram.trim() : "",
  };

  return {
    services,
    clients,
    appointments,
    finances,
    posts,
    settings,
  };
}
