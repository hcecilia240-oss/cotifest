// Datos del negocio: editá acá y se actualiza toda la web.
const CONFIG = {
  nombre: "Cotifest",
  instagram: "cotifest_24",
  whatsapp: "5491153220355",
  direccion: "Álvarez de Toledo 4742, Canning, Buenos Aires B1807BYP",
    referencia: "Cerca de Las Toscas Shopping y Paseo Plaza Canning",
  horarios: [
    ["Lunes a viernes", "9 a 13 hs y 16 a 20 hs"],
    ["Sábados", "10 a 19 hs (de corrido)"],
    ["Domingos", "Cerrado"]
  ],
  // Porcentaje de seña si paga en efectivo (retiro en el local)
  senia: 0.5,
  // Link de pago de Mercado Pago. Si queda vacío, el link se coordina por WhatsApp.
  linkMercadoPago: "",
  // costo: null = a coordinar por WhatsApp. TODO: poner zonas y precios reales
  envios: [
    { zona: "Canning", costo: null },
    { zona: "Monte Grande / Ezeiza", costo: null },
    { zona: "Otras zonas", costo: null }
  ]
};