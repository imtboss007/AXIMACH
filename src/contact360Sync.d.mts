import type { ManufacturingData } from "./manufacturingData";

export type WhatsAppContactInput = {
  id?: unknown;
  lid?: unknown;
  name?: unknown;
  notify?: unknown;
  phone?: unknown;
  phoneNumber?: unknown;
  phone_number?: unknown;
  number?: unknown;
  pn?: unknown;
  senderPn?: unknown;
  participantPn?: unknown;
  remoteJidAlt?: unknown;
  participantAlt?: unknown;
  remoteJid?: unknown;
  jid?: unknown;
};

export type Contact360SyncResult = {
  data: ManufacturingData;
  added: number;
  updated: number;
  linkedToMaster: number;
  unassigned: number;
  withoutNumber: number;
};

export function normalizeWhatsAppPhone(value: unknown): string;
export function getWhatsAppContactPhone(contact: WhatsAppContactInput | null | undefined): string;
export function syncWhatsAppContactsIntoData(
  currentData: ManufacturingData,
  incoming: WhatsAppContactInput[] | null | undefined,
  syncedAt: string,
  makeId: (prefix: string) => string
): Contact360SyncResult;
