import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { BUSINESS } from "@/lib/business";

const WHATSAPP = BUSINESS.whatsapp;
const URL = "https://jacquepeguemonte.lovable.app/perguntas-frequentes";
const TITLE = "Perguntas frequentes | Jacque Pegue & Monte · Goianésia - GO";
const DESCRIPTION =
  "Tire suas dúvidas sobre kits Pegue e Monte em Goianésia-GO: o que vem no kit, entrega, reserva, montagem, pagamento e temas sob encomenda.";

type Faq = { id: string; q: string; a: string; msg: string; details?: ReactNode };

const FAQS: Faq[] = [
  {
    id: "itens-do-kit",
    q: "O que está incluso em cada kit?",
    a: "Cada kit combina peças do nosso catálogo (cilindros, arcos, mesas, arranjos, bandejas, balões, numerais e tapetes), e o que vem em cada um depende do tema e do kit escolhido.",
    msg: "Olá! Quero saber o que vem no kit do tema que escolhi.",
    details: (
      <p>
        Temos os kits Básico, Completo, Premium e Adulto. Peças do catálogo: cilindros, arco romano, arco redondo, mesa ripada, mesa fake, arranjo de
        flores, bandejas, balões, numeral de LED, numeral MDF e tapetes.
      </p>
    ),
  },
  {
    id: "entrega",
    q: "Vocês entregam?",
    a: "Sim, a entrega é um serviço opcional, com valor adicional que varia conforme o endereço; a retirada também é combinada com você.",
    msg: "Olá! Quero saber o valor da entrega para o meu endereço.",
    details: <p>Atendemos somente Goianésia - GO, com horário combinado com cada cliente.</p>,
  },
  {
    id: "prazo-locacao",
    q: "Quantos dias dura a locação e o que acontece se eu atrasar a devolução?",
    a: "A retirada e a devolução têm dia e horário combinados com você pelo WhatsApp, e o prazo de locação consta no contrato de locação.",
    msg: "Olá! Quero saber o prazo de locação e a devolução do kit.",
  },
  {
    id: "cancelar-remarcar",
    q: "Posso cancelar ou remarcar minha festa?",
    a: "Fale com a gente pelo WhatsApp para combinar cancelamento ou remarcação; é o sinal que garante a sua data.",
    msg: "Olá! Preciso tirar uma dúvida sobre cancelar ou remarcar minha festa.",
  },
  {
    id: "disponibilidade",
    q: "Como sei se minha data está disponível?",
    a: "Chame no WhatsApp (62) 98169-5886 informando a data e o tema; a data fica reservada quando o sinal de 50% é pago.",
    msg: "Olá! Quero saber se minha data está disponível. Data: ___ Tema: ___",
    details: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>Escolha o tema.</li>
        <li>Envie a data.</li>
        <li>Pague o sinal de 50% via PIX.</li>
        <li>Combine a retirada ou a entrega.</li>
      </ol>
    ),
  },
  {
    id: "montagem",
    q: "Preciso de ajuda para montar?",
    a: "Não: você monta com nosso passo a passo (sistema pegue e monte), e se preferir oferecemos a montagem como serviço adicional.",
    msg: "Olá! Quero saber sobre a montagem da decoração.",
  },
  {
    id: "cuidados",
    q: "E se uma peça quebrar, sujar ou se chover?",
    a: "Chame a gente no WhatsApp para saber como funciona em caso de dano, e cuide bem das peças durante a festa.",
    msg: "Olá! Quero saber o que acontece se uma peça quebrar ou sujar.",
    details: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Peças de MDF não podem se molhar em dia de chuva.</li>
        <li>Tenha cuidado com o bolo fake.</li>
        <li>Mantenha a fumaça da vela mágica longe das peças.</li>
        <li>Manuseie as peças com cuidado ao montar e desmontar.</li>
      </ul>
    ),
  },
  {
    id: "pecas-avulsas",
    q: "Posso alugar só uma peça, como o arco, o painel ou os balões?",
    a: "Chame no WhatsApp e conte qual peça você quer, que a gente te responde.",
    msg: "Olá! Quero saber se posso alugar só uma peça (arco, painel ou balões).",
    details: (
      <p>
        Fazemos arco de balões personalizado com as cores que você escolher, para aniversário,
        inauguração de loja, confraternização e outros eventos.
      </p>
    ),
  },
  {
    id: "tema-sob-encomenda",
    q: "Vocês fazem um tema que não está no catálogo?",
    a: "Sim, fazemos temas sob encomenda sem custo extra, com prazo mínimo de 10 a 15 dias.",
    msg: "Olá! Quero um tema que não está no catálogo.",
  },
  {
    id: "pagamento",
    q: "Quais as formas de pagamento?",
    a: "A reserva é confirmada com sinal de 50% via PIX e o restante é pago na retirada.",
    msg: "Olá! Quero tirar uma dúvida sobre as formas de pagamento.",
  },
  {
    id: "espaco",
    q: "Quanto espaço preciso para a decoração?",
    a: "Envie pelo WhatsApp as medidas do seu espaço e o tema, que a gente te ajuda a ver se cabe.",
    msg: "Olá! Quero saber quanto espaço preciso para a decoração.",
  },
];

export const Route = createFileRoute("/perguntas-frequentes")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="font-extrabold text-foreground">
            Jacque Pegue &amp; Monte
          </Link>
          <Link to="/" className="text-sm font-medium text-primary hover:underline">
            Voltar ao catálogo
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Perguntas frequentes
        </h1>
        <p className="mt-3 text-muted-foreground">
          Respostas rápidas sobre os kits Pegue e Monte em Goianésia - GO.
        </p>
        <nav aria-label="Índice" className="mt-6 rounded-2xl border border-border bg-card p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-primary">Índice</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
            {FAQS.map((f) => (
              <li key={f.id}>
                <a href={`#${f.id}`} className="text-foreground hover:text-primary">
                  {f.q}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-10 space-y-10">
          {FAQS.map((f) => (
            <section key={f.id} aria-labelledby={f.id} className="scroll-mt-6">
              <h2 id={f.id} className="text-xl font-bold text-foreground">
                {f.q}
              </h2>
              <p className="mt-3 font-bold text-foreground">{f.a}</p>
              {f.details && <div className="mt-3 text-muted-foreground">{f.details}</div>}
              <a
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(f.msg)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Tirar dúvida no WhatsApp
              </a>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
