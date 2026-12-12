import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const BLOG_ROOT = path.resolve(process.cwd(), "content", "blog");
const CATEGORIES_REL = "content/blog/categories.json";
const ALLOWED_COLORS = new Set(["emerald", "sky", "violet", "amber"]);
const LOCALES = ["fa", "en"];

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
const isPlainObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

function normalizeDate(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const y = value.getUTCFullYear();
    const m = String(value.getUTCMonth() + 1).padStart(2, "0");
    const d = String(value.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return typeof value === "string" ? value.trim() : null;
}

function isValidIsoDate(value) {
  const str = normalizeDate(value);
  const match = str ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(str) : null;
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isValidHttpUrl(value) {
  if (!isNonEmptyString(value)) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidCover(value) {
  if (!isNonEmptyString(value)) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith("/blog/")) return trimmed.length > 6 && !trimmed.includes("..");
  return trimmed.startsWith("https://") && isValidHttpUrl(trimmed);
}

function loadCategories(errors) {
  const catPath = path.join(BLOG_ROOT, "categories.json");
  if (!fs.existsSync(catPath)) {
    errors.push(`${CATEGORIES_REL}: Missing categories.json file.`);
    return new Set();
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(catPath, "utf8"));
  } catch (err) {
    errors.push(`${CATEGORIES_REL}: Invalid JSON (${err.message}).`);
    return new Set();
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    errors.push(`${CATEGORIES_REL}: Must be a non-empty JSON array.`);
    return new Set();
  }
  const ids = new Set();
  parsed.forEach((item, idx) => {
    const ctx = `${CATEGORIES_REL}[${idx}]`;
    if (!isPlainObject(item)) return errors.push(`${ctx}: Category entry must be an object.`);
    if (!isNonEmptyString(item.id)) errors.push(`${ctx}: "id" must be a non-empty string.`);
    else if (ids.has(item.id)) errors.push(`${ctx}: Duplicate category id "${item.id}".`);
    else ids.add(item.id);

    if (!isPlainObject(item.label) || !isNonEmptyString(item.label.fa) || !isNonEmptyString(item.label.en)) {
      errors.push(`${ctx}: "label" must contain non-empty "fa" and "en" strings.`);
    }
    if (!ALLOWED_COLORS.has(item.color)) {
      errors.push(`${ctx}: "color" must be one of emerald, sky, violet, amber.`);
    }
  });
  return ids;
}

function validateFrontmatter(data, relPath, categoryIds, errors) {
  for (const key of ["title", "summary"]) {
    if (!isNonEmptyString(data[key])) errors.push(`${relPath}: Required "${key}" must be a non-empty string.`);
  }
  if (!isValidIsoDate(data.date)) errors.push(`${relPath}: Required "date" must be a valid YYYY-MM-DD date.`);
  if (!isNonEmptyString(data.category) || !categoryIds.has(data.category)) {
    errors.push(`${relPath}: Required "category" must match an id in ${CATEGORIES_REL}.`);
  }
  if (!Array.isArray(data.tags) || data.tags.length < 1 || data.tags.length > 4 || !data.tags.every(isNonEmptyString)) {
    errors.push(`${relPath}: Required "tags" must be an array of 1 to 4 non-empty strings.`);
  }
  if (data.updated !== undefined && !isValidIsoDate(data.updated)) {
    errors.push(`${relPath}: Optional "updated" must be a valid YYYY-MM-DD date.`);
  }
  for (const key of ["author", "sourceName", "license"]) {
    if (data[key] !== undefined && !isNonEmptyString(data[key])) {
      errors.push(`${relPath}: Optional "${key}" must be a non-empty string.`);
    }
  }
  for (const key of ["featured", "draft"]) {
    if (data[key] !== undefined && typeof data[key] !== "boolean") {
      errors.push(`${relPath}: Optional "${key}" must be a boolean.`);
    }
  }
  if (data.sourceUrl !== undefined && !isValidHttpUrl(data.sourceUrl)) {
    errors.push(`${relPath}: Optional "sourceUrl" must be a valid http or https URL.`);
  }
  if (data.cover !== undefined && !isValidCover(data.cover)) {
    errors.push(`${relPath}: Optional "cover" must start with "/blog/" or "https://".`);
  }
}

function validateBody(content, relPath, errors) {
  let fence = null;
  content.split(/\r?\n/).forEach((line, idx) => {
    const lineNo = idx + 1;
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fenceMatch) {
      const [, marker, info] = fenceMatch;
      if (!fence && !(marker[0] === "`" && info.includes("`"))) {
        fence = { char: marker[0], len: marker.length };
        return;
      }
      if (fence && marker[0] === fence.char && marker.length >= fence.len && info.trim() === "") {
        fence = null;
        return;
      }
    }
    if (fence) return;
    if (/^ {0,3}#(?:[ \t]|$)/.test(line)) {
      errors.push(`${relPath}:${lineNo}: H1 ("# ") is forbidden in article body; use "##" or "###".`);
    }
    if (/^ {0,3}(?:>[ \t]*)+#{1,6}(?:[ \t]|$)/.test(line)) {
      errors.push(`${relPath}:${lineNo}: Headings inside blockquotes ("> ## ...") are forbidden.`);
    }
  });
}

function main() {
  const errors = [];
  if (!fs.existsSync(BLOG_ROOT)) {
    console.error("Blog validation failed:\n- Missing content/blog directory.");
    process.exit(1);
  }
  const categoryIds = loadCategories(errors);
  const featuredPublished = { fa: [], en: [] };
  let slugCount = 0;
  let fileCount = 0;

  for (const entry of fs.readdirSync(BLOG_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    slugCount += 1;
    const slugDir = path.join(BLOG_ROOT, entry.name);
    for (const file of fs.readdirSync(slugDir).filter((f) => f.endsWith(".md"))) {
      if (file !== "fa.md" && file !== "en.md") {
        errors.push(`content/blog/${entry.name}/${file}: Unexpected markdown file; only fa.md and en.md are allowed.`);
      }
    }
    let foundLocale = false;
    for (const locale of LOCALES) {
      const filePath = path.join(slugDir, `${locale}.md`);
      if (!fs.existsSync(filePath)) continue;
      foundLocale = true;
      fileCount += 1;
      const relPath = `content/blog/${entry.name}/${locale}.md`;
      let parsed;
      try {
        parsed = matter(fs.readFileSync(filePath, "utf8"));
      } catch (err) {
        errors.push(`${relPath}: Failed to parse frontmatter (${err.message}).`);
        continue;
      }
      validateFrontmatter(parsed.data, relPath, categoryIds, errors);
      validateBody(parsed.content, relPath, errors);
      if (parsed.data.draft !== true && parsed.data.featured === true) featuredPublished[locale].push(relPath);
    }
    if (!foundLocale) errors.push(`content/blog/${entry.name}: Article directory must contain fa.md and/or en.md.`);
  }

  for (const locale of LOCALES) {
    if (featuredPublished[locale].length > 1) {
      errors.push(
        `Multiple published "${locale}" articles have featured: true (${featuredPublished[locale].join(", ")}). Only one is allowed.`
      );
    }
  }

  if (errors.length > 0) {
    console.error("Blog validation failed:");
    for (const err of errors) console.error(`- ${err}`);
    process.exit(1);
  }
  console.log(`Blog check passed: ${fileCount} article file(s) across ${slugCount} slug(s).`);
}

main();
