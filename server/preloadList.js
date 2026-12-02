// Which cars to preload, most important first. Edit freely.
//  make:   the names this make may have in the catalog (any of them matches; č/š/ë don't matter)
//  models: model names, most popular first. "GOLF" matches every Golf generation
//          (GOLF IV, GOLF V, GOLF PLUS...). Use "A|B" when a model has two spellings.
// Models that ended before MIN_YEAR are skipped.
export const MIN_YEAR = 1998;

export const PRELOAD = [
  { make: ['VW', 'VOLKSWAGEN'], models: ['GOLF', 'PASSAT', 'POLO', 'CADDY', 'TOURAN', 'TIGUAN', 'JETTA', 'TRANSPORTER', 'SHARAN', 'BORA', 'T-ROC'] },
  { make: ['SKODA'], models: ['OCTAVIA', 'FABIA', 'SUPERB', 'RAPID', 'KODIAQ', 'KAROQ', 'ROOMSTER', 'SCALA'] },
  { make: ['OPEL'], models: ['ASTRA', 'CORSA', 'VECTRA', 'INSIGNIA', 'ZAFIRA', 'MERIVA', 'MOKKA', 'COMBO', 'VIVARO'] },
  { make: ['AUDI'], models: ['A4', 'A3', 'A6', 'Q5', 'Q7', 'A5', 'Q3', 'A8'] },
  { make: ['MERCEDES-BENZ', 'MERCEDES'], models: ['C-CLASS|C-KLASA|C-KLASSE', 'E-CLASS|E-KLASA|E-KLASSE', 'A-CLASS|A-KLASA|A-KLASSE', 'B-CLASS|B-KLASA|B-KLASSE', 'SPRINTER', 'VITO', 'ML-CLASS|M-CLASS|M-KLASA|M-KLASSE', 'CLA', 'GLC'] },
  { make: ['BMW'], models: ['3', '5', '1', 'X5', 'X3', 'X1'] },
  { make: ['RENAULT'], models: ['CLIO', 'MEGANE', 'SCENIC', 'KANGOO', 'LAGUNA', 'CAPTUR', 'TRAFIC', 'KADJAR', 'TWINGO'] },
  { make: ['PEUGEOT'], models: ['206', '207', '307', '308', '208', '3008', '407', 'PARTNER', '2008', '508'] },
  { make: ['CITROEN'], models: ['C3', 'C4', 'BERLINGO', 'C5', 'XSARA', 'C-ELYSEE', 'JUMPY'] },
  { make: ['FIAT'], models: ['PUNTO|GRANDE PUNTO', 'DOBLO', 'STILO', 'BRAVO', 'PANDA', 'TIPO', '500', 'MULTIPLA'] },
  { make: ['FORD'], models: ['FOCUS', 'FIESTA', 'MONDEO', 'C-MAX', 'TRANSIT', 'KUGA', 'FUSION'] },
  { make: ['SEAT'], models: ['LEON', 'IBIZA', 'TOLEDO', 'ALTEA', 'CORDOBA', 'ATECA', 'ARONA'] },
  { make: ['DACIA'], models: ['LOGAN', 'SANDERO', 'DUSTER', 'LODGY', 'DOKKER'] },
  { make: ['TOYOTA'], models: ['COROLLA', 'YARIS', 'AURIS', 'RAV 4|RAV4', 'AVENSIS', 'C-HR', 'HILUX'] },
  { make: ['HYUNDAI'], models: ['I30', 'TUCSON', 'IX35', 'I20', 'ACCENT', 'SANTA FE', 'GETZ', 'I10'] },
  { make: ['KIA'], models: ["CEED|CEE'D", 'SPORTAGE', 'RIO', 'PICANTO', 'SORENTO', 'VENGA'] },
  { make: ['NISSAN'], models: ['QASHQAI', 'MICRA', 'JUKE', 'NOTE', 'X-TRAIL', 'PRIMERA', 'ALMERA'] },
  { make: ['MAZDA'], models: ['3', '6', 'CX-5', '2', 'CX-3'] },
  { make: ['ALFA ROMEO'], models: ['147', '156', '159', 'GIULIETTA', 'MITO'] },
  { make: ['VOLVO'], models: ['XC60', 'XC90', 'V40', 'S60', 'V70', 'V60'] },
  { make: ['SUZUKI'], models: ['VITARA|GRAND VITARA', 'SWIFT', 'SX4', 'JIMNY', 'IGNIS'] },
  { make: ['HONDA'], models: ['CIVIC', 'CR-V', 'ACCORD', 'JAZZ'] },
  { make: ['MITSUBISHI'], models: ['LANCER', 'OUTLANDER', 'ASX', 'PAJERO', 'COLT'] },
  { make: ['CHEVROLET'], models: ['AVEO', 'CRUZE', 'SPARK', 'LACETTI'] },
];
