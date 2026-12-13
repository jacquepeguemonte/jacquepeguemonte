export const BUSINESS = {
  name: "Jacque Pegue & Monte",
  address: "Rua 35, nº 111, São Cristóvão, Goianésia – GO, entre a Rua 40 e a Avenida Contorno",
  whatsapp: "556281695886",
  phone: "(62) 98169-5886",
  telephone: "+55 62 98169-5886",
  hours: "Atendimento: segunda a domingo, das 13:00 às 00:00.",
  opens: "13:00",
  closes: "00:00",
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  startingPrice: 125,
  depositPercent: 50,
  googleReviewCount: 22,
  instagram: "https://www.instagram.com/Jacque_pegue_monte/",
  title: "Jacque Pegue & Monte | Kits Pegue e Monte em Goianésia – GO",
  description: "Aluguel de kits de decoração Pegue e Monte em Goianésia – GO. Mais de 100 temas, kits a partir de R$ 125,00. Não achou seu tema? Encomende sem custo adicional pelo WhatsApp (62) 98169-5886.",
} as const;

export const PRICE_NOTICE = "Kits a partir de R$ 125,00 · Balões não inclusos. Consulte disponibilidade e o valor do seu tema pelo WhatsApp.";
export const THEME_REQUEST = "Não encontrou o que procura? Envie a referência pelo WhatsApp que fazemos a compra do tema sem custo adicional.";
export const RESERVATION_NOTICE = "A reserva é confirmada com sinal de 50% via PIX; o restante é pago na retirada.";

export function whatsappUrl(message?: string) {
  const base = `https://wa.me/${BUSINESS.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}