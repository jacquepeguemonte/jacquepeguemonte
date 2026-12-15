import products from "@/data/products.json";

export type RecommendationInput = {
  tipoFesta: string;
  orcamento: "ate-200" | "200-400" | "400-700" | "700-mais";
  detalhes?: string;
};

export type ThemeRecommendation = {
  id: string;
  title: string;
  image: string;
  motivo: string;
};

const BUDGET_MAX: Record<RecommendationInput["orcamento"], number> = {
  "ate-200": 200,
  "200-400": 400,
  "400-700": 700,
  "700-mais": Number.POSITIVE_INFINITY,
};

const STOP_WORDS = new Set([
  "com", "para", "uma", "das", "dos", "que", "mais", "meu", "minha",
  "festa", "tema", "temas", "decoracao", "ano", "anos", "idade",
]);

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getTerms(input: RecommendationInput): string[] {
  const words = normalize(`${input.tipoFesta} ${input.detalhes ?? ""}`).split(" ");
  return [...new Set(words.filter((word) => word.length >= 3 && !STOP_WORDS.has(word)))];
}

/**
 * Recommends bundled catalog entries locally. No credentials, database writes,
 * outbound requests or metered AI calls are needed for this public feature.
 */
export function recommendThemes(input: RecommendationInput): {
  resumo: string;
  recomendacoes: ThemeRecommendation[];
} {
  const terms = getTerms(input);
  const budgetMax = BUDGET_MAX[input.orcamento];

  const ranked = products
    .map((product, index) => {
      const title = normalize(product.title);
      const description = normalize(product.description ?? "");
      const titleMatches = terms.filter((term) => title.includes(term));
      const descriptionMatches = terms.filter((term) => description.includes(term));
      const withinBudget = product.price <= budgetMax;
      const score = titleMatches.length * 6 + descriptionMatches.length + (withinBudget ? 2 : -4);

      return { product, index, score, titleMatches, withinBudget };
    })
    .sort((a, b) => b.score - a.score || b.index - a.index)
    .slice(0, 4);

  const recomendacoes = ranked.map(({ product, titleMatches, withinBudget }) => ({
    id: product.id,
    title: product.title,
    image: product.image,
    motivo: titleMatches.length > 0
      ? `Combina com as preferências informadas e destaca o tema ${product.title}.`
      : withinBudget
        ? "Uma opção do catálogo dentro da faixa escolhida para você comparar."
        : "Uma opção do catálogo para você comparar; consulte o valor pelo WhatsApp.",
  }));

  return {
    resumo: `Selecionamos ${recomendacoes.length} opções do catálogo para ${input.tipoFesta}. A disponibilidade e o valor do tema são confirmados pelo WhatsApp.`,
    recomendacoes,
  };
}
