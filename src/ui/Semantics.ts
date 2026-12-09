import { ABOUT_CONTENT, CLIENTS, CONTACT, WORKS, yearOfWork } from "../data/portfolio";
import { filterPath, workCardIndex, workPath } from "./Filters";

const SITE_ORIGIN = "https://6g-studio.com";
const BRAND_NAME = "6G Studio";
const OG_DEFAULT = `${SITE_ORIGIN}/og-image.jpg?v=2`;
const HOME_DESC = "6G Studio, branding and social media design between Paris and Seoul.";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface PageMeta {
  kind: "home" | "filter" | "about" | "clients" | "contact" | "work" | "lost";
  category?: string;
  work?: number;
  path: string;
  title: string;
  h1: string;
  description: string;
  image: string;
  visual?: string;
}

export const homeMeta = (): PageMeta => ({
  kind: "home",
  path: "/",
  title: `${BRAND_NAME} — Branding & Social Media Design`,
  h1: `${BRAND_NAME}, branding and social media design`,
  description: HOME_DESC,
  image: OG_DEFAULT,
});

export const filterMeta = (category: string): PageMeta => ({
  kind: "filter",
  category,
  path: filterPath(category),
  title: `${category} — ${BRAND_NAME}`,
  h1: `${category} by ${BRAND_NAME}`,
  description: `${category} projects by ${BRAND_NAME}, branding and social media design between Paris and Seoul.`,
  image: OG_DEFAULT,
});

export const sectionMeta = (section: "about" | "clients" | "contact"): PageMeta => {
  const base = { kind: section, path: `/${section}`, image: OG_DEFAULT };
  if (section === "about") {
    return {
      ...base,
      title: `About — ${BRAND_NAME}`,
      h1: `About ${BRAND_NAME}`,
      description: `French freelance graphic designer based in Seoul: ${ABOUT_CONTENT.services.slice(0, 4).join(", ").toLowerCase()} and more.`,
    };
  }
  if (section === "clients") {
    return {
      ...base,
      title: `Clients — ${BRAND_NAME}`,
      h1: `Clients of ${BRAND_NAME}`,
      description: `The brands, media, artists and creators ${BRAND_NAME} has worked with, ${CLIENTS.length} of them.`,
    };
  }
  return {
    ...base,
    title: `Contact — ${BRAND_NAME}`,
    h1: `Contact ${BRAND_NAME}`,
    description: `Write to ${BRAND_NAME} at ${CONTACT.email} or on WhatsApp.`,
  };
};

export const workMeta = (idx: number): PageMeta => {
  const item = WORKS[idx];
  const yr = yearOfWork(item);
  const label = `${item.client ? `${item.client}: ` : ""}${item.title}`;
  const rawImg = item.full?.split("?")[0];
  return {
    kind: "work",
    work: idx,
    path: workPath(idx),
    title: `${label} — ${BRAND_NAME}`,
    h1: label,
    description:
      item.description ??
      `${item.title}${item.client ? ` for ${item.client}` : ""}, a ${item.category} project by ${BRAND_NAME}${yr ? `, ${yr}` : ""}.`,
    image: rawImg ? `${rawImg}?w=1200&h=627&fit=crop&fm=jpg&q=80` : OG_DEFAULT,
    visual: item.full,
  };
};

export const lostMeta = (): PageMeta => ({
  kind: "lost",
  path: "/404",
  title: `Page not found — ${BRAND_NAME}`,
  h1: "Page not found",
  description: HOME_DESC,
  image: OG_DEFAULT,
});

const dedupeWorks = (indices: number[]): number[] => {
  const seen = new Set<string>();
  return indices.filter((idx) => {
    const p = workPath(idx);
    if (seen.has(p)) return false;
    seen.add(p);
    return true;
  });
};

const renderWorkLinks = (indices: number[]) =>
  `<nav aria-label="Works"><ul>${dedupeWorks(indices)
    .map((idx) => {
      const card = WORKS[workCardIndex(idx)];
      return `<li><a href="${workPath(idx)}">${escapeHtml(`${card.client ? `${card.client}: ` : ""}${card.title}`)}</a></li>`;
    })
    .join("")}</ul></nav>`;

const setMetaContent = (selector: string, content: string) =>
  document.head.querySelector(selector)?.setAttribute("content", content);

export class Semantics {
  text = document.querySelector<HTMLElement>(".page-text")!;
  status = document.querySelector<HTMLElement>(".route-status")!;
  shown = "";
  works: number[] = [];
  page: PageMeta | null = null;
  heading: HTMLElement | null = null;
  list = "";

  get host(): HTMLElement {
    return this.text;
  }

  draw(): void {
    if (!this.page) return;
    if (!this.heading) {
      this.text.innerHTML = "<h1></h1><div></div>";
      this.heading = this.text.firstElementChild as HTMLElement;
    }
    this.heading.textContent = this.page.h1;
    const html =
      this.page.kind === "home" || this.page.kind === "filter" || this.page.kind === "work"
        ? renderWorkLinks(this.works)
        : "";
    if (html !== this.list) {
      this.text.lastElementChild!.innerHTML = this.list = html;
    }
  }

  setWorks(indices: number[]): void {
    this.works = indices;
    this.draw();
  }

  show(meta: PageMeta): void {
    const initial = !this.page;
    const same = meta.path === this.shown;
    this.page = meta;
    this.shown = meta.path;
    if (!same || initial) {
      this.draw();
      document.title = meta.title;
      setMetaContent('meta[name="description"]', meta.description);
      setMetaContent('meta[property="og:title"]', meta.title);
      setMetaContent('meta[name="twitter:title"]', meta.title);
      setMetaContent('meta[property="og:description"]', meta.description);
      setMetaContent('meta[name="twitter:description"]', meta.description);
      setMetaContent('meta[property="og:url"]', SITE_ORIGIN + meta.path);
      document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE_ORIGIN + meta.path);
      if (!initial) this.status.textContent = meta.h1;
    }
  }
}
