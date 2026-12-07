/**
 * Services removed on Vala's instruction (2026-12-06). Their URLs redirect (next.config.ts)
 * and the seed unpublishes them in existing databases.
 */
export const retiredServiceSlugs: Record<string, string> = {
  "app-membrane-waterproofing": "/services/terrace-waterproofing",
  "roof-leakage-treatment": "/services/metal-cement-sheet-roof-waterproofing",
  "bathroom-waterproofing": "/services",
  // Removed 2026-12-07; Thermal Coating covers roof heat reduction.
  "heat-proofing-thermal-coating": "/services/thermal-coating",
};
