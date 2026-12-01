/** Стартовый каталог — пишется в Firestore один раз кнопкой «Заполнить БД» */
export const SEED_BRANDS = [
  {
    id: "toyota",
    name: "Toyota",
    country: "Япония",
    models: [
      { id: "camry", name: "Camry", years: "2017–2024", engine: "2.5 / 3.5" },
      { id: "rav4", name: "RAV4", years: "2018–2024", engine: "2.0 / 2.5" },
      { id: "corolla", name: "Corolla", years: "2018–2024", engine: "1.6 / 1.8" },
    ],
  },
  {
    id: "volkswagen",
    name: "Volkswagen",
    country: "Германия",
    models: [
      { id: "golf", name: "Golf", years: "2012–2024", engine: "1.4 TSI / 2.0 TDI" },
      { id: "tiguan", name: "Tiguan", years: "2016–2024", engine: "1.4 / 2.0 TSI" },
      { id: "passat", name: "Passat", years: "2014–2023", engine: "1.8 / 2.0 TSI" },
    ],
  },
  {
    id: "bmw",
    name: "BMW",
    country: "Германия",
    models: [
      { id: "3-series", name: "3 Series", years: "2011–2024", engine: "B48" },
      { id: "x5", name: "X5", years: "2013–2024", engine: "B58 / N57" },
    ],
  },
  {
    id: "hyundai",
    name: "Hyundai",
    country: "Корея",
    models: [
      { id: "solaris", name: "Solaris", years: "2010–2024", engine: "1.4 / 1.6" },
      { id: "tucson", name: "Tucson", years: "2015–2024", engine: "2.0" },
      { id: "creta", name: "Creta", years: "2016–2024", engine: "1.6 / 2.0" },
    ],
  },
  {
    id: "kia",
    name: "Kia",
    country: "Корея",
    models: [
      { id: "rio", name: "Rio", years: "2011–2024", engine: "1.4 / 1.6" },
      { id: "sportage", name: "Sportage", years: "2016–2024", engine: "2.0" },
    ],
  },
  {
    id: "nissan",
    name: "Nissan",
    country: "Япония",
    models: [
      { id: "note-e11", name: "Note E11", years: "2005–2013", engine: "1.4 CR14DE" },
      { id: "qashqai", name: "Qashqai", years: "2013–2024", engine: "1.2 / 2.0" },
      { id: "x-trail", name: "X-Trail", years: "2014–2024", engine: "2.0 / 2.5" },
    ],
  },
  {
    id: "lada",
    name: "Lada",
    country: "Россия",
    models: [
      { id: "granta", name: "Granta", years: "2011–2024", engine: "1.6" },
      { id: "vesta", name: "Vesta", years: "2015–2024", engine: "1.6 / 1.8" },
    ],
  },
  {
    id: "ford",
    name: "Ford",
    country: "США",
    models: [
      { id: "focus", name: "Focus", years: "2011–2018", engine: "1.6 / 2.0" },
      { id: "kuga", name: "Kuga", years: "2012–2024", engine: "1.5 EcoBoost" },
    ],
  },
];
