import { RESTAURANT_CONFIG } from "../data/menuData";

export function generateWhatsAppOrderUrl({ cart, tableNo, customerNote }) {
  const { name, whatsappNumber, currency } = RESTAURANT_CONFIG;

  const lines = [
    `*NEW ORDER - ${name}*`,
    `*Table:* ${tableNo || "Counter / Takeaway"}`,
    `------------------------`,
  ];

  let total = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.qty;
    total += itemTotal;
    lines.push(
      `${index + 1}. ${item.name} x ${item.qty} = ${currency}${itemTotal}`
    );
  });

  lines.push(`------------------------`);
  lines.push(`*Total Amount: ${currency}${total}*`);

  if (customerNote.trim()) {
    lines.push(`*Note:* ${customerNote.trim()}`);
  }

  lines.push(`\nPlease confirm my order.`);

  const encodedMessage = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
}