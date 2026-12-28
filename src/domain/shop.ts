import { createWhatsAppChannel } from "./whatsapp";

/** The WhatsApp number that gets the orders, with the country code. */
export const shopPhone = "+972595180635";

export const orderChannel = createWhatsAppChannel(shopPhone);
