import type { CartLine, CartSummary } from "./cart";
import { formatPrice } from "./format";
import { variantName } from "./menu";
import { type Customer, handoverLabel, type Order, type OrderChannel } from "./order";

/**
 * WhatsApp takes the direction of a line from its first strong character, so "2 × XL" would run
 * left to right. This invisible right-to-left mark comes first instead.
 */
const rtlMark = "\u200F";

export function createWhatsAppChannel(phone: string): OrderChannel {
  const digits = phone.replace(/\D/g, "");
  return {
    name: "واتساب",
    orderUrl: (order) => `https://wa.me/${digits}?text=${encodeText(orderMessage(order))}`,
  };
}

function orderMessage({ customer, summary }: Order): string {
  const header = [
    bold("طلب جديد من Villanova"),
    plain(`الاسم: ${customer.name.trim().replace(/\s+/g, " ")}`),
    plain(`طريقة الاستلام: ${handoverLabel(customer.handover)}`),
  ];
  const blocks = [
    header,
    ...groupBySection(summary.lines).map(sectionBlock),
    [bold(`المجموع: ${totalText(summary)}`)],
    notesBlock(customer),
  ];
  return blocks
    .filter((block) => block.length > 0)
    .map((block) => block.join("\n"))
    .join("\n\n");
}

function sectionBlock({ title, lines }: SectionGroup): string[] {
  return [bold(title), ...lines.map((line) => plain(lineText(line)))];
}

function lineText({ product, variant, quantity }: CartLine): string {
  const item = `${quantity} × ${isolateLatin(variantName(product, variant))}`;
  return variant.price === null
    ? `${item} (${formatPrice(null)})`
    : `${item} = ${formatPrice(variant.price * quantity)}`;
}

function totalText({ total, hasUnpriced }: CartSummary): string {
  if (!hasUnpriced) return formatPrice(total);
  if (total === 0) return formatPrice(null);
  return `${formatPrice(total)} + أصناف ${formatPrice(null)}`;
}

function notesBlock({ notes }: Customer): string[] {
  const text = notes.trim();
  if (text === "") return [];
  return `ملاحظات: ${text}`.split(/\r\n|\r|\n/).map((line) => plain(line.trim()));
}

interface SectionGroup {
  readonly title: string;
  readonly lines: CartLine[];
}

/** Groups by id, since two sections share a title. */
function groupBySection(lines: readonly CartLine[]): SectionGroup[] {
  const groups = new Map<string, SectionGroup>();
  for (const line of lines) {
    const { id, title } = line.section;
    const group = groups.get(id) ?? { title, lines: [] };
    group.lines.push(line);
    groups.set(id, group);
  }
  return [...groups.values()];
}

/** Keeps a Latin name apart from the numbers around it, which would trade places otherwise. */
function isolateLatin(name: string): string {
  return /\p{Script=Latin}/u.test(name) ? `\u2068${name}\u2069` : name;
}

function plain(text: string): string {
  return text === "" ? "" : rtlMark + text;
}

/** The mark goes inside: WhatsApp needs the asterisk at the start of the line. */
function bold(text: string): string {
  return `*${rtlMark}${text}*`;
}

/** Replaces half emoji, such as a length limit can leave behind, which encodeURIComponent throws on. */
function encodeText(text: string): string {
  return encodeURIComponent(text.replace(/\p{Surrogate}/gu, "\uFFFD"));
}
