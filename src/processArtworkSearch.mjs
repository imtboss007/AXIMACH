const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const STOP_WORDS = new Set(["cnc","machine","machines","process","operation","industrial","manufacturing","service","work","type","and","the"]);
const IMAGE_ALIASES = [
  [/\\bvmc\\b|vertical machining/, ["vertical", "milling"]],
  [/\\bhmc\\b|horizontal machining/, ["horizontal", "milling"]],
  [/turning|\\blathe\\b/, ["lathe", "turning"]],
  [/milling|\\bmill\\b/, ["milling"]],
  [/grinding|\\bgrinder\\b/, ["grinding"]],
  [/wire.?edm|electrical discharge/, ["wire", "edm"]],
  [/\\bedm\\b/, ["edm", "electrical discharge"]],
  [/laser/, ["laser"]],
  [/weld|welding/, ["welding"]],
  [/bending|press brake/, ["press brake", "bending"]],
  [/anodiz|plating|coating/, ["anodizing", "electroplating", "coating"]],
  [/injection mold/, ["injection molding"]]
];

function plainText(value) {
  return String(value || "")
    .replace(/<br\\s*\\/?\\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\\s+/g, " ")
    .trim();
}

function metadataValue(metadata, key) {
  return plainText(metadata?.[key]?.value || "");
}

function canUseCommercially(license) {
  const value = String(license || "").toLowerCase();
  if (!value || /non.?commercial|\\bnc\\b|no.?derivative|\\bnd\\b|fair.?use|unknown|all rights reserved/.test(value)) return false;
  return /cc0|public domain|creative commons|\\bcc by\\b|\\battribution\\b/.test(value);
}

function relevanceTerms(processType) {
  const value = String(processType || "").toLowerCase();
  const terms = value.match(/[a-z0-9]+/g) || [];
  const selected = terms.filter(term => term.length >= 3 && !STOP_WORDS.has(term));
  for (const [pattern, aliases] of IMAGE_ALIASES) {
    if (pattern.test(value)) selected.push(...aliases.flatMap(alias => alias.split(" ")));
  }
  return [...new Set(selected)].filter(term => term.length >= 3 && !STOP_WORDS.has(term));
}

function scoreImage(page, info, processType) {
  const metadata = info.extmetadata || {};
  const title = plainText(page.title).replace(/^File:/i, "").toLowerCase();
  const description = [
    metadataValue(metadata, "ObjectName"),
    metadataValue(metadata, "ImageDescription"),
    metadataValue(metadata, "Description")
  ].join(" ").toLowerCase();
  const terms = relevanceTerms(processType);
  const titleMatches = terms.filter(term => title.includes(term));
  const descriptionMatches = terms.filter(term => description.includes(term));
  if (!terms.length || (!titleMatches.length && !descriptionMatches.length)) return 0;
  return titleMatches.length * 10 + descriptionMatches.length * 2 +
    (Number(info.width) >= 640 && Number(info.height) >= 360 ? 2 : 0);
}

/**
 * Searches Wikimedia Commons for a relevant bitmap and returns only images
 * with a commercial-use licence that can be attributed in the application.
 * No API key is needed. Network and licensing failures return null so the
 * built-in AXIMACH process illustration remains available.
 *
 * @param {string} processType
 * @param {string} [category]
 * @param {{fetchImpl?: typeof fetch, timeoutMs?: number}} [options]
 * @returns {Promise<import("./manufacturingData").ProcessArtworkRecord | null>}
 */
export async function findProcessArtwork(processType, category = "", options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== "function" || !String(processType || "").trim()) return null;

  const searchText = [String(processType).trim(), String(category || "").trim()]
    .filter(Boolean).join(" ");
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: searchText + " filetype:bitmap",
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url|extmetadata|size",
    iiurlwidth: "640",
    iiextmetadatafilter: "Artist|Credit|LicenseShortName|LicenseUrl|Attribution",
    origin: "*"
  });
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), Math.max(1000, options.timeoutMs || 8000)) : null;

  try {
    const response = await fetchImpl(COMMONS_API + "?" + params.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      ...(controller ? { signal: controller.signal } : {})
    });
    if (!response?.ok) return null;
    const payload = await response.json();
    const pages = Object.values(payload?.query?.pages || {});
    const candidates = [];

    for (const page of pages) {
      const info = page?.imageinfo?.[0];
      if (!info?.thumburl || !info?.descriptionurl) continue;
      if (!/^https:\/\/upload\\.wikimedia\\.org\//i.test(info.thumburl)) continue;
      if (!/^https:\/\/commons\\.wikimedia\\.org\/wiki\/File:/i.test(info.descriptionurl)) continue;
      if (/\\.(?:svg|gif|tiff?|pdf)(?:$|\\?)/i.test(info.thumburl)) continue;

      const metadata = info.extmetadata || {};
      const license = metadataValue(metadata, "LicenseShortName");
      if (!canUseCommercially(license)) continue;
      const artist = metadataValue(metadata, "Artist") || metadataValue(metadata, "Credit");
      if (/attribution|\\bcc by\\b/i.test(license) && !artist) continue;
      const score = scoreImage(page, info, processType);
      if (score <= 0) continue;

      const title = plainText(page.title).replace(/^File:/i, "");
      const licenseUrl = metadataValue(metadata, "LicenseUrl");
      const attribution = [artist, license, "Wikimedia Commons"].filter(Boolean).join(" · ");
      candidates.push({
        score,
        artwork: {
          provider: "Wikimedia Commons",
          title,
          imageUrl: info.thumburl,
          sourcePageUrl: info.descriptionurl,
          license,
          licenseUrl: /^https?:\\/\\//i.test(licenseUrl) ? licenseUrl : "",
          artist,
          attribution,
          fetchedAt: new Date().toISOString(),
          width: Number(info.width) || 0,
          height: Number(info.height) || 0
        }
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates[0]?.artwork || null;
  } catch {
    return null;
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
