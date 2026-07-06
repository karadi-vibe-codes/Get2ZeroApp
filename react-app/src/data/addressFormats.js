// ---------------------------------------------------------------------------
// addressFormats.js
//
// Simplified, proof-of-concept address layouts by country. Real postal
// systems have far more nuance than this file captures — this groups
// countries into a handful of common patterns (field order + labels) so
// the form visibly adapts to the country you pick, not a certified,
// exhaustive implementation of every country's actual postal standard.
// Treat this as a reasonable starting point to refine later, not a
// finished spec.
// ---------------------------------------------------------------------------

// Each layout is an ordered list of fields the form renders top to bottom.
// `id` becomes the input's id/name; `label` is what the user sees.
const LAYOUTS = {
  us: [
    { id: "street", label: "Street address" },
    { id: "city", label: "City" },
    { id: "region", label: "State" },
    { id: "postalCode", label: "ZIP code" },
  ],
  ca: [
    { id: "street", label: "Street address" },
    { id: "city", label: "City" },
    { id: "region", label: "Province" },
    { id: "postalCode", label: "Postal code" },
  ],
  uk: [
    { id: "street", label: "Street address" },
    { id: "city", label: "Town/City" },
    { id: "region", label: "County" },
    { id: "postalCode", label: "Postcode" },
  ],
  au: [
    { id: "street", label: "Street address" },
    { id: "city", label: "Suburb" },
    { id: "region", label: "State/Territory" },
    { id: "postalCode", label: "Postcode" },
  ],
  southAsia: [
    { id: "street", label: "Street address" },
    { id: "city", label: "City" },
    { id: "region", label: "State/Province" },
    { id: "postalCode", label: "PIN/Postal code" },
  ],
  // Most of continental Europe: no "state" field, postal code before city.
  euNoState: [
    { id: "street", label: "Street address" },
    { id: "postalCode", label: "Postal code" },
    { id: "city", label: "City" },
  ],
  // Japan/China/South Korea/Taiwan commonly order largest-to-smallest.
  reversedEastAsia: [
    { id: "postalCode", label: "Postal code" },
    { id: "region", label: "Province/Prefecture" },
    { id: "city", label: "City" },
    { id: "street", label: "Street address" },
  ],
  // Fallback for every country not explicitly mapped below.
  default: [
    { id: "street", label: "Street address" },
    { id: "city", label: "City" },
    { id: "region", label: "State/Region" },
    { id: "postalCode", label: "Postal code" },
  ],
};

const COUNTRY_LAYOUT_OVERRIDES = {
  "United States": "us",
  Canada: "ca",
  "United Kingdom": "uk",
  Australia: "au",
  "New Zealand": "au",
  India: "southAsia",
  Pakistan: "southAsia",
  Bangladesh: "southAsia",
  Nepal: "southAsia",
  "Sri Lanka": "southAsia",
  Bhutan: "southAsia",
  Myanmar: "southAsia",
  Japan: "reversedEastAsia",
  China: "reversedEastAsia",
  "South Korea": "reversedEastAsia",
  Taiwan: "reversedEastAsia",
  Albania: "euNoState",
  Andorra: "euNoState",
  Austria: "euNoState",
  Belarus: "euNoState",
  Belgium: "euNoState",
  "Bosnia and Herzegovina": "euNoState",
  Bulgaria: "euNoState",
  Croatia: "euNoState",
  Cyprus: "euNoState",
  "Czech Republic": "euNoState",
  Denmark: "euNoState",
  Estonia: "euNoState",
  Finland: "euNoState",
  France: "euNoState",
  Germany: "euNoState",
  Greece: "euNoState",
  Hungary: "euNoState",
  Iceland: "euNoState",
  Ireland: "euNoState",
  Italy: "euNoState",
  Kosovo: "euNoState",
  Latvia: "euNoState",
  Liechtenstein: "euNoState",
  Lithuania: "euNoState",
  Luxembourg: "euNoState",
  Malta: "euNoState",
  Moldova: "euNoState",
  Monaco: "euNoState",
  Montenegro: "euNoState",
  Netherlands: "euNoState",
  "North Macedonia": "euNoState",
  Norway: "euNoState",
  Poland: "euNoState",
  Portugal: "euNoState",
  Romania: "euNoState",
  "San Marino": "euNoState",
  Serbia: "euNoState",
  Slovakia: "euNoState",
  Slovenia: "euNoState",
  Spain: "euNoState",
  Sweden: "euNoState",
  Switzerland: "euNoState",
  Ukraine: "euNoState",
  "Vatican City": "euNoState",
};

export function getAddressLayout(countryName) {
  const key = COUNTRY_LAYOUT_OVERRIDES[countryName];
  return LAYOUTS[key] || LAYOUTS.default;
}
