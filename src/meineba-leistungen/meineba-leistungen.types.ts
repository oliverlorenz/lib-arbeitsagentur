export type LeistungGrant = {
  id: string;
  type: string;
  dailyRateCents?: number;
  validFrom: string;
  validUntil?: string;
};

export type LeistungPayment = {
  id: string;
  amountCents: number;
  paidOn: string;
  periodStart?: string;
  periodEnd?: string;
};

export type Leistungen = {
  grants: LeistungGrant[];
  payments: LeistungPayment[];
};

/**
 * Endpoint for the "Meine BA" Leistungen backend. Undocumented API per
 * #25 — this library does not hardcode or guess it; the caller supplies
 * a verified value, the same way #20-#24 do.
 */
export type MeineBaLeistungenConfig = {
  endpoint: string;
};
