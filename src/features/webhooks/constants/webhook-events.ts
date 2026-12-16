export const WEBHOOK_EVENT_NAMES = [
  "escrow.initialized",
  "escrow.funded",
  "escrow.deposited",
  "escrow.updated",
  "escrow.milestone_status_changed",
  "escrow.milestone_approved",
  "escrow.milestones_managed",
  "escrow.released",
  "escrow.disputed",
  "escrow.dispute_resolved",
  "escrow.ttl_extended",
  "escrow.withdrawn",
] as const;

export type WebhookEventName = (typeof WEBHOOK_EVENT_NAMES)[number];

export type WebhookEventDefinition = {
  name: WebhookEventName;
  label: string;
  description: string;
};

export const WEBHOOK_EVENTS: readonly WebhookEventDefinition[] = [
  {
    name: "escrow.initialized",
    label: "Initialized",
    description: "An escrow was created on-chain.",
  },
  {
    name: "escrow.funded",
    label: "Funded",
    description: "The contract reported that the escrow was funded.",
  },
  {
    name: "escrow.deposited",
    label: "Deposited",
    description: "Tokens of the escrow asset arrived.",
  },
  {
    name: "escrow.updated",
    label: "Updated",
    description: "Escrow properties changed.",
  },
  {
    name: "escrow.milestone_status_changed",
    label: "Milestone status changed",
    description: "A milestone status was updated.",
  },
  {
    name: "escrow.milestone_approved",
    label: "Milestone approved",
    description: "A milestone was approved.",
  },
  {
    name: "escrow.milestones_managed",
    label: "Milestones managed",
    description: "Milestones were added or removed (v2 contracts).",
  },
  {
    name: "escrow.released",
    label: "Released",
    description: "Funds were released.",
  },
  {
    name: "escrow.disputed",
    label: "Disputed",
    description: "A dispute was opened.",
  },
  {
    name: "escrow.dispute_resolved",
    label: "Dispute resolved",
    description: "A dispute was resolved.",
  },
  {
    name: "escrow.ttl_extended",
    label: "TTL extended",
    description: "The contract TTL was extended.",
  },
  {
    name: "escrow.withdrawn",
    label: "Withdrawn",
    description: "Remaining funds were withdrawn.",
  },
];

export function isWebhookEventName(value: string): value is WebhookEventName {
  return (WEBHOOK_EVENT_NAMES as readonly string[]).includes(value);
}
