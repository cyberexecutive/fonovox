import { useState } from "react";
import { ChevronDown, Quote, Star } from "lucide-react";

export interface TestimonialItem {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  quote: string;
}

export const INITIAL_VISIBLE_TESTIMONIALS = 4;

export const TESTIMONIALS: readonly TestimonialItem[] = [
  {
    id: "dep-1",
    name: "Mariana S.",
    initials: "MS",
    specialty: "Terapia Vocal",
    quote:
      "Cheguei à Fonovox com muito cansaço vocal após horas dando aula. Desde o primeiro encontro senti uma escuta genuína e orientações práticas que transformaram minha segurança ao falar.",
  },
  {
    id: "dep-2",
    name: "Carlos Eduardo M.",
    initials: "CM",
    specialty: "Fala e Dicção",
    quote:
      "O acompanhamento me ajudou a organizar a respiração e ganhar clareza nas apresentações do trabalho. A sensibilidade no atendimento faz toda a diferença no dia a dia.",
  },
  {
    id: "dep-3",
    name: "Beatriz O.",
    initials: "BO",
    specialty: "Linguagem Infantil",
    quote:
      "Meu filho sempre vai feliz para as sessões. O ambiente é calmo, acolhedor e nós, como família, recebemos orientações claras que tornaram a evolução dele muito mais leve.",
  },
  {
    id: "dep-4",
    name: "Rafael S.",
    initials: "RS",
    specialty: "Avaliação Fonoaudiológica",
    quote:
      "A avaliação foi extremamente cuidadosa e detalhada. Saí compreendendo exatamente minhas necessidades e com um plano de cuidado totalmente adaptado à minha rotina.",
  },
  {
    id: "dep-5",
    name: "Fernanda C.",
    initials: "FC",
    specialty: "Motricidade Orofacial",
    quote:
      "Procurei atendimento por indicação odontológica e fiquei encantada com o olhar integrado. Cada exercício é explicado com paciência e respeito ao meu ritmo.",
  },
  {
    id: "dep-6",
    name: "Lucas A.",
    initials: "LA",
    specialty: "Terapia Vocal",
    quote:
      "Trabalho com atendimento ao público e sofria com rouquidão constante. Com o acompanhamento da Inês, recuperei o conforto na voz e aprendi a cuidar dela de forma preventiva.",
  },
  {
    id: "dep-7",
    name: "Patrícia N.",
    initials: "PN",
    specialty: "Reabilitação Auditiva",
    quote:
      "Fui acolhida sem pressa e sem julgamentos. O acompanhamento trouxe mais confiança para conversar em ambientes movimentados e estar mais presente com minha família.",
  },
  {
    id: "dep-8",
    name: "Gabriel F.",
    initials: "GF",
    specialty: "Fala e Dicção",
    quote:
      "Sempre tive receio de falar em reuniões. Na Fonovox encontrei técnica, calma e acolhimento. Hoje me expresso com muito mais naturalidade e tranquilidade.",
  },
  {
    id: "dep-9",
    name: "Juliana R.",
    initials: "JR",
    specialty: "Linguagem Infantil",
    quote:
      "Ver a evolução da comunicação da minha filha é emocionante. Cada pequena conquista é valorizada com carinho, profissionalismo e muita atenção aos detalhes.",
  },
  {
    id: "dep-10",
    name: "Roberto A.",
    initials: "RA",
    specialty: "Motricidade Orofacial",
    quote:
      "Atendimento impecável, pontual e verdadeiramente humano. Senti que minha história foi ouvida desde o início e os resultados vieram de forma consistente.",
  },
] as const;

export function HomeTestimonials() {
  const [expanded, setExpanded] = useState(false);

  const visibleItems = expanded
    ? TESTIMONIALS
    : TESTIMONIALS.slice(0, INITIAL_VISIBLE_TESTIMONIALS);
  const remainingCount = TESTIMONIALS.length - INITIAL_VISIBLE_TESTIMONIALS;

  return (
    <section
      className="section-width section-block testimonials-section"
      aria-labelledby="depoimentos-heading"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> DEPOIMENTOS
          </span>
          <h2 id="depoimentos-heading">Histórias de escuta e evolução.</h2>
          <p>Relatos de pessoas que encontraram na Fonovox um cuidado atento e humanizado.</p>
        </div>

        <div
          className="testimonials-summary-pill"
          aria-label="Avaliação média de 5 estrelas em 10 depoimentos"
        >
          <Star size={14} fill="currentColor" aria-hidden="true" />
          <strong>5,0</strong>
          <span>· {TESTIMONIALS.length} depoimentos</span>
        </div>
      </div>

      <div id="lista-depoimentos" className="testimonials-grid">
        {visibleItems.map((item) => (
          <article className="testimonial-card" key={item.id}>
            <div className="testimonial-card-top">
              <div className="testimonial-stars" aria-label="Avaliação 5 de 5 estrelas">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={14} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <span className="testimonial-quote-mark" aria-hidden="true">
                <Quote size={18} strokeWidth={1.6} />
              </span>
            </div>

            <blockquote className="testimonial-quote">
              <p>“{item.quote}”</p>
            </blockquote>

            <div className="testimonial-author">
              <span className="testimonial-avatar" aria-hidden="true">
                {item.initials}
              </span>
              <div className="testimonial-author-meta">
                <strong>{item.name}</strong>
                <span>{item.specialty}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {remainingCount > 0 && (
        <div className="testimonials-actions">
          <button
            type="button"
            className="button outline testimonials-toggle"
            aria-expanded={expanded}
            aria-controls="lista-depoimentos"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? "Mostrar menos depoimentos" : `Ver mais ${remainingCount} depoimentos`}
            <ChevronDown
              size={16}
              className={`testimonials-toggle-icon ${expanded ? "is-open" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </section>
  );
}
