import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { BUSINESS, whatsappUrl } from "./business";

describe("dados oficiais confirmados", () => {
  it("usa o destino de WhatsApp solicitado", () => {
    assert.equal(whatsappUrl(), "https://wa.me/556281695886");
  });
  it("mantém a mensagem preenchida ao abrir a conversa", () => {
    const message = "• 2x Ursinho Pooh\n• 1x Fundo do Mar";
    const url = new URL(whatsappUrl(message));
    assert.equal(url.pathname, "/556281695886");
    assert.equal(url.searchParams.get("text"), message);
  });
  it("define o preço inicial de 125 reais", () => {
    assert.equal(BUSINESS.startingPrice, 125);
  });
  it("define sinal de 50 por cento", () => {
    assert.equal(BUSINESS.depositPercent, 50);
  });
  it("atende todos os dias das 13 horas à meia-noite", () => {
    assert.equal(BUSINESS.opens, "13:00");
    assert.equal(BUSINESS.closes, "00:00");
    assert.deepEqual([...BUSINESS.days], ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
  });
  it("registra 22 avaliações reais no Google", () => {
    assert.equal(BUSINESS.googleReviewCount, 22);
  });
  it("mantém o telefone de atendimento informado", () => {
    assert.equal(BUSINESS.telephone, "+55 62 98169-5886");
  });
  it("usa endereço 111 com referência e sem CEP", () => {
    assert.equal(BUSINESS.address, "Rua 35, nº 111, São Cristóvão, Goianésia – GO, entre a Rua 40 e a Avenida Contorno");
  });
  it("usa o Instagram oficial", () => {
    assert.equal(BUSINESS.instagram, "https://www.instagram.com/Jacque_pegue_monte/");
  });
});