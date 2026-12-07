// Restaurant-wide settings. Everything here is editable demonstration data.
export const site = {
  name: "AURELLE",
  tagline: "Dining Reimagined.",
  description:
    "AURELLE is a futuristic glasshouse restaurant concept: explore the architecture in 3D, pick dishes from an interactive table, and build an order or booking request.",
  currency: { code: "USD", locale: "en-US" },
  // Demonstration charges: replace with the restaurant's real fees.
  deliveryFeePence: 350,
  taxRate: 0.08, // sales tax added to the food subtotal
  address: ["1 Glasshouse Quay", "New York, NY 10001"],
  phone: "(212) 555-0100",
  email: "hello@aurelle.example",
  eventsEmail: "events@aurelle.example",
  map: { lat: 40.7527, lon: -74.0043 },
  hours: [
    { days: "Monday – Thursday", time: "12:00 – 22:00" },
    { days: "Friday – Saturday", time: "12:00 – 23:30" },
    { days: "Sunday", time: "12:00 – 21:00" },
  ],
  requestTimes: ["12:00", "12:30", "13:00", "13:30", "14:00", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"],
  seating: ["No preference", "Main dining room", "Window table", "Central table", "Garden terrace", "Private dining room"],
} as const;

export function formatPrice(pence: number): string {
  return new Intl.NumberFormat(site.currency.locale, {
    style: "currency",
    currency: site.currency.code,
  }).format(pence / 100);
}
