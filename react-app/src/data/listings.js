// ---------------------------------------------------------------------------
// listings.js
//
// Fictional/mock listing data for the demo. Addresses, prices, broker names
// are all invented placeholders — not real properties. Photos are real,
// free-to-use stock photos of houses from Unsplash (not photos of these
// specific fictional addresses, obviously) — picked so the cards at least
// *look* like actual homes instead of random unrelated stock photography.
// Swap this whole file for a real API call once you have a backend for
// listings specifically (separate from the user-accounts backend).
// ---------------------------------------------------------------------------

export const LISTINGS = [
  {
    id: 1,
    price: 499000,
    beds: 4,
    baths: 3,
    sqft: 1850,
    type: "Townhouse",
    address: "363 Nolan St SW",
    city: "Rivergate",
    state: "DC",
    zip: "20024",
    broker: "Heritage & Co. Realty",
    offer: "swap",
    tag: "Proper foyer entry",
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600&fit=crop&auto=format",
    lat: 38.876,
    lng: -77.012,
  },
  {
    id: 2,
    price: 599900,
    beds: 3,
    baths: 2,
    sqft: 1895,
    type: "Townhouse",
    address: "103 Mason Dr #1",
    city: "Claybourne",
    state: "VA",
    zip: "22203",
    broker: "Bluepoint Realty Group",
    offer: "rent",
    tag: "Price cut: $25,000 (7/5)",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&h=600&fit=crop&auto=format",
    lat: 38.881,
    lng: -77.104,
  },
  {
    id: 3,
    price: 525000,
    beds: 3,
    baths: 3,
    sqft: 1868,
    type: "Townhouse",
    address: "5128 Kansas Ave NW",
    city: "Rivergate",
    state: "DC",
    zip: "20011",
    broker: "Summit & Co. Realty",
    offer: "both",
    tag: "54 days on market",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop&auto=format",
    lat: 38.951,
    lng: -77.028,
  },
  {
    id: 4,
    price: 715000,
    beds: 4,
    baths: 3,
    sqft: 2210,
    type: "Single family home",
    address: "88 Falls Church Rd",
    city: "Claybourne",
    state: "VA",
    zip: "22046",
    broker: "Northgate Properties",
    offer: "swap",
    tag: "New",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&h=600&fit=crop&auto=format",
    lat: 38.884,
    lng: -77.171,
  },
  {
    id: 5,
    price: 1300000,
    beds: 5,
    baths: 4,
    sqft: 3400,
    type: "Single family home",
    address: "14 McLean Overlook Ct",
    city: "McLean",
    state: "VA",
    zip: "22101",
    broker: "Northgate Properties",
    offer: "rent",
    tag: "New",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop&auto=format",
    lat: 38.934,
    lng: -77.178,
  },
  {
    id: 6,
    price: 380000,
    beds: 2,
    baths: 2,
    sqft: 1120,
    type: "Condo",
    address: "410 Navy Yard Loop",
    city: "Rivergate",
    state: "DC",
    zip: "20003",
    broker: "Bluepoint Realty Group",
    offer: "both",
    tag: "New",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop&auto=format",
    lat: 38.876,
    lng: -76.996,
  },
];

export function formatPrice(n) {
  return "$" + n.toLocaleString("en-US");
}

// Purely decorative pins scattered over the map placeholder so it *looks*
// busy like a real map full of listings. Positions are hand-picked
// percentages, not tied to LISTINGS — swap for real marker coordinates once
// Google Maps is wired up.
export const DECORATIVE_MAP_PINS = [
  { top: "8%", left: "16%", label: "New" },
  { top: "12%", left: "52%", label: "525K" },
  { top: "15%", left: "80%", label: "New" },
  { top: "24%", left: "10%", label: null },
  { top: "27%", left: "34%", label: null },
  { top: "33%", left: "62%", label: "14.0M" },
  { top: "38%", left: "6%", label: "590K" },
  { top: "40%", left: "44%", label: null },
  { top: "47%", left: "70%", label: "380K" },
  { top: "50%", left: "22%", label: "New" },
  { top: "55%", left: "48%", label: "1.30M" },
  { top: "58%", left: "12%", label: null },
  { top: "62%", left: "18%", label: "699K" },
  { top: "66%", left: "40%", label: "600K" },
  { top: "70%", left: "60%", label: "New" },
  { top: "74%", left: "28%", label: "1.27M" },
  { top: "78%", left: "52%", label: "New" },
  { top: "82%", left: "68%", label: "499K" },
  { top: "86%", left: "34%", label: null },
  { top: "90%", left: "20%", label: null },
];
