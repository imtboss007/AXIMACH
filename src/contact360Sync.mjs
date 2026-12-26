const clean = value => String(value ?? "").trim();

export function normalizeWhatsAppPhone(value) {
  const raw = clean(value);
  if (!raw || /@(lid|g\.us|broadcast)(?:$|[.:])/i.test(raw)) return "";
  const digits = raw.split("@")[0].split(":")[0].replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : "";
}

export function getWhatsAppContactPhone(contact) {
  const candidates = [
    contact?.phone, contact?.phoneNumber, contact?.phone_number, contact?.number,
    contact?.pn, contact?.senderPn, contact?.participantPn, contact?.remoteJidAlt,
    contact?.participantAlt, contact?.remoteJid, contact?.jid, contact?.id
  ];
  for (const candidate of candidates) {
    const phone = normalizeWhatsAppPhone(candidate);
    if (phone) return phone;
  }
  return "";
}

function identityKeys(contact) {
  return [...new Set([clean(contact?.lid), clean(contact?.id)].filter(Boolean))];
}

function phonesFor(record) {
  return [record?.phone, record?.whatsapp, ...(record?.additionalPhones || [])]
    .map(normalizeWhatsAppPhone).filter(Boolean);
}

function masterMatchesByPhone(data, phone, identityKeys = []) {
  if (!phone && !identityKeys.length) return [];
  const matches = [];
  for (const row of data.companies || []) {
    if (phone && !row.deletedAt && normalizeWhatsAppPhone(row.phone) === phone && row.contactPerson?.trim()) {
      matches.push({ linkedType: "company", linkedId: row.id, name: row.contactPerson.trim(), role: "Company contact", email: row.email || "", address: row.address || "", phone: row.phone || "" });
    }
  }
  for (const row of data.customers || []) {
    if (phone && !row.deletedAt && normalizeWhatsAppPhone(row.phone) === phone && (row.primaryContact?.trim() || row.displayName || row.legalName)) {
      matches.push({ linkedType: "customer", linkedId: row.id, name: row.primaryContact?.trim() || row.displayName || row.legalName, role: "Customer contact", email: row.email || "", address: row.shippingAddress || row.billingAddress || "", phone: row.phone || "" });
    }
  }
  for (const row of data.vendors || []) {
    if (row.deletedAt) continue;
    const vendorPhones = [row.phone, row.whatsappNumber, ...(row.additionalPhones || [])].map(normalizeWhatsAppPhone);
    const identityMatch = Boolean(row.sourceContactId && identityKeys.includes(clean(row.sourceContactId)));
    if ((identityMatch || (phone && vendorPhones.includes(phone))) && (row.contact?.trim() || row.company)) {
      matches.push({ linkedType: "vendor", linkedId: row.id, name: row.contact?.trim() || row.company, role: row.role || "Vendor contact", email: row.email || "", address: row.address || "", phone: row.phone || row.whatsappNumber || "" });
    }
  }
  const unique = new Map(matches.map(row => [row.linkedType + ":" + row.linkedId, row]));
  return [...unique.values()];
}

function findExistingProfile(profiles, keys, phone) {
  const byIdentity = profiles.findIndex(row => !row.deletedAt && keys.includes(clean(row.sourceContactId)));
  if (byIdentity >= 0) return byIdentity;
  if (!phone) return -1;
  const matches = [];
  profiles.forEach((row, index) => {
    if (!row.deletedAt && phonesFor(row).includes(phone)) matches.push(index);
  });
  return matches.length === 1 ? matches[0] : -1;
}

/**
 * Merge WhatsApp address-book contacts into Contact 360.
 * The importer never creates Vendor Directory records: only an unambiguous
 * match to an existing company/customer/vendor is linked automatically.
 */
export function syncWhatsAppContactsIntoData(currentData, incoming, syncedAt, makeId) {
  const data = {
    ...currentData,
    contactProfiles: [...(currentData.contactProfiles || [])]
  };
  const counts = { added: 0, updated: 0, linkedToMaster: 0, unassigned: 0, withoutNumber: 0 };
  const stamp = syncedAt || new Date().toISOString();

  for (const contact of incoming || []) {
    const phone = getWhatsAppContactPhone(contact);
    const keys = identityKeys(contact);
    const label = clean(contact?.name || contact?.notify) || "WhatsApp contact";
    if (!phone) counts.withoutNumber++;
    if (!keys.length && !phone) continue;

    const sourceContactId = keys[0] || "";
    const archivedByIdentity = data.contactProfiles.some(row => row.deletedAt
      && ((sourceContactId && clean(row.sourceContactId) === sourceContactId)
        || (phone && phonesFor(row).includes(phone))));
    if (archivedByIdentity) continue;

    const profileIndex = findExistingProfile(data.contactProfiles, keys, phone);
    const masterMatches = masterMatchesByPhone(data, phone, keys);
    const masterMatch = masterMatches.length === 1 ? masterMatches[0] : null;

    if (profileIndex >= 0) {
      const old = data.contactProfiles[profileIndex];
      const canResolveUnassigned = old.linkedType === "unassigned" && masterMatch;
      const candidate = {
        ...old,
        ...(canResolveUnassigned ? { linkedType: masterMatch.linkedType, linkedId: masterMatch.linkedId } : {}),
        name: old.role === "WhatsApp contact" || !old.name ? (masterMatch?.name || label) : old.name,
        role: old.role === "WhatsApp contact" ? (masterMatch?.role || old.role) : old.role,
        phone: phone || old.phone || masterMatch?.phone || "",
        whatsapp: phone || old.whatsapp || "",
        email: old.email || masterMatch?.email || "",
        address: old.address || masterMatch?.address || "",
        sourceContactId: old.sourceContactId || sourceContactId
      };
      const changed = candidate.linkedType !== old.linkedType || candidate.linkedId !== old.linkedId
        || candidate.name !== old.name || candidate.role !== old.role
        || candidate.phone !== old.phone || candidate.whatsapp !== old.whatsapp
        || candidate.email !== old.email || candidate.address !== old.address
        || candidate.sourceContactId !== old.sourceContactId;
      if (changed) {
        data.contactProfiles[profileIndex] = { ...candidate, whatsappSyncedAt: stamp, updatedAt: stamp };
        counts.updated++;
      }
      if (candidate.linkedType === "unassigned") counts.unassigned++;
      else counts.linkedToMaster++;
      continue;
    }

    const linked = masterMatch || { linkedType: "unassigned", linkedId: "", name: label, role: "WhatsApp contact", email: "", address: "", phone: "" };
    const profile = {
      id: masterMatch ? masterMatch.linkedType + ":" + masterMatch.linkedId : makeId("contact"),
      linkedType: linked.linkedType,
      linkedId: linked.linkedId,
      name: linked.name || label,
      role: linked.role || "WhatsApp contact",
      group: "",
      phone: phone || normalizeWhatsAppPhone(linked.phone) || "",
      whatsapp: phone || "",
      additionalPhones: [],
      email: linked.email || "",
      address: linked.address || "",
      followUpDate: "",
      history: "Imported from WhatsApp linked devices. Verify identity and assign an owner before treating an unassigned contact as a business relationship.",
      processCategories: [],
      processTypes: [],
      processSubcategories: [],
      processDefinitionIds: [],
      processSubcategoryIds: [],
      machineCapabilities: [],
      materialCapabilities: [],
      sourceContactId,
      whatsappSyncedAt: stamp,
      createdAt: stamp,
      updatedAt: stamp
    };
    const existingId = data.contactProfiles.findIndex(row => row.id === profile.id);
    if (existingId >= 0) {
      const old = data.contactProfiles[existingId];
      const candidate = {
        ...old,
        name: old.role === "WhatsApp contact" || !old.name ? profile.name : old.name,
        role: old.role === "WhatsApp contact" || !old.role ? profile.role : old.role,
        phone: profile.phone || old.phone,
        whatsapp: profile.whatsapp || old.whatsapp,
        email: old.email || profile.email,
        address: old.address || profile.address,
        sourceContactId: old.sourceContactId || profile.sourceContactId
      };
      const changed = candidate.name !== old.name || candidate.role !== old.role
        || candidate.phone !== old.phone || candidate.whatsapp !== old.whatsapp
        || candidate.email !== old.email || candidate.address !== old.address
        || candidate.sourceContactId !== old.sourceContactId;
      if (changed) {
        data.contactProfiles[existingId] = { ...candidate, whatsappSyncedAt: stamp, updatedAt: stamp };
        counts.updated++;
      }
    } else {
      data.contactProfiles.unshift(profile);
      counts.added++;
    }
    if (profile.linkedType === "unassigned") counts.unassigned++;
    else counts.linkedToMaster++;
  }

  return { data, ...counts };
}
