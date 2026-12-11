import { useState } from "react";
import { Link, useHydrated, useNavigate, useSearch } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Bold,
  Check,
  Eye,
  Heading2,
  ImagePlus,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { demoQuery } from "@/lib/demo-query";
import { deleteDemo, saveDemo, uploadDemoImage } from "@/lib/demo.functions";
import { dateLabel, localDate, money, statuses, totals, type DemoData } from "@/lib/demo";
import { RichText } from "./content";

type Entity = "clients" | "services" | "appointments" | "finances" | "posts" | "settings";
type Values = Record<string, string | number | boolean | null>;
type Field = {
  key: string;
  label: string;
  type?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
};

const labels = {
  clients: "Clientes",
  services: "Serviços",
  appointments: "Agenda",
  finances: "Financeiro",
  posts: "Blog",
  settings: "Configurações",
};

const singular = {
  clients: "cliente",
  services: "serviço",
  appointments: "agendamento",
  finances: "lançamento",
  posts: "artigo",
  settings: "configuração",
};

const descriptions = {
  clients: "Gerencie o cadastro de clientes e consulte o histórico de atendimentos.",
  services: "Cadastre e controle as especialidades e serviços exibidos no site.",
  appointments: "Organize horários, confirmações e bloqueios da agenda.",
  finances: "Registre receitas, despesas e acompanhe o resultado financeiro.",
  posts: "Escreva, revise e publique artigos no blog da Fonovox.",
  settings: "Configure os canais oficiais, horários de atendimento e apresentação profissional.",
};

function defaultValues(entity: Entity, data: DemoData): Values {
  switch (entity) {
    case "clients":
      return { name: "", phone: "", email: "", birth_date: null };
    case "services":
      return {
        name: "",
        description: "",
        duration: 50,
        price: 0,
        active: true,
        audience: "",
        available_days: "1,2,3,4,5",
      };
    case "appointments":
      return {
        client_id: data.clients[0]?.id ?? null,
        service_id: data.services[0]?.id ?? null,
        date: localDate(),
        time: "09:00",
        duration: data.services[0]?.duration ?? 50,
        status: "Pendente",
      };
    case "finances":
      return {
        description: "",
        category: "Atendimentos",
        type: "Receita",
        amount: "",
        date: localDate(),
        status: "Pago",
        method: "Pix",
      };
    case "posts":
      return {
        title: "",
        slug: "",
        summary: "",
        content: "",
        category: "Comunicação",
        cover_url: "",
        status: "Rascunho",
      };
    case "settings":
      return { ...data.settings };
  }
}

function fields(entity: Entity, data: DemoData): Field[] {
  const statusesOptions = statuses.map((s) => ({ value: s, label: s }));
  switch (entity) {
    case "clients":
      return [
        { key: "name", label: "Nome completo", required: true, full: true },
        { key: "phone", label: "Telefone", required: true },
        { key: "email", label: "E-mail", type: "email" },
        { key: "birth_date", label: "Data de nascimento (opcional)", type: "date" },
      ];
    case "services":
      return [
        { key: "name", label: "Nome da especialidade ou serviço", required: true, full: true },
        { key: "description", label: "Descrição", type: "textarea", full: true },
        { key: "duration", label: "Duração (minutos)", type: "number", required: true },
        { key: "price", label: "Valor (R$)", type: "number", required: true },
        { key: "audience", label: "Público atendido", full: true },
        {
          key: "available_days",
          label: "Dias disponíveis (1=seg, 7=dom)",
          required: true,
          full: true,
        },
        { key: "active", label: "Exibir no site", type: "checkbox" },
      ];
    case "appointments":
      return [
        {
          key: "client_id",
          label: "Cliente",
          options: [
            { value: "", label: "Sem cliente (bloqueio)" },
            ...data.clients.map((c) => ({ value: c.id, label: c.name })),
          ],
        },
        {
          key: "service_id",
          label: "Serviço",
          options: [
            { value: "", label: "Sem serviço (bloqueio)" },
            ...data.services.filter((s) => s.active).map((s) => ({ value: s.id, label: s.name })),
          ],
        },
        { key: "date", label: "Data", type: "date", required: true },
        { key: "time", label: "Horário", type: "time", required: true },
        { key: "duration", label: "Duração (minutos)", type: "number", required: true },
        {
          key: "status",
          label: "Status",
          options: [...statusesOptions, { value: "Bloqueado", label: "Bloqueado" }],
        },
      ];
    case "finances":
      return [
        { key: "description", label: "Descrição do lançamento", required: true, full: true },
        {
          key: "type",
          label: "Tipo",
          options: ["Receita", "Despesa"].map((s) => ({ value: s, label: s })),
        },
        { key: "amount", label: "Valor (R$)", type: "number", required: true },
        { key: "category", label: "Categoria", required: true },
        { key: "date", label: "Data", type: "date", required: true },
        {
          key: "status",
          label: "Situação",
          options: ["Pago", "Pendente"].map((s) => ({ value: s, label: s })),
        },
        {
          key: "method",
          label: "Forma de pagamento",
          options: ["Pix", "Dinheiro", "Cartão", "Transferência", "Outro"].map((s) => ({
            value: s,
            label: s,
          })),
        },
      ];
    case "posts":
      return [
        { key: "title", label: "Título do artigo", required: true, full: true },
        { key: "slug", label: "Endereço do artigo (slug)", required: true },
        { key: "category", label: "Categoria", required: true },
        { key: "summary", label: "Resumo", type: "textarea", full: true },
        { key: "content", label: "Conteúdo do artigo", type: "editor", full: true },
        { key: "cover_url", label: "Imagem de capa (URL ou imagem enviada)", full: true },
        {
          key: "status",
          label: "Publicação",
          options: ["Rascunho", "Publicado"].map((s) => ({ value: s, label: s })),
        },
      ];
    case "settings":
      return [
        { key: "name", label: "Nome da clínica", required: true },
        { key: "whatsapp", label: "WhatsApp (apenas números, com código do país)" },
        { key: "phone", label: "Telefone" },
        { key: "instagram", label: "Instagram (nome do perfil)" },
        { key: "address", label: "Endereço oficial", full: true },
        { key: "hours", label: "Horários exibidos no site", full: true },
        { key: "start_hour", label: "Início da agenda (hora)", type: "number", required: true },
        { key: "end_hour", label: "Fim da agenda (hora)", type: "number", required: true },
        {
          key: "available_days",
          label: "Dias de atendimento (1=seg, 7=dom)",
          required: true,
          full: true,
        },
        {
          key: "bio",
          label: "Apresentação e credenciais confirmadas de Inês Cristina",
          type: "textarea",
          full: true,
        },
      ];
  }
}

export function EntityManager({ entity }: { entity: Entity }) {
  const hydrated = useHydrated();
  const { data } = useSuspenseQuery(demoQuery());
  const search = useSearch({ from: "/painel" });
  const navigate = useNavigate({ from: "/painel" });
  const [editing, setEditing] = useState<Values | null>(
    entity === "settings" ? { ...data.settings } : null,
  );
  const [id, setId] = useState<string | undefined>();
  const [remove, setRemove] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  const [history, setHistory] = useState<string | null>(null);
  const qc = useQueryClient();
  const saveFn = useServerFn(saveDemo);
  const deleteFn = useServerFn(deleteDemo);
  const uploadFn = useServerFn(uploadDemoImage);

  const save = useMutation({
    mutationFn: saveFn,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["fonovox-demo"] });
      if (entity !== "settings") setEditing(null);
      setNotice("Alterações salvas com sucesso.");
    },
  });

  const del = useMutation({
    mutationFn: deleteFn,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["fonovox-demo"] });
      setRemove(null);
      setNotice("Registro excluído com sucesso.");
    },
  });

  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (
        file.size > 5 * 1024 * 1024 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      )
        throw new Error("Use PNG, JPG ou WebP de até 5 MB.");
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      const base64 = btoa(binary);
      const { path } = await uploadFn({
        data: {
          mimeType: file.type as "image/png" | "image/jpeg" | "image/webp",
          base64,
        },
      });
      return path;
    },
    onSuccess: (path) => setEditing((v) => (v ? { ...v, cover_url: path } : v)),
  });

  const set = (key: string, value: string | number | boolean | null) =>
    setEditing((v) => {
      if (!v) return v;
      const next = { ...v, [key]: value };
      if (key === "service_id") {
        const s = data.services.find((s) => s.id === value);
        if (s) next["duration"] = s.duration;
      }
      if (key === "title" && !id)
        next["slug"] = String(value)
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      return next;
    });

  const all: Values[] = entity === "settings" ? [] : data[entity].map((r) => ({ ...r }));
  const rows = all.filter((r) => {
    const q = (search.q ?? "").toLowerCase();
    const matches =
      Object.values(r).join(" ").toLowerCase().includes(q) ||
      (entity === "appointments" &&
        data.clients
          .find((c) => c.id === r["client_id"])
          ?.name.toLowerCase()
          .includes(q));
    const date = String(r["date"] ?? "");
    if (!matches) return false;
    if (
      entity === "finances" &&
      ((search.start && date < search.start) || (search.end && date > search.end))
    )
      return false;
    if (entity === "appointments" && search.date) {
      const selected = new Date(search.date + "T12:00:00");
      if (search.view === "mensal") return date.startsWith(search.date.slice(0, 7));
      if (search.view === "semanal") {
        const end = new Date(selected);
        end.setDate(end.getDate() + 6);
        return (
          date >= search.date &&
          date <=
            `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(end.getDate()).padStart(2, "0")}`
        );
      }
      return date === search.date;
    }
    return true;
  });

  const finance =
    entity === "finances"
      ? totals(
          data.finances.filter(
            (r) =>
              (!search.start || r.date >= search.start) && (!search.end || r.date <= search.end),
          ),
        )
      : null;

  const open = (row?: Values) => {
    save.reset();
    upload.reset();
    setPreview(false);
    setNotice("");
    setId(row ? String(row["id"]) : undefined);
    setEditing(
      row
        ? {
            ...row,
            ...(entity === "posts"
              ? { cover_url: row["cover_path"] ?? row["cover_url"] ?? "" }
              : {}),
          }
        : defaultValues(entity, data),
    );
  };

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> GESTÃO FONOVOX
          </span>
          <h1>{labels[entity]}</h1>
          <p>{descriptions[entity]}</p>
        </div>
        {entity !== "settings" && hydrated && (
          <button type="button" className="button small" onClick={() => open()}>
            <Plus size={16} /> Novo {singular[entity]}
          </button>
        )}
      </div>

      {notice && (
        <div role="status" className="save-notice">
          <Check size={16} />
          {notice}
        </div>
      )}

      {finance && (
        <div className="metric-grid">
          {[
            ["Receitas", finance.revenue],
            ["Despesas", finance.expense],
            ["Resultado", finance.result],
          ].map(([label, n]) => (
            <div className="metric-card" key={String(label)}>
              <span>{String(label)}</span>
              <strong>{money(Number(n))}</strong>
            </div>
          ))}
        </div>
      )}

      {entity !== "settings" && (
        <>
          <div className="filter-row">
            <label className="search-field">
              <Search size={17} />
              <input
                aria-label={`Buscar ${labels[entity].toLowerCase()}`}
                placeholder={`Buscar ${labels[entity].toLowerCase()}…`}
                value={search.q ?? ""}
                onChange={(e) => navigate({ search: (prev) => ({ ...prev, q: e.target.value }) })}
              />
            </label>
            {entity === "appointments" && (
              <>
                <label className="field">
                  Data
                  <input
                    type="date"
                    value={search.date ?? ""}
                    onChange={(e) =>
                      navigate({ search: (prev) => ({ ...prev, date: e.target.value }) })
                    }
                  />
                </label>
                <label className="field">
                  Visualização
                  <select
                    value={search.view ?? "diaria"}
                    onChange={(e) =>
                      navigate({ search: (prev) => ({ ...prev, view: e.target.value }) })
                    }
                  >
                    <option value="diaria">Diária</option>
                    <option value="semanal">Semanal</option>
                    <option value="mensal">Mensal</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="button outline small"
                  onClick={() => navigate({ search: (prev) => ({ ...prev, date: "", q: "" }) })}
                >
                  Todas as datas
                </button>
              </>
            )}
            {entity === "finances" && (
              <>
                <label className="field">
                  De
                  <input
                    type="date"
                    value={search.start ?? ""}
                    onChange={(e) =>
                      navigate({ search: (prev) => ({ ...prev, start: e.target.value }) })
                    }
                  />
                </label>
                <label className="field">
                  Até
                  <input
                    type="date"
                    value={search.end ?? ""}
                    onChange={(e) =>
                      navigate({ search: (prev) => ({ ...prev, end: e.target.value }) })
                    }
                  />
                </label>
              </>
            )}
          </div>

          <section className="admin-card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>
                      {entity === "clients"
                        ? "Cliente"
                        : entity === "services"
                          ? "Serviço"
                          : entity === "posts"
                            ? "Artigo"
                            : entity === "appointments"
                              ? "Cliente / horário"
                              : "Descrição"}
                    </th>
                    <th>
                      {entity === "clients"
                        ? "Contato"
                        : entity === "services"
                          ? "Duração e valor"
                          : entity === "posts"
                            ? "Categoria"
                            : entity === "appointments"
                              ? "Serviço"
                              : "Valor"}
                    </th>
                    <th>
                      {entity === "clients"
                        ? "Cadastro"
                        : entity === "services"
                          ? "Exibição"
                          : entity === "posts"
                            ? "Publicação"
                            : entity === "appointments"
                              ? "Status"
                              : "Situação"}
                    </th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const rowId = String(row["id"]);
                    return (
                      <tr key={rowId}>
                        <td>
                          {entity === "appointments" ? (
                            <>
                              <strong>
                                {data.clients.find((c) => c.id === row["client_id"])?.name ??
                                  "Horário bloqueado"}
                              </strong>
                              <small>
                                {dateLabel(String(row["date"]))} · {String(row["time"]).slice(0, 5)}
                              </small>
                            </>
                          ) : (
                            <>
                              <strong>
                                {String(row["name"] ?? row["title"] ?? row["description"])}
                              </strong>
                              {entity === "finances" && (
                                <small>
                                  {dateLabel(String(row["date"]))} · {String(row["category"])} ·{" "}
                                  {String(row["method"])}
                                </small>
                              )}
                            </>
                          )}
                        </td>
                        <td>
                          {entity === "clients" ? (
                            <>
                              {String(row["phone"])}
                              <small>{String(row["email"])}</small>
                            </>
                          ) : entity === "services" ? (
                            `${row["duration"]} min · ${money(Number(row["price"]))}`
                          ) : entity === "posts" ? (
                            String(row["category"])
                          ) : entity === "appointments" ? (
                            (data.services.find((s) => s.id === row["service_id"])?.name ??
                            "Bloqueio")
                          ) : (
                            <>
                              <span
                                className={
                                  row["type"] === "Receita" ? "revenue-text" : "expense-text"
                                }
                              >
                                {row["type"] === "Receita" ? "+" : "−"}{" "}
                                {money(Number(row["amount"]))}
                              </span>
                              <small>{String(row["type"])}</small>
                            </>
                          )}
                        </td>
                        <td>
                          {entity === "clients" ? (
                            dateLabel(String(row["created_at"]).slice(0, 10))
                          ) : (
                            <span
                              className={`status-badge ${row["status"] === "Confirmado" || row["status"] === "Concluído" || row["status"] === "Publicado" || row["active"] ? "positive" : ""}`}
                            >
                              {entity === "services"
                                ? row["active"]
                                  ? "Visível"
                                  : "Oculto"
                                : String(row["status"])}
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="row-actions">
                            {entity === "clients" && (
                              <button
                                type="button"
                                aria-label={`Histórico de ${row["name"]}`}
                                onClick={() => setHistory(rowId)}
                              >
                                <Eye size={15} />
                              </button>
                            )}
                            {entity === "posts" && row["status"] === "Publicado" && (
                              <Link
                                to="/blog/$slug"
                                params={{ slug: String(row["slug"]) }}
                                aria-label={`Ver ${row["title"]}`}
                              >
                                <Eye size={15} />
                              </Link>
                            )}
                            <button
                              type="button"
                              aria-label={`Editar ${row["name"] ?? row["title"] ?? row["description"] ?? "agendamento"}`}
                              onClick={() => open(row)}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Excluir ${row["name"] ?? row["title"] ?? row["description"] ?? "agendamento"}`}
                              onClick={() => {
                                del.reset();
                                setRemove(rowId);
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {rows.length === 0 && (
                <p className="empty-state">
                  Nenhum registro cadastrado ainda. Clique em &ldquo;Novo {singular[entity]}&rdquo;
                  para começar.
                </p>
              )}
            </div>
          </section>
          <p className="record-count">
            {rows.length} {rows.length === 1 ? "registro exibido" : "registros exibidos"}.
          </p>
        </>
      )}

      {editing && (
        <div className={entity === "settings" ? "settings-form" : "modal-backdrop"}>
          <section
            className={entity === "settings" ? "admin-card" : "edit-dialog"}
            role={entity === "settings" ? undefined : "dialog"}
            aria-modal={entity === "settings" ? undefined : true}
            aria-label={
              entity === "settings"
                ? "Configurações"
                : `${id ? "Editar" : "Novo"} ${singular[entity]}`
            }
          >
            <div className="card-heading">
              <h2>
                {entity === "settings"
                  ? "Informações da Fonovox"
                  : `${id ? "Editar" : "Novo"} ${singular[entity]}`}
              </h2>
              {entity !== "settings" && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Fechar formulário"
                  onClick={() => setEditing(null)}
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                save.mutate({ data: { entity, ...(id ? { id } : {}), values: editing } });
              }}
            >
              <div className="form-grid">
                {fields(entity, data).map((f) => (
                  <label key={f.key} className={`field ${f.full ? "full" : ""}`}>
                    {f.label}
                    {f.options ? (
                      <select
                        value={String(editing[f.key] ?? "")}
                        onChange={(e) => set(f.key, e.target.value || null)}
                      >
                        {f.options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : f.type === "checkbox" ? (
                      <input
                        type="checkbox"
                        checked={!!editing[f.key]}
                        onChange={(e) => set(f.key, e.target.checked)}
                      />
                    ) : f.type === "textarea" || f.type === "editor" ? (
                      <>
                        {f.type === "editor" && (
                          <div className="editor-toolbar">
                            <button
                              type="button"
                              aria-label="Inserir negrito"
                              onClick={() =>
                                set(
                                  "content",
                                  String(editing["content"]) + "\n**Texto em negrito**",
                                )
                              }
                            >
                              <Bold size={16} />
                            </button>
                            <button
                              type="button"
                              aria-label="Inserir subtítulo"
                              onClick={() =>
                                set("content", String(editing["content"]) + "\n## Subtítulo")
                              }
                            >
                              <Heading2 size={16} />
                            </button>
                            <button
                              type="button"
                              aria-label="Inserir lista"
                              onClick={() =>
                                set("content", String(editing["content"]) + "\n- Item da lista")
                              }
                            >
                              <List size={16} />
                            </button>
                          </div>
                        )}
                        <textarea
                          value={String(editing[f.key] ?? "")}
                          onChange={(e) => set(f.key, e.target.value)}
                          rows={f.type === "editor" ? 10 : 3}
                        />
                      </>
                    ) : (
                      <input
                        type={f.type ?? "text"}
                        required={f.required}
                        min={f.type === "number" ? 0 : undefined}
                        step={f.key === "price" || f.key === "amount" ? "0.01" : undefined}
                        value={String(editing[f.key] ?? "")}
                        onChange={(e) =>
                          set(f.key, e.target.value || (f.key === "birth_date" ? null : ""))
                        }
                      />
                    )}
                  </label>
                ))}
              </div>

              {entity === "posts" && (
                <>
                  <div className="upload-row">
                    <label className="upload-control">
                      <ImagePlus size={17} /> Enviar imagem de capa
                      <input
                        aria-label="Enviar imagem de capa"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) upload.mutate(file);
                        }}
                      />
                    </label>
                    <span>
                      {upload.isPending
                        ? "Enviando…"
                        : upload.isSuccess
                          ? "Imagem enviada. PNG, JPG ou WebP · até 5 MB."
                          : "PNG, JPG ou WebP · até 5 MB."}
                    </span>
                  </div>
                  {upload.error && (
                    <p role="alert" className="error-message">
                      {upload.error.message}
                    </p>
                  )}
                  <button type="button" className="text-link" onClick={() => setPreview(!preview)}>
                    <Eye size={16} /> {preview ? "Fechar prévia" : "Visualizar artigo"}
                  </button>
                  {preview && (
                    <div className="info-card" style={{ marginTop: 16 }}>
                      <h2>{String(editing["title"])}</h2>
                      <p>{String(editing["summary"])}</p>
                      <RichText text={String(editing["content"])} />
                    </div>
                  )}
                </>
              )}

              {save.error && (
                <p role="alert" className="error-message">
                  {save.error.message.startsWith("[")
                    ? "Confira os campos obrigatórios e os formatos informados."
                    : save.error.message}
                </p>
              )}

              <div className="form-actions">
                <button className="button" disabled={save.isPending || upload.isPending}>
                  {save.isPending
                    ? "Salvando…"
                    : entity === "posts" && editing["status"] === "Publicado"
                      ? "Publicar artigo"
                      : "Salvar alterações"}
                </button>
                {entity !== "settings" && (
                  <button type="button" className="button outline" onClick={() => setEditing(null)}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      )}

      {remove && entity !== "settings" && (
        <div className="modal-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar exclusão"
          >
            <h2>Excluir este registro?</h2>
            <p>Esta ação remove permanentemente o registro selecionado.</p>
            {del.error && (
              <p className="error-message" role="alert">
                {del.error.message}
              </p>
            )}
            <div className="form-actions">
              <button
                type="button"
                className="button"
                disabled={del.isPending}
                onClick={() => del.mutate({ data: { entity, id: remove } })}
              >
                {del.isPending ? "Excluindo…" : "Confirmar exclusão"}
              </button>
              <button type="button" className="button outline" onClick={() => setRemove(null)}>
                Cancelar
              </button>
            </div>
          </section>
        </div>
      )}

      {history && (
        <div className="modal-backdrop">
          <section
            className="edit-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Histórico do cliente"
          >
            <div className="card-heading">
              <h2>Histórico de agendamentos</h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Fechar histórico"
                onClick={() => setHistory(null)}
              >
                <X size={18} />
              </button>
            </div>
            <h3 style={{ marginBottom: 14 }}>{data.clients.find((c) => c.id === history)?.name}</h3>
            {data.appointments
              .filter((a) => a.client_id === history)
              .map((a) => (
                <div className="info-card" key={a.id}>
                  <h3>{data.services.find((s) => s.id === a.service_id)?.name}</h3>
                  <p>
                    {dateLabel(a.date)} · {a.time.slice(0, 5)} · {a.status}
                  </p>
                </div>
              ))}
            {!data.appointments.some((a) => a.client_id === history) && (
              <p className="empty-state">Ainda não há agendamentos para este cliente.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
