/**
 * Order tracking and delivery types, mirroring the API's `schemas/tracking.py`.
 *
 * "Order" on the website is a quote request (`RFQ-XXXXXX`) — that is the
 * object the customer is given a reference for and the only one with a
 * lifecycle to show. Once the back office wins the quote it raises a sales
 * order (`BB-YYYY-NNNN`), and the timeline carries on through production and
 * dispatch — see `TrackedOrder`.
 */

export type StageState = "done" | "current" | "upcoming" | "halted";

export interface TrackingStage {
  key: string;
  label: string;
  description: string;
  state: StageState;
  at: string | null;
  /** "quote" for the enquiry steps, "order" once a sales order exists. */
  phase?: "quote" | "order";
}

export type OrderStatus =
  | "confirmed"
  | "in-production"
  | "ready"
  | "dispatched"
  | "delivered"
  | "cancelled";

/** A line on the order — no prices. Only sent to the owning account. */
export interface OrderLine {
  description: string;
  colour: string | null;
  sizes: string | null;
  branding: string | null;
  quantity: number;
}

/**
 * The sales order raised from a won quote. Deliberately carries no amounts,
 * payments, notes or address: `/track` works with a reference alone.
 */
export interface TrackedOrder {
  number: string;
  status: OrderStatus;
  statusLabel: string;
  orderDate: string;
  /** The promised delivery date, only while the order is still on its way. */
  expectedDelivery: string | null;
  dispatchedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  courier: string | null;
  /** The courier's AWB number. */
  trackingNo: string | null;
  /** Filled only for the account that owns the enquiry. */
  lines: OrderLine[] | null;
}

export interface Tracking {
  reference: string;
  status: string;
  statusLabel: string;
  company: string;
  destination: string;
  deadline: string | null;
  totalUnits: number;
  lineCount: number;
  placedAt: string;
  quotedAt: string | null;
  estimatedReadyBy: string | null;
  stages: TrackingStage[];
  /** True only for the account whose email submitted the enquiry. */
  isOwner: boolean;
  /** Present once a sales order has been raised from this quote. */
  order?: TrackedOrder | null;
}

export interface OrderSummary {
  reference: string;
  status: string;
  statusLabel: string;
  company: string;
  destination: string;
  totalUnits: number;
  lineCount: number;
  quotedTotal: number | null;
  placedAt: string;
  /** Present once a sales order has been raised (never with lines here). */
  order?: TrackedOrder | null;
}
