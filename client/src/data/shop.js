// Shop details shown on the site. Replace the placeholders with the real data.
export const SHOP = {
  name: 'AMS Autodijelovi',
  phone: '+387 61 000 000', // TODO: real phone number
  email: 'info@ams-autodijelovi.ba', // TODO: real email
  address: 'Ulica i broj, 71000 Sarajevo', // TODO: real address
  hours: [
    ['Ponedjeljak – Petak', '08:00 – 17:00'],
    ['Subota', '08:00 – 14:00'],
    ['Nedjelja', 'Zatvoreno'],
  ],
  // digits only, with country code, e.g. 38761000000 (set VITE_WHATSAPP in client/.env)
  whatsapp: import.meta.env.VITE_WHATSAPP || '',
  // Viber number, digits only with country code; uses the WhatsApp number if not set
  viber: import.meta.env.VITE_VIBER || import.meta.env.VITE_WHATSAPP || '',
};

// link that opens WhatsApp with a ready message; falls back to the contact page
export const waLink = text =>
  SHOP.whatsapp
    ? `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`
    : '#/kontakt';

export const telLink = 'tel:' + SHOP.phone.replace(/[^\d+]/g, '');

// opens a Viber chat with the shop (Viber can't pre-fill the message, so we copy it first)
export const viberLink = SHOP.viber ? `viber://chat?number=%2B${SHOP.viber}` : '';
