import { TAMIL, TAMIL_RULES } from "./tamil";

/* ============================================================
   Tiny DOM translator
   ------------------------------------------------------------
   The pages are already fully built, so instead of rewriting every
   string in every component we translate the rendered text nodes and
   the few user-facing attributes.  English is restored from the
   original value we remember for each node.

   Only visible text is touched: inputs, values and the pages that
   manage their own language (Referral) are skipped.
   ============================================================ */

const ATTRIBUTES = ["placeholder", "aria-label", "title", "alt"];
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

const textOrigin = new WeakMap();   // text node -> English text
const attrOrigin = new WeakMap();   // element   -> { attr: English value }

const normalize = (value) => value.replace(/\s+/g, " ").trim();

const edgeSpace = (raw) => {
  const lead = raw.match(/^\s*/)?.[0] ?? "";
  const trail = raw.match(/\s*$/)?.[0] ?? "";
  return [lead, trail];
};

/* Exact word-for-word lookup, then a few patterns for dynamic text. */
function translateExact(value) {
  if (!value) return null;
  const key = normalize(value);
  if (!key) return null;

  if (Object.prototype.hasOwnProperty.call(TAMIL, key)) return TAMIL[key];

  for (const [re, output] of TAMIL_RULES) {
    const match = key.match(re);
    if (!match) continue;
    return typeof output === "function" ? output(match) : key.replace(re, output);
  }
  return null;
}

function translateValue(value) {
  const translated = translateExact(value);
  if (translated == null) return null;
  const [lead, trail] = edgeSpace(value);
  return `${lead}${translated}${trail}`;
}

/* Direct lookup used by components that build text before rendering
   (split-letter headings, the Home statement). Returns the original
   English when no translation exists. */
export function translateText(value, lang) {
  if (lang !== "ta" || value == null) return value;
  return translateValue(value) ?? value;
}

let graphemeSegmenter;

/* Split by visible character, not code point: Tamil vowel signs and
   viramas must stay attached to their base letter. */
export function splitGraphemes(text) {
  const value = String(text ?? "");
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    graphemeSegmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(graphemeSegmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

/* ---------------------------- text ---------------------------- */

function handleTextNode(node, lang) {
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const raw = node.data;
  if (!raw || !raw.trim()) return;

  const parent = node.parentElement;
  if (!parent) return;
  if (SKIP_TAGS.has(parent.tagName)) return;
  if (parent.closest("[data-i18n-managed]")) return;
  if (parent.closest('[contenteditable="true"]')) return;
  if (parent.closest('[translate="no"]')) return;

  if (lang === "en") {
    const original = textOrigin.get(node);
    if (original != null && node.data !== original) node.data = original;
    return;
  }

  let original = textOrigin.get(node);

  if (original != null) {
    // React may have written a new English value into the same node.
    const expected = translateValue(original);
    if (expected != null && normalize(raw) === normalize(expected)) return; // already translated
    if (normalize(raw) !== normalize(original)) original = raw;
  } else {
    original = raw;
  }

  const next = translateValue(original);
  /* Only remember nodes the translator itself changes. Text a component
     already rendered in Tamil must never be treated as an English source,
     otherwise switching back would restore the Tamil string. */
  if (next != null) textOrigin.set(node, original);
  if (next != null && next !== raw) node.data = next;
}

/* ------------------------- attributes ------------------------- */

function handleAttribute(element, attr, lang) {
  if (!element || element.nodeType !== Node.ELEMENT_NODE) return;
  if (!ATTRIBUTES.includes(attr) || !element.hasAttribute(attr)) return;
  if (element.closest("[data-i18n-managed]")) return;

  const raw = element.getAttribute(attr);
  if (raw == null || !raw.trim()) return;

  if (lang === "en") {
    const original = attrOrigin.get(element)?.[attr];
    if (original != null && raw !== original) element.setAttribute(attr, original);
    return;
  }

  const store = attrOrigin.get(element) ?? {};
  let original = store[attr];

  if (original != null) {
    const expected = translateValue(original);
    if (expected != null && raw === expected) return;
    if (raw !== original) original = raw;
  } else {
    original = raw;
  }

  store[attr] = original;
  attrOrigin.set(element, store);

  const next = translateValue(original);
  if (next != null && next !== raw) element.setAttribute(attr, next);
}

/* ---------------------------- walker --------------------------- */

function visit(node, lang, withAttributes = true) {
  if (node.nodeType === Node.TEXT_NODE) {
    handleTextNode(node, lang);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const el = node;
  if (SKIP_TAGS.has(el.tagName)) return;
  if (el.hasAttribute("data-i18n-managed")) return;

  if (withAttributes) {
    for (const attr of ATTRIBUTES) {
      if (el.hasAttribute(attr)) handleAttribute(el, attr, lang);
    }
  }

  for (const child of el.childNodes) visit(child, lang, true);
}

export function applyLanguage(root, lang) {
  if (!root) return;
  visit(root, lang, true);
}

/* Watch for React adding nodes (modals, lists, toasts, tab panels) or
   updating text, then translate only the changed part. */
export function watchLanguage(getLang) {
  if (typeof MutationObserver === "undefined") return () => {};

  let queued = false;
  let pending = [];

  const flush = () => {
    queued = false;
    const lang = getLang();
    const records = pending;
    pending = [];
    for (const record of records) {
      if (record.type === "characterData") {
        handleTextNode(record.target, lang);
      } else if (record.type === "attributes") {
        handleAttribute(record.target, record.attributeName, lang);
      } else {
        for (const added of record.addedNodes) visit(added, lang, true);
      }
    }
  };

  const observer = new MutationObserver((records) => {
    pending.push(...records);
    if (queued) return;
    queued = true;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(flush);
    else setTimeout(flush, 0);
  });

  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRIBUTES,
  });

  return () => observer.disconnect();
}
