import { useEffect, useState } from "react";
import { ChevronDown, HelpCircle, ShieldCheck, X } from "lucide-react";

export type FooterDialogKind = "faq" | "lgpd" | null;

const faqItems = [
  {
    question: "Como faço para agendar uma consulta na Fonovox?",
    answer:
      "Clique em Agendar no topo do site, entre com sua conta Google, Microsoft ou crie um cadastro rápido por e-mail, escolha a especialidade, a data e o horário disponível e confirme sua solicitação.",
  },
  {
    question: "Por que preciso fazer login para agendar?",
    answer:
      "O acesso autenticado identifica suas solicitações com segurança, evita agendamentos duplicados e facilita o preenchimento dos seus dados de contato.",
  },
  {
    question: "O agendamento online já confirma automaticamente a consulta?",
    answer:
      "Ao enviar sua solicitação, o horário fica reservado com status Pendente para conferência e confirmação final pela clínica.",
  },
  {
    question: "Como posso remarcar ou tirar dúvidas sobre um atendimento?",
    answer:
      "Acesse a página Contato pelo menu Explorar para falar diretamente com a Fonovox pelos canais oficiais configurados pela clínica.",
  },
  {
    question: "Meus dados ficam protegidos?",
    answer:
      "Sim. Coletamos apenas as informações estritamente necessárias para identificação e agendamento administrativo, respeitando a LGPD. Prontuários clínicos não são expostos no site.",
  },
] as const;

export function FooterDialog({ kind, onClose }: { kind: FooterDialogKind; onClose: () => void }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    if (!kind) return;
    setOpenIndex(0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [kind, onClose]);

  if (!kind) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="edit-dialog footer-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="footer-dialog-title"
      >
        <div className="card-heading">
          <div className="footer-modal-heading">
            <span className="footer-modal-icon" aria-hidden="true">
              {kind === "faq" ? <HelpCircle size={18} /> : <ShieldCheck size={18} />}
            </span>
            <div>
              <span className="footer-modal-eyebrow">
                {kind === "faq" ? "PERGUNTAS FREQUENTES" : "PROTEÇÃO DE DADOS · LEI Nº 13.709/2018"}
              </span>
              <h2 id="footer-dialog-title">
                {kind === "faq" ? "FAQ — Dúvidas frequentes" : "LGPD e Privacidade"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar janela"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {kind === "faq" ? (
          <div className="faq-list">
            {faqItems.map((item, index) => {
              const expanded = openIndex === index;
              return (
                <div className={`faq-item ${expanded ? "is-open" : ""}`} key={item.question}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={expanded}
                    onClick={() => setOpenIndex(expanded ? null : index)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown size={17} className="faq-chevron" />
                  </button>
                  {expanded && <p className="faq-answer">{item.answer}</p>}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rich-text lgpd-content">
            <p>
              A <strong>Fonovox — Fonoaudiologia Integrada</strong> respeita a sua privacidade e
              realiza o tratamento de dados pessoais em conformidade com a{" "}
              <strong>Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018)</strong>.
            </p>
            <h3>1. Dados coletados e finalidade</h3>
            <p>
              Utilizamos apenas os dados informados voluntariamente por você no cadastro e no
              agendamento (como nome, e-mail e telefone) com a finalidade exclusiva de identificar
              sua conta, organizar solicitações de horário e viabilizar o contato de confirmação da
              clínica.
            </p>
            <h3>2. Segurança e armazenamento</h3>
            <p>
              O acesso à sua conta e ao painel de gestão utiliza autenticação segura. Não
              compartilhamos nem comercializamos seus dados pessoais com terceiros para fins
              publicitários.
            </p>
            <h3>3. Direitos do titular</h3>
            <p>
              Você pode solicitar, a qualquer momento, a confirmação de existência de tratamento, o
              acesso, a correção de dados incompletos ou desatualizados e a exclusão de seus dados
              cadastrais pelos canais oficiais disponíveis na página de Contato.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
