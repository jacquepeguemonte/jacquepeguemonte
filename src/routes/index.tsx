import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Sparkles, Palette, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InfiniteCarousel } from "@/components/infinite-carousel";
import { CatalogKitCard } from "@/components/catalog-kit-card";
import { CatalogEmptyState } from "@/components/catalog-empty-state";
import { CustomerTestimonials } from "@/components/customer-testimonials";
import logoAsset from "@/assets/logo_jpm.jpeg.asset.json";
import heroVideoAsset from "@/assets/hero-video.mp4.asset.json";
import {
  getBaseProducts,
  getProductPhotos,
  loadCustom,
  loadOverrides,
  mergeCatalog,
  type Product,
} from "@/lib/catalog";
import { CATEGORIES, categorizeProduct, countByCategory } from "@/lib/categories";

import { BUSINESS, PRICE_NOTICE, THEME_REQUEST, RESERVATION_NOTICE } from "@/lib/business";

const WHATSAPP = BUSINESS.whatsapp;
const WHATSAPP_DISPLAY = BUSINESS.phone;
const CITY = "Goianésia - GO";
const LOGO_URL = `https://jacquepeguemonte.lovable.app${logoAsset.url}`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: BUSINESS.title },
      { name: "description", content: BUSINESS.description },
      { property: "og:title", content: BUSINESS.title },
      { property: "og:description", content: BUSINESS.description },
      { property: "og:url", content: "https://jacquepeguemonte.lovable.app/" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: LOGO_URL },
      { name: "twitter:image", content: LOGO_URL },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: BUSINESS.title },
      { name: "twitter:description", content: BUSINESS.description },
    ],
    links: [{ rel: "canonical", href: "https://jacquepeguemonte.lovable.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "@id": "https://jacquepeguemonte.lovable.app/#business",
          name: "Jacque Pegue & Monte",
          image: LOGO_URL,
          logo: LOGO_URL,
          url: "https://jacquepeguemonte.lovable.app/",
          telephone: BUSINESS.telephone,
          openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: BUSINESS.days, opens: BUSINESS.opens, closes: BUSINESS.closes }],
          priceRange: "Kits a partir de R$ 125,00",
          areaServed: "Goianésia – GO",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Rua 35, nº 111, São Cristóvão, entre a Rua 40 e a Avenida Contorno",
            addressLocality: "Goianésia",
            addressRegion: "GO",
            addressCountry: "BR",
          },
          sameAs: [BUSINESS.instagram, "https://br.pinterest.com/jacquepeguemonte"],
        }),
      },
    ],
  }),
  component: Index,
});

const NAV = [
  { label: "Início", href: "#top" },
  { label: "Categorias", href: "#categorias" },
  { label: "Catálogo", href: "#catalogo" },
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Orçamento", href: "#simulador" },
  { label: "Avaliações de Clientes", href: "#avaliacoes" },
  { label: "Contato", href: "#contato" },
];

const HOW_IT_WORKS = [
  { step: "1", title: "Escolha o tema", text: "Navegue pelas categorias e selecione os kits que combinam com a sua festa." },
  { step: "2", title: "Simule o orçamento", text: "Monte a lista de kits e envie para a Jacque consultar os valores no WhatsApp." },
  { step: "3", title: "Reserve a data", text: RESERVATION_NOTICE },
  { step: "4", title: "Retire ou receba", text: "Retiradas agendadas ou contrate a Entrega Segura." },
];

function Index() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("todos");
  const [sort, setSort] = useState<"recentes" | "az">("recentes");
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [catalog, setCatalog] = useState<Product[]>(getBaseProducts);
  const [catalogReady, setCatalogReady] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [receiptStatus, setReceiptStatus] = useState("");
  const [details, setDetails] = useState<Product | null>(null);
  const [detailPhoto, setDetailPhoto] = useState("");
  const [availability, setAvailability] = useState<Product | null>(null);
  const [availName, setAvailName] = useState("");
  const [availDate, setAvailDate] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string>("");
  const [receiptName, setReceiptName] = useState("");
  const [receiptValue, setReceiptValue] = useState("");
  const [receiptDate, setReceiptDate] = useState("");
  const [receiptKind, setReceiptKind] = useState<"pagamento" | "recebimento">("pagamento");

  useEffect(() => {
    const reload = () => {
      try {
        setCatalog(mergeCatalog(loadOverrides(), loadCustom()));
        setCatalogError(false);
      } catch {
        setCatalog(getBaseProducts());
        setCatalogError(true);
      } finally {
        setCatalogReady(true);
      }
    };
    reload();
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith("jpm_")) reload();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", reload);
    };
  }, []);

  const counts = useMemo(() => countByCategory(catalog), [catalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = catalog.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (category !== "todos" && !categorizeProduct(p).includes(category)) return false;
      return true;
    });
    if (sort === "az") list = [...list].sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    if (sort === "recentes") list = [...list].reverse();
    return list;
  }, [catalog, query, category, sort]);

  const cart = useMemo(
    () => catalog.map((p) => ({ ...p, qty: selected[p.id] ?? 0 })).filter((p) => p.qty > 0),
    [selected, catalog],
  );
  const brl = (n: number) =>
    n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const setQty = (id: string, delta: number) =>
    setSelected((s) => {
      const next = Math.max(0, (s[id] ?? 0) + delta);
      const copy = { ...s };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });

  const clearFilters = () => {
    setQuery("");
    setCategory("todos");
    setSort("recentes");
  };

  const openDetails = (p: Product) => {
    setDetails(p);
    setDetailPhoto(p.image);
  };

  const sendBudget = () => {
    const lines = cart.flatMap((i) => [
      `• ${i.qty}x ${i.title}`,
      ...i.items.map((it) => `   - ${it}`),
    ]);
    const msg = [
      "Olá! Gostaria de um orçamento para os seguintes kits:",
      "",
      ...lines,
      "",
      PRICE_NOTICE,
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const openAvailability = (p: Product) => {
    setDetails(null);
    setAvailability(p);
    setAvailName("");
    setAvailDate("");
  };

  const sendAvailability = (e: React.FormEvent) => {
    e.preventDefault();
    if (!availability) return;
    const prettyDate = availDate
      ? new Date(availDate + "T00:00:00").toLocaleDateString("pt-BR")
      : "";
    const msg = [
      `Olá! Gostaria de verificar a disponibilidade do kit "${availability.title}".`,
      "",
      `Nome: ${availName}`,
      `Data do evento: ${prettyDate}`,
    ].join("\n");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
    setAvailability(null);
  };

  const onReceiptFile = (f: File | null) => {
    setReceiptFile(f);
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    setReceiptPreview(f ? URL.createObjectURL(f) : "");
  };

  const sendReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const prettyDate = receiptDate
      ? new Date(receiptDate + "T00:00:00").toLocaleDateString("pt-BR")
      : "";
    const valueNum = Number(receiptValue.replace(",", "."));
    const valueFmt = isNaN(valueNum) ? receiptValue : brl(valueNum);
    const msg = [
      `Olá! Envio comprovante de ${receiptKind}.`,
      "",
      `Nome: ${receiptName}`,
      receiptValue.trim() ? `Valor: ${valueFmt}` : "",
      prettyDate ? `Data: ${prettyDate}` : "",
      "",
      "Vou anexar a imagem do comprovante em seguida.",
    ].join("\n");
    const conversation = window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
    setReceiptStatus(conversation ? "Conversa aberta com os dados preenchidos. Anexe o comprovante e envie no WhatsApp para concluir; o recebimento será confirmado pela Jacque." : "O navegador bloqueou a abertura. Permita abrir o WhatsApp e tente novamente. O comprovante ainda não foi enviado.");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <img
              src={logoAsset.url}
              alt="Jacque Pegue & Monte"
              className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
            />
            <div className="min-w-0">
              <p className="truncate text-base font-extrabold tracking-tight text-foreground">
                Jacque Pegue &amp; Monte
              </p>
              <p className="truncate text-xs text-muted-foreground">
                Catálogo de decoração · {CITY}
              </p>
            </div>
          </a>
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow transition hover:opacity-90"
          >
            WhatsApp
          </a>
        </div>
        <nav className="border-t border-border/70">
          <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 text-sm sm:px-6 lg:px-8">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="whitespace-nowrap rounded-full px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-muted hover:text-primary"
                >
                  {n.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to="/perguntas-frequentes"
                className="whitespace-nowrap rounded-full px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-muted hover:text-primary"
              >
                Perguntas frequentes
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      <main>
        {/* HERO */}
        <section
          id="top"
          className="relative overflow-hidden"
          style={{ background: "var(--gradient-soft)" }}
        >
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
            <div className="flex flex-col justify-center">
              <span className="mb-3 inline-block w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
                Pegue e Monte · {CITY}
              </span>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
                Aluguel de kits Pegue e Monte para festas em Goianésia - GO
              </h1>
              <p className="mt-4 max-w-xl text-lg font-semibold text-foreground">
                Monte a festa dos seus sonhos de forma prática e econômica!
              </p>
              <p className="mt-3 max-w-xl text-base text-muted-foreground">
                Cenários infantis, adultos, chás e temáticos com cara de revista e
                montagem simplificada. Retire em Goianésia ou contrate
                nossa entrega segura.
              </p>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                A Jacque Pegue &amp; Monte aluga kits de decoração para festas em Goianésia - GO.
                Para alugar, escolha o tema no catálogo, chame no WhatsApp {WHATSAPP_DISPLAY} com a
                data, pague o sinal via PIX para reservar e combine o horário de retirada ou entrega.
              </p>
              <p className="mt-3 text-lg font-bold text-primary">Kits a partir de R$ 125,00</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="lg"><a href="#catalogo">Ver catálogo <ArrowUpRight /></a></Button>
                <Button asChild variant="outline" size="lg"><a href="#simulador">Simular orçamento</a></Button>
              </div>
              <div className="mt-5 grid min-w-0 gap-3 sm:grid-cols-2">
                <Button asChild variant="outline" className="h-auto min-h-24 w-full justify-start whitespace-normal border-primary/25 bg-card/90 p-4 text-left shadow-sm hover:border-primary hover:bg-primary/5">
                  <Link to="/recomendar">
                    <Sparkles className="shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="mb-1 block w-fit rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">Inteligência artificial</span>
                      <span className="block text-sm font-semibold text-foreground">Recomendar tema com IA</span>
                    </span>
                    <ArrowUpRight className="text-primary" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-auto min-h-24 w-full justify-start whitespace-normal border-accent/50 bg-card/90 p-4 text-left shadow-sm hover:border-accent hover:bg-accent/10">
                  <Link to="/simulador">
                    <Palette className="shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="mb-1 block w-fit rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-foreground">Sua festa, seu estilo</span>
                      <span className="block text-sm font-semibold text-foreground">Simulador Pegue e Monte</span>
                    </span>
                    <ArrowUpRight className="text-primary" />
                  </Link>
                </Button>
              </div>
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
                {[
                  { k: "Temas", v: "Mais de 100 temas" },
                  { k: "Cidade", v: "Goianésia" },
                  { k: "Retiradas", v: "Agendadas" },
                ].map((s) => (
                  <div key={s.k} className="rounded-2xl border border-border bg-card/80 px-3 py-3">
                    <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{s.k}</dt>
                    <dd className="text-base font-bold text-primary">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex items-center justify-center">
              <video
                src={heroVideoAsset.url}
                autoPlay
                muted
                loop
                playsInline
                poster={logoAsset.url}
                className="max-h-[28rem] w-auto rounded-3xl object-cover"
                style={{ boxShadow: "var(--shadow-festive)" }}
                aria-label="Vídeo de decoração de festa Pegue e Monte"
              />
            </div>
          </div>
        </section>

        {/* CATEGORIAS */}
        <section id="categorias" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Categorias</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Escolha o estilo da sua festa e veja os kits disponíveis.
            </p>
          </div>
          {catalogReady && Object.values(counts).every((count) => count === 0) ? <CatalogEmptyState /> : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <li key={c.id}>
                  <a
                    href="#catalogo"
                    onClick={() => setCategory(active ? "todos" : c.id)}
                    className={`flex h-full flex-col items-center gap-1 rounded-2xl border p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card"
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">{c.emoji}</span>
                    <span className="text-sm font-semibold text-foreground">{c.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {counts[c.id] ?? 0} {(counts[c.id] ?? 0) === 1 ? "item" : "itens"}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          )}
        </section>

        {/* CATÁLOGO + FILTROS */}
        <section id="catalogo" className="bg-muted/40 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground">
                  Kits disponíveis para sua festa
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {filtered.length} {filtered.length === 1 ? "tema encontrado" : "temas encontrados"}
                </p>
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="w-fit rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
              >
                Limpar filtros
              </button>
            </div>

            <p className="mb-3 text-sm text-muted-foreground">{PRICE_NOTICE}</p>
            <Button asChild variant="link" className="mb-5 h-auto justify-start whitespace-normal p-0 text-left"><a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Não encontrei meu tema. Vou enviar uma referência para encomendar sem custo adicional.")}`} target="_blank" rel="noreferrer">{THEME_REQUEST}</a></Button>
            {catalogError && <div role="alert" className="mb-4 text-sm text-muted-foreground">Não foi possível recuperar as alterações salvas neste aparelho. Mostramos os temas do catálogo oficial. <a className="text-primary underline" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Fale com a Jacque no WhatsApp</a></div>}
            <div className="mb-8 grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="f-busca" className="block text-xs font-semibold text-foreground">
                  Buscar tema
                </label>
                <input
                  id="f-busca"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex.: Princesas"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                />
              </div>
              <div>
                <label htmlFor="f-cat" className="block text-xs font-semibold text-foreground">
                  Tipo de evento
                </label>
                <select
                  id="f-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                >
                  <option value="todos">Todos os tipos</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} ({counts[c.id] ?? 0})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-ordem" className="block text-xs font-semibold text-foreground">
                  Ordenar por
                </label>
                <select
                  id="f-ordem"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                >
                  <option value="recentes">Mais recentes</option>
                  <option value="az">Nome (A-Z)</option>
                </select>
              </div>
            </div>

            {!catalogReady ? (
              <div role="status" className="py-16 text-center text-muted-foreground">Carregando temas…</div>
            ) : filtered.length > 0 ? (
              <InfiniteCarousel label="Kits de decoração" key={`${category}-${query}-${sort}`}>
                {filtered.map((p) => <CatalogKitCard key={p.id} product={p} quantity={selected[p.id] ?? 0}
                  onQuantity={(delta) => setQty(p.id, delta)} onDetails={() => openDetails(p)} onAvailability={() => openAvailability(p)} />)}
              </InfiniteCarousel>
            ) : (
              <CatalogEmptyState filtered={catalog.length > 0} />
            )}
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section id="como-funciona" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Como funciona</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((s) => (
              <li key={s.step} className="rounded-2xl border border-border bg-card p-5">
                <span
                  className="grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-primary-foreground"
                  style={{ background: "var(--gradient-festive)" }}
                >
                  {s.step}
                </span>
                <h3 className="mt-3 text-sm font-bold text-foreground">{s.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* SIMULADOR */}
        <section id="simulador" className="bg-muted/40 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Simulador de orçamento
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Adicione kits no catálogo e envie a lista para a Jacque consultar
              valores e disponibilidade.
            </p>

            <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
              {cart.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nenhum kit selecionado ainda.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {cart.map((i) => (
                    <li key={i.id} className="py-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-foreground">
                          {i.qty}× {i.title}
                        </span>
                        <span className="whitespace-nowrap font-semibold text-primary">
                          Consulte a Jacque!
                        </span>
                      </div>
                      {i.items.length > 0 && (
                        <>
                          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Acompanha o kit:
                          </p>
                          <ul className="mt-1 ml-4 list-disc text-xs text-muted-foreground">
                            {i.items.map((it, idx) => (
                              <li key={idx}>{it}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-lg font-bold text-foreground">
                  <span className="text-primary">Kits a partir de R$ 125,00</span>
                  <span className="block text-xs font-normal text-muted-foreground">Balões não inclusos. Consulte disponibilidade e o valor do seu tema pelo WhatsApp.</span>
                </div>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={sendBudget}
                  className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Enviar orçamento no WhatsApp
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* COMPROVANTE */}
        <section id="comprovante" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Enviar comprovante</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Anexe o comprovante bancário (pagamento) ou de recebimento e preencha os dados abaixo.
          </p>

          <form
            onSubmit={sendReceipt}
            className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex flex-wrap gap-2">
              {(["pagamento", "recebimento"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setReceiptKind(k)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition ${
                    receiptKind === k
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  Comprovante de {k}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="rec-file" className="block text-xs font-medium text-foreground">
                Arquivo do comprovante (imagem ou PDF)
              </label>
              <input
                id="rec-file"
                required
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => onReceiptFile(e.target.files?.[0] ?? null)}
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary-foreground"
              />
              {receiptPreview && receiptFile?.type.startsWith("image/") && (
                <img
                  src={receiptPreview}
                  alt="Prévia do comprovante"
                  className="mt-3 max-h-64 rounded-md border border-border object-contain"
                />
              )}
              {receiptFile && !receiptFile.type.startsWith("image/") && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Arquivo selecionado: {receiptFile.name}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="rec-name" className="block text-xs font-medium text-foreground">
                  Nome
                </label>
                <input
                  id="rec-name"
                  required
                  value={receiptName}
                  onChange={(e) => setReceiptName(e.target.value)}
                  maxLength={100}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <label htmlFor="rec-value" className="block text-xs font-medium text-foreground">
                  Valor (R$, opcional)
                </label>
                <input
                  id="rec-value"
                  inputMode="decimal"
                  value={receiptValue}
                  onChange={(e) => setReceiptValue(e.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                  placeholder="0,00"
                />
              </div>
              <div>
                <label htmlFor="rec-date" className="block text-xs font-medium text-foreground">
                  Data (opcional)
                </label>
                <input
                  id="rec-date"
                  type="date"
                  value={receiptDate}
                  onChange={(e) => setReceiptDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                />
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Ao enviar, abriremos o WhatsApp com os dados preenchidos.{" "}
              <strong>Anexe a imagem/PDF do comprovante</strong> na conversa antes de enviar.
            </p>

            {receiptStatus && <p role="status" className="text-sm text-primary">{receiptStatus}</p>}
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow hover:opacity-90"
              >
                Enviar no WhatsApp
              </button>
            </div>
          </form>
        </section>

        {/* CONTATO / NAP */}
        <section id="contato" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">Endereço</h3>
              <p className="mt-2 text-sm text-foreground">
                {BUSINESS.address}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Telefone / WhatsApp
              </h3>
              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm font-medium text-foreground hover:text-primary"
              >
                {WHATSAPP_DISPLAY}
              </a>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                Funcionamento
              </h3>
              <p className="mt-2 text-sm text-foreground">
                <strong>Retiradas agendadas.</strong><br />
                {BUSINESS.hours}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Consulte nossa taxa opcional de Entrega Segura para bairros locais.
              </p>
            </div>
          </div>
        </section>
        <CustomerTestimonials />
      </main>

      {/* RODAPÉ */}
      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <img
                src={logoAsset.url}
                alt="Jacque Pegue & Monte"
                className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
              />
              <span className="text-base font-extrabold text-foreground">
                Jacque Pegue &amp; Monte
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Kits de decoração pegue e monte para festas infantis, adultas, chás e
              temáticos em {CITY}.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-primary">Navegação</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-muted-foreground hover:text-primary">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/simulador" className="text-muted-foreground hover:text-primary">
                  Simulador Pegue e Monte
                </Link>
              </li>
              <li>
                <Link to="/perguntas-frequentes" className="text-muted-foreground hover:text-primary">
                  Perguntas frequentes
                </Link>
              </li>
              <li>
                <a href="#comprovante" className="text-muted-foreground hover:text-primary">
                  Enviar comprovante
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-primary">Contato e retirada</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="hover:text-primary">
                  WhatsApp {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>{BUSINESS.address}</li>
              <li>Retiradas agendadas</li>
              <li>{BUSINESS.hours}</li>
              <li>Atendemos exclusivamente Goianésia – GO</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-primary">Redes sociais</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href={BUSINESS.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-primary"
                >
                  Instagram @Jacque_pegue_monte
                </a>
              </li>
              <li>
                <a
                  href="https://br.pinterest.com/jacquepeguemonte"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-primary"
                >
                  Pinterest
                </a>
              </li>
            </ul>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex rounded-full px-5 py-3 text-sm font-semibold text-primary-foreground"
              style={{ background: "var(--gradient-festive)", boxShadow: "var(--shadow-festive)" }}
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
        <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Jacque Pegue &amp; Monte · {CITY}
        </div>
      </footer>

      {/* MODAL DETALHES */}
      {details && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDetails(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl"
          >
            <img
              src={detailPhoto || details.image}
              alt={details.title}
              className="aspect-square w-full rounded-xl object-cover"
            />
            {getProductPhotos(details).length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-2">
                {getProductPhotos(details).map((photo, idx) => (
                  <button
                    key={`${photo}-${idx}`}
                    type="button"
                    onClick={() => setDetailPhoto(photo)}
                    className={`aspect-square overflow-hidden rounded-lg border ${
                      (detailPhoto || details.image) === photo ? "border-primary" : "border-border"
                    }`}
                    aria-label={`Ver foto ${idx + 1} de ${details.title}`}
                  >
                    <img
                      src={photo}
                      alt={`${details.title} - variação ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            <h3 className="mt-4 text-lg font-bold text-foreground">{details.title}</h3>
            <p className="mt-1 text-base font-bold text-primary">
              <span className="text-xs font-medium text-muted-foreground">valor do kit </span>
              Consulte a Jacque!
            </p>
            <p className="text-xs text-muted-foreground">📍 {CITY} · Balões não inclusos</p>
            {details.items.length > 0 && (
              <>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Acompanha o kit
                </p>
                <ul className="mt-1 ml-4 list-disc text-sm text-muted-foreground">
                  {details.items.map((it, idx) => (
                    <li key={idx}>{it}</li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDetails(null)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => openAvailability(details)}
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Verificar disponibilidade
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DISPONIBILIDADE */}
      {availability && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setAvailability(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={sendAvailability}
            className="w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-foreground">Verificar disponibilidade</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Kit: <strong>{availability.title}</strong>
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="avail-name" className="block text-xs font-medium text-foreground">
                  Nome do contato
                </label>
                <input
                  id="avail-name"
                  required
                  value={availName}
                  onChange={(e) => setAvailName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <label htmlFor="avail-date" className="block text-xs font-medium text-foreground">
                  Data do evento
                </label>
                <input
                  id="avail-date"
                  required
                  type="date"
                  value={availDate}
                  onChange={(e) => setAvailDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAvailability(null)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Enviar no WhatsApp
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}