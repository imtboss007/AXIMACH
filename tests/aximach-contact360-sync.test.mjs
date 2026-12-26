import assert from "node:assert/strict";
import test from "node:test";
import { syncWhatsAppContactsIntoData, getWhatsAppContactPhone } from "../src/contact360Sync.mjs";

const base = () => ({
  companies: [{ id: "co-1", name: "AXIMACH", contactPerson: "Ravi Kumar", phone: "+91 9876543210", email: "ravi@aximach.example", address: "Bengaluru" }],
  customers: [{ id: "customer-1", legalName: "Buyer Industries Pvt Ltd", displayName: "Buyer Industries", primaryContact: "Anita Rao", phone: "+91 9123456780", email: "anita@buyer.example" }],
  vendors: [{ id: "vendor-1", company: "Precision Works", contact: "Mohan", role: "Owner", phone: "+91 9988776655", whatsappNumber: "+91 9988776655", additionalPhones: [], email: "mohan@vendor.example", address: "Peenya", sourceContactId: "", whatsappSyncedAt: "" }],
  contactProfiles: []
});
const idFactory = (() => { let n = 0; return prefix => prefix + "-test-" + (++n); })();

test("imports unmatched WhatsApp people into Contact 360, never as invented vendors", () => {
  const current = base();
  const result = syncWhatsAppContactsIntoData(current, [{ id: "123456789@s.whatsapp.net", name: "Unknown Person" }], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.added, 1);
  assert.equal(result.unassigned, 1);
  assert.equal(result.data.vendors.length, 1);
  assert.equal(result.data.contactProfiles.length, 1);
  assert.equal(result.data.contactProfiles[0].linkedType, "unassigned");
  assert.equal(result.data.contactProfiles[0].linkedId, "");
  assert.equal(result.data.contactProfiles[0].phone, "123456789");
});

test("links a WhatsApp contact to an existing company, customer or vendor only when the phone match is unambiguous", () => {
  const current = base();
  const result = syncWhatsAppContactsIntoData(current, [
    { id: "ravi@s.whatsapp.net", name: "Ravi", phone: "+91 9876543210" },
    { id: "anita@s.whatsapp.net", name: "Anita", phone: "+91 9123456780" },
    { id: "mohan@s.whatsapp.net", name: "Mohan", phone: "+91 9988776655" }
  ], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.added, 3);
  assert.equal(result.linkedToMaster, 3);
  assert.deepEqual(result.data.contactProfiles.map(row => row.linkedType).sort(), ["company", "customer", "vendor"]);
  assert.equal(result.data.contactProfiles.find(row => row.linkedType === "customer").linkedId, "customer-1");
  assert.equal(result.data.vendors.length, 1);
});

test("repeated sync is idempotent by WhatsApp identity and refreshes the same Contact 360 row", () => {
  const current = base();
  const first = syncWhatsAppContactsIntoData(current, [{ id: "contact-1", name: "WhatsApp Name", phone: "919111111111" }], "2026-12-25T10:00:00.000Z", idFactory);
  const second = syncWhatsAppContactsIntoData(first.data, [{ id: "contact-1", name: "Updated Name", phone: "919111111111" }], "2026-12-25T11:00:00.000Z", idFactory);
  assert.equal(first.data.contactProfiles.length, 1);
  assert.equal(second.data.contactProfiles.length, 1);
  assert.equal(second.added, 0);
  assert.equal(second.updated, 1);
  assert.equal(second.data.contactProfiles[0].sourceContactId, "contact-1");
  assert.equal(second.data.contactProfiles[0].whatsappSyncedAt, "2026-12-25T11:00:00.000Z");
});

test("unassigned LID contacts remain visibly unnumbered without fabricated telephone numbers", () => {
  const current = base();
  const result = syncWhatsAppContactsIntoData(current, [{ id: "opaque-user@lid", lid: "opaque-user@lid", name: "Private Contact" }], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.added, 1);
  assert.equal(result.withoutNumber, 1);
  assert.equal(result.data.contactProfiles[0].phone, "");
  assert.equal(result.data.contactProfiles[0].whatsapp, "");
  assert.equal(result.data.contactProfiles[0].linkedType, "unassigned");
  assert.equal(getWhatsAppContactPhone({ id: "opaque-user@lid", lid: "opaque-user@lid" }), "");
});

test("ambiguous shared numbers are kept unassigned instead of attaching to an arbitrary account", () => {
  const current = base();
  current.vendors.push({ ...current.vendors[0], id: "vendor-2", company: "Other Precision", contact: "Ravi", sourceContactId: "" });
  const result = syncWhatsAppContactsIntoData(current, [{ id: "shared@s.whatsapp.net", name: "Shared Contact", phone: "+91 9988776655" }], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.data.contactProfiles[0].linkedType, "unassigned");
  assert.equal(result.data.contactProfiles[0].linkedId, "");
  assert.equal(result.data.vendors.length, 2);
});

test("existing manually assigned contact identity is preserved when WhatsApp details refresh", () => {
  const current = base();
  current.contactProfiles.push({
    id: "manual-1", linkedType: "vendor", linkedId: "vendor-1", name: "Mohan (Accounts)",
    role: "Accounts", phone: "919988776655", whatsapp: "919988776655", additionalPhones: [],
    email: "accounts@vendor.example", address: "", followUpDate: "", history: "Existing notes",
    sourceContactId: "contact-1", createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
  });
  const result = syncWhatsAppContactsIntoData(current, [{ id: "contact-1", name: "Mohan", phone: "919988776655" }], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.data.contactProfiles.length, 1);
  assert.equal(result.data.contactProfiles[0].name, "Mohan (Accounts)");
  assert.equal(result.data.contactProfiles[0].role, "Accounts");
  assert.equal(result.data.contactProfiles[0].history, "Existing notes");
  assert.equal(result.data.contactProfiles[0].linkedType, "vendor");
});


test("legacy WhatsApp vendor identities are linked without guessing a phone number", () => {
  const current = base();
  current.vendors[0].phone = "";
  current.vendors[0].whatsappNumber = "";
  current.vendors[0].sourceContactId = "opaque-user@lid";
  const result = syncWhatsAppContactsIntoData(current, [{ id: "opaque-user@lid", lid: "opaque-user@lid", name: "Mohan" }], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.added, 1);
  assert.equal(result.linkedToMaster, 1);
  assert.equal(result.data.vendors.length, 1);
  assert.equal(result.data.contactProfiles[0].id, "vendor:vendor-1");
  assert.equal(result.data.contactProfiles[0].linkedType, "vendor");
  assert.equal(result.data.contactProfiles[0].phone, "");
});

test("unchanged linked-device polling does not rewrite a contact every poll", () => {
  const current = base();
  const first = syncWhatsAppContactsIntoData(current, [{ id: "stable-contact", name: "Stable Person", phone: "919111111111" }], "2026-12-25T10:00:00.000Z", idFactory);
  const second = syncWhatsAppContactsIntoData(first.data, [{ id: "stable-contact", name: "Stable Person", phone: "919111111111" }], "2026-12-25T10:00:03.000Z", idFactory);
  assert.equal(second.updated, 0);
  assert.equal(second.added, 0);
  assert.equal(second.data.contactProfiles[0].whatsappSyncedAt, "2026-12-25T10:00:00.000Z");
  assert.equal(second.data.contactProfiles[0].updatedAt, "2026-12-25T10:00:00.000Z");
});

test("archived Contact 360 profiles are not recreated by the next WhatsApp poll", () => {
  const current = base();
  current.contactProfiles.push({
    id: "archived-contact", linkedType: "unassigned", linkedId: "", name: "Do not restore",
    role: "WhatsApp contact", phone: "919111111111", whatsapp: "919111111111",
    additionalPhones: [], email: "", address: "", followUpDate: "", history: "",
    sourceContactId: "archived-wa-id", createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z", deletedAt: "2026-12-02T00:00:00.000Z"
  });
  const result = syncWhatsAppContactsIntoData(current, [{ id: "archived-wa-id", name: "Do not restore", phone: "919111111111" }], "2026-12-25T10:00:00.000Z", idFactory);
  assert.equal(result.added, 0);
  assert.equal(result.updated, 0);
  assert.equal(result.data.contactProfiles.length, 1);
  assert.ok(result.data.contactProfiles[0].deletedAt);
});
