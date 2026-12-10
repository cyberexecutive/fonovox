import { Link } from "@tanstack/react-router";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ArrowUpRight,
  AudioLines,
  CalendarDays,
  Check,
  Heart,
  ShieldCheck,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";

export interface DifferentialItem {
  id: string;
  icon: LucideIcon;
  title: string;
  shortText: string;
  modalTitle: string;
  paragraphs: readonly string[];
  listSubtitle: string;
  listItems: readonly string[];
  closingQuote: string;
}

export const DIFFERENTIALS: readonly DifferentialItem[] = [
  {
    id: "acolhimento",
    icon: Heart,
    title: "Acolhimento que faz a diferença",
    shortText:
      "Aqui, você é ouvido, respeitado e acolhido. Cada atendimento começa com atenção genuína à sua história, porque cuidar da comunicação também é cuidar de pessoas.",
    modalTitle: "Acolher é o primeiro passo para transformar.",
    paragraphs: [
      "Na Fonovox, acreditamos que cada história merece ser ouvida com atenção, respeito e sensibilidade.",
      "Mais do que oferecer atendimento fonoaudiológico, buscamos criar um ambiente onde cada pessoa se sinta segura, compreendida e à vontade para expressar suas necessidades.",
      "Sabemos que por trás de cada dificuldade existe uma história, uma expectativa e o desejo de evoluir. Por isso, valorizamos a escuta, o vínculo e a confiança em cada encontro.",
    ],
    listSubtitle: "O que torna esse acolhimento especial?",
    listItems: [
      "Escuta atenta e sem julgamentos.",
      "Respeito à individualidade de cada pessoa.",
      "Ambiente acolhedor e humanizado.",
      "Relação de confiança durante o acompanhamento.",
    ],
    closingQuote: "Na Fonovox, cada pessoa importa. E cada história merece atenção.",
  },
  {
    id: "olhar-alem",
    icon: AudioLines,
    title: "Um olhar que vai além",
    shortText:
      "Cada pessoa se comunica de um jeito único. Por isso, olhamos para cada detalhe, compreendendo necessidades e possibilidades para construir caminhos de evolução.",
    modalTitle: "A comunicação vai muito além das palavras.",
    paragraphs: [
      "Cada pessoa possui características, necessidades e formas próprias de se comunicar. Por isso, na Fonovox, acreditamos em um olhar integrado sobre a comunicação humana.",
      "Observamos cada detalhe com atenção, considerando aspectos relacionados à linguagem, fala, voz, audição, deglutição e motricidade orofacial, conforme as necessidades de cada atendimento.",
      "Nosso propósito é compreender a pessoa de maneira ampla, respeitando suas particularidades e buscando caminhos adequados para seu desenvolvimento.",
    ],
    listSubtitle: "Um olhar atento para:",
    listItems: [
      "As particularidades de cada pessoa.",
      "As diferentes dimensões da comunicação.",
      "As necessidades individuais.",
      "As possibilidades de desenvolvimento e evolução.",
    ],
    closingQuote: "Porque compreender cada detalhe faz toda a diferença no cuidado.",
  },
  {
    id: "cuidado-para-voce",
    icon: ShieldCheck,
    title: "Cuidado pensado para você",
    shortText:
      "Seu ritmo, sua história e suas necessidades importam. Cada acompanhamento é conduzido com atenção individualizada, respeitando a jornada de cada pessoa.",
    modalTitle: "Cada pessoa tem seu tempo. Cada jornada merece respeito.",
    paragraphs: [
      "Não existem duas histórias iguais. Por isso, o cuidado precisa considerar a individualidade, as necessidades e o momento de cada pessoa.",
      "Na Fonovox, valorizamos um acompanhamento atento e individualizado, respeitando o ritmo de cada paciente e considerando suas particularidades ao longo do processo.",
      "Acreditamos que a evolução acontece por meio de um trabalho cuidadoso, construído com orientação profissional, acompanhamento e participação ativa.",
    ],
    listSubtitle: "Nosso compromisso é com:",
    listItems: [
      "Atenção às necessidades individuais.",
      "Respeito ao ritmo de cada paciente.",
      "Objetivos de acompanhamento adequados.",
      "Orientação e acompanhamento profissional.",
      "Valorização de cada etapa da jornada.",
    ],
    closingQuote:
      "Seu desenvolvimento não precisa seguir o ritmo de ninguém. Sua história merece um cuidado único.",
  },
  {
    id: "conhecimento-que-acolhe",
    icon: Sparkles,
    title: "Conhecimento que acolhe",
    shortText:
      "Ciência, conhecimento e sensibilidade caminham juntos para oferecer um cuidado responsável, atento e comprometido com o desenvolvimento da comunicação.",
    modalTitle: "A ciência orienta. A sensibilidade aproxima.",
    paragraphs: [
      "A fonoaudiologia exige conhecimento, atualização e responsabilidade. Mas acreditamos que o cuidado também precisa de sensibilidade, atenção e conexão humana.",
      "Na Fonovox, valorizamos a união entre conhecimento técnico e atendimento humanizado, buscando oferecer uma experiência profissional que respeite as necessidades de cada pessoa.",
      "Nosso compromisso é conduzir cada acompanhamento com responsabilidade, atenção aos detalhes e respeito à individualidade.",
    ],
    listSubtitle: "Conhecimento aplicado ao cuidado:",
    listItems: [
      "Atenção aos aspectos da comunicação humana.",
      "Condutas orientadas por conhecimento profissional.",
      "Responsabilidade em cada acompanhamento.",
      "Sensibilidade no relacionamento com pacientes e familiares.",
      "Compromisso com a qualidade do atendimento.",
    ],
    closingQuote:
      "Tecnologia e conhecimento são importantes. Mas é o cuidado humano que dá sentido a tudo.",
  },
] as const;

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

interface DifferentialModalProps {
  item: DifferentialItem | null;
  onClose: (options?: { restoreFocus?: boolean }) => void;
}

export function DifferentialModal({ item, onClose }: DifferentialModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose({ restoreFocus: true });
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => !el.hasAttribute("hidden") && el.getAttribute("aria-hidden") !== "true");

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [item, onClose]);

  if (!item || typeof document === "undefined") return null;

  const Icon = item.icon;

  return createPortal(
    <div
      className="modal-backdrop differential-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose({ restoreFocus: true });
        }
      }}
    >
      <section
        ref={dialogRef}
        className="differential-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className="differential-modal-header">
          <div className="differential-modal-heading">
            <span className="differential-modal-icon" aria-hidden="true">
              <Icon size={22} strokeWidth={1.65} />
            </span>
            <div className="differential-modal-titles">
              <span className="differential-modal-eyebrow">{item.title}</span>
              <h2 id={titleId}>{item.modalTitle}</h2>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-button differential-modal-close"
            aria-label="Fechar janela"
            onClick={() => onClose({ restoreFocus: true })}
          >
            <X size={18} />
          </button>
        </div>

        <div className="differential-modal-body" id={descriptionId}>
          <div className="differential-modal-paragraphs">
            {item.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="differential-highlights">
            <h3>{item.listSubtitle}</h3>
            <ul className="differential-list">
              {item.listItems.map((point) => (
                <li key={point}>
                  <span className="differential-list-bullet" aria-hidden="true">
                    <Check size={13} strokeWidth={2.4} />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <blockquote className="differential-highlight-quote">
            <p>{item.closingQuote}</p>
          </blockquote>
        </div>

        <div className="differential-modal-footer">
          <Link
            to="/agendamento"
            className="button differential-modal-cta"
            onClick={() => onClose({ restoreFocus: false })}
          >
            <CalendarDays size={17} />
            Agendar atendimento
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>,
    document.body,
  );
}

export function HomeDifferentials() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const activeItem = DIFFERENTIALS.find((item) => item.id === selectedId) ?? null;

  const handleOpen = useCallback((id: string, button: HTMLButtonElement) => {
    triggerRef.current = button;
    setSelectedId(id);
  }, []);

  const handleClose = useCallback((options?: { restoreFocus?: boolean }) => {
    setSelectedId(null);
    if (options?.restoreFocus !== false) {
      window.requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  return (
    <section className="values-strip section-width" aria-label="Diferenciais da Fonovox">
      <div className="values-grid">
        {DIFFERENTIALS.map((item) => {
          const Icon = item.icon;
          const isOpen = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className="value-item"
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              onClick={(event) => handleOpen(item.id, event.currentTarget)}
            >
              <div className="value-item-head">
                <span className="value-icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.6} />
                </span>
                <span className="value-item-arrow" aria-hidden="true">
                  <ArrowUpRight size={16} strokeWidth={1.8} />
                </span>
              </div>
              <div className="value-item-copy">
                <strong className="value-item-title">{item.title}</strong>
                <span className="value-item-text">{item.shortText}</span>
              </div>
              <span className="value-item-cta" aria-hidden="true">
                Saiba mais
              </span>
            </button>
          );
        })}
      </div>

      <DifferentialModal item={activeItem} onClose={handleClose} />
    </section>
  );
}
