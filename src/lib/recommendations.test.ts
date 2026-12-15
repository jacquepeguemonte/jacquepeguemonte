import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import products from "@/data/products.json";
import { recommendThemes } from "./recommendations";

const baseInput = {
  tipoFesta: "aniversário infantil",
  orcamento: "200-400",
} as const;

describe("recomendações locais do catálogo", () => {
  it("prioriza o personagem informado sem usar serviços externos", () => {
    const result = recommendThemes({ ...baseInput, tipoFesta: "Homem-Aranha" });

    assert.equal(result.recomendacoes.length, 4);
    assert.match(result.recomendacoes[0]?.title ?? "", /Homem Aranha/);
  });

  it("considera as cores informadas nas preferências", () => {
    const result = recommendThemes({ ...baseInput, detalhes: "rosa e dourado" });

    assert.equal(result.recomendacoes.some((item) => /rosa/i.test(item.title)), true);
  });

  it("retorna somente temas reais, únicos e com foto", () => {
    const result = recommendThemes(baseInput);
    const ids = result.recomendacoes.map((item) => item.id);

    assert.equal(new Set(ids).size, ids.length);
    for (const item of result.recomendacoes) {
      assert.equal(products.some((product) => product.id === item.id && product.image === item.image), true);
    }
  });

  it("a mesma consulta produz o mesmo resultado", () => {
    assert.deepEqual(recommendThemes(baseInput), recommendThemes(baseInput));
  });
});
