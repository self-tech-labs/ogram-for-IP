import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL(".", import.meta.url));
const read = name => readFileSync(join(root, name), "utf8");
const output = join(root, "dist");
const base = "https://trademarks.ogram.swiss";
const plugin = "https://chatgpt.com/plugins/plugin_asdk_app_6ae32aa3f6ec81919359462b76569534?open_in_app";
const endpoint = "https://mcp.trademarks.ogram.swiss/mcp";
const languages = { en: "English", fr: "Français" };
const messages = JSON.parse(read("templates/copy.json"));
const page = read("public/index.html");
const header = read("templates/header.html");

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function fill(template, slots) {
  return template.replace(/\$([a-z][a-z_]*)/g, (_, key) => {
    if (!Object.hasOwn(slots, key)) throw new Error("Missing template value " + key);
    return slots[key];
  });
}

mkdirSync(output, { recursive: true });
cpSync(join(root, "public"), output, { recursive: true });
for (const [lang, text] of Object.entries(messages)) {
  const home = "https://ogram.swiss/" + lang;
  const frontier = "https://ogram.swiss" + (lang === "fr" ? "/fr" : "");
  const links = {
    feedback: '<a href="/feedback">' + escapeHtml(text.feedback_label) + '</a>',
    ogram: '<a href="' + home + '">ogram.swiss</a>',
    enodo: '<a href="https://enodo.ch/">enodo.ch</a>',
    plugin,
  };
  const copy = Object.fromEntries(Object.entries(text).map(([key, value]) => [key, fill(escapeHtml(value), links)]));
  const siteLinks = [["products", copy.products], ["rd", "R&amp;D"], ["team", copy.team], ["contact", copy.contact]]
    .map(([path, label]) => '<a href="' + frontier + '/' + path + '">' + label + '</a>').join("");
  const other = [];
  const all = [];
  const alternates = [];
  for (const [code, name] of Object.entries(languages)) {
    const attrs = 'href="/' + code + '" hreflang="' + code + '" lang="' + code + '"';
    if (code !== lang) other.push('<a ' + attrs + ' aria-label="' + name + '">' + code.toUpperCase() + '</a>');
    const current = code === lang ? ' aria-current="page"' : "";
    all.push('<a ' + attrs + current + '>' + name + '</a>');
    alternates.push('<link rel="alternate" hreflang="' + code + '" href="' + base + '/' + code + '">');
  }
  alternates.push('<link rel="alternate" hreflang="x-default" href="' + base + '/fr">');
  const html = fill(page, {
    ...copy, lang, home,
    header: fill(header, { ...copy, home, site_links: siteLinks, other_languages: other.join(""), all_languages: all.join("") }),
    stylesheets: '<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/navigation.css">',
    theme_script: '<script src="/theme.js"></script>',
    setup_script: '<script src="/navigation.js" defer></script><script src="/setup.js" defer></script>',
    canonical: base + '/' + lang,
    alternates: alternates.join("\n  "),
    product_name: "Swiss Trademark Deposit",
    product_label: "Plugin / Swiss Trademark Deposit",
    primary_href: plugin,
    photo: "/la-nouvelle-ecole.webp",
    work_body: '<p>' + copy.work_text + '</p><p class="fine-print">' + copy.work_notice + '</p>',
    creator_note: "",
    endpoint_markup: '<a href="' + endpoint + '">' + endpoint.slice("https://".length) + '</a>',
    source_path: "/sources",
    partner_link: links.enodo,
    switzerland: "Lausanne",
    email: "info@ogram.ch",
  });
  writeFileSync(join(output, lang + ".html"), html);
  if (lang === "fr") writeFileSync(join(output, "index.html"), html);
}
