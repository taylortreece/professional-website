#!/usr/bin/env node
/**
 * Reads the blog HTML files and the experience data below, and emits
 * content.json into the site root. That file becomes the single thing the
 * MCP Worker fetches, so the site stays the source of truth and the Worker
 * stays stateless.
 *
 * Run from the site root:  node mcp/scripts/build-content.js
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ESM has no __dirname, so derive it from this module's own URL
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// site root, assuming this file lives at <root>/mcp/scripts/
const ROOT = path.resolve(__dirname, "..", "..");
const BLOG_DIR = path.join(ROOT, "blogs");
const OUT = path.join(ROOT, "content.json");

// ---------------------------------------------------------------------------
// Experience: edit this by hand. It is the one thing not derived from the site.
// ---------------------------------------------------------------------------

const EXPERIENCE = [
  {
    title: "Solutions Architect",
    org: "ConnexAI",
    start: "2026-09",
    end: "Present",
    technologies: ["Conversational AI", "CCaaS", "Integrations", "Solution design"],
    summary:
      "Runs technical discovery with enterprise customers and designs solutions on ConnexAI's conversational AI and contact center platform. Scopes integrations with the CRMs, telephony, and back-office systems those solutions depend on, and builds the demos and proofs of concept that show them working.",
  },
  {
    title: "Director of Applications and Integrations",
    org: "William Carey University",
    start: "2025",
    end: "2026",
    technologies: ["ASP.NET", "C#", "Python", "SQL Server", "CI/CD", "SIS"],
    summary:
      "Led the migration from an on-prem to a cloud-based Student Information System and directed eight new third-party vendor integrations alongside it. Led a four-person team and reported system status and risk directly to executive leadership and the board. Cleaned up three legacy platforms and set team standards for source control, CI/CD, and documentation.",
  },
  {
    title: "Senior Programmer",
    org: "William Carey University",
    start: "2024",
    end: "2025",
    technologies: ["Blazor", "ASP.NET", "IIS", "SQL Server", "REST APIs"],
    summary:
      "Built a centralized internal tools platform on Blazor, ASP.NET APIs, and IIS that departments across campus use instead of one-off spreadsheets and scripts. Ran technical discovery and solution design for new vendor implementations, defining data models, integration patterns, and system boundaries.",
  },
  {
    title: "Software Analyst",
    org: "William Carey University",
    start: "2023",
    end: "2024",
    technologies: ["ASP.NET 7", "REST APIs", "Machine Learning", "Generative AI"],
    summary:
      "Built RESTful APIs on ASP.NET 7 connecting academic and administrative systems that had not previously exchanged data. Applied machine learning and generative AI to automate transcript translation, cutting processing effort by roughly 98%.",
  },
  {
    title: "Solutions Developer and Pre-Sales Engineer",
    org: "Waterfield Technologies",
    start: "2022",
    end: "2023",
    technologies: ["Twilio Flex", "React", "Redux", "Node.js", "CCaaS"],
    summary:
      "Built and demoed twelve custom CCaaS environments on Twilio Flex, React, and Node.js, writing the Flex plugins, Studio flows, TaskRouter configuration, and integrations behind each, with more than 80% converting to follow-on phases. Ran discovery, wrote SOWs, and built estimates and pricing models. Stepped into a failing client engagement, ran a fast re-discovery, redesigned and rebuilt the solution, and kept the contract alive for two additional phases. Built deployment tooling that cut environment setup time by about eight hours.",
  },
];

const PROJECTS = [
  {
    id: "ccaas-deployments",
    name: "Twelve contact center environments on Twilio Flex",
    org: "Waterfield Technologies",
    detail:
      "Twelve custom contact center environments designed, built, and demoed across Studio flows, TaskRouter configuration, and custom Flex plugins. More than 80% led to follow-on work.",
  },
  {
    id: "client-rescue",
    name: "Client rescue",
    org: "Waterfield Technologies",
    detail:
      "A contact center engagement was close to being lost. Taylor redid the discovery, found where the scope had drifted from what the client needed, and rebuilt the solution around that. It grew into two more phases.",
  },
  {
    id: "transcript-automation",
    name: "Transcript evaluation automation",
    org: "William Carey University",
    detail:
      "Transfer students arrive with transcripts from other institutions, each with its own formatting, terminology, and credit conventions. Applying machine learning and generative AI to the translation step cut processing effort by roughly 98%. Deliberately scoped: the system does not decide whether a course transfers. That judgment stayed with the people whose job it is.",
  },
  {
    id: "mcp-portfolio-server",
    name: "Portfolio MCP server and Personal Agent Protocol (Poppy) support",
    org: "taylortreece.dev",
    detail:
      "A stateless MCP server on Cloudflare Workers that lets Claude, Cursor, or any MCP client ask about Taylor's work. It fetches content.json from the site, which is generated from the site itself, so the site stays the source of truth and the Worker stays stateless. Personal agents find it through the site's poppy.json (Personal Agent Protocol, also called Poppy).",
  },
  {
    id: "internal-toolbox",
    name: "Internal tools platform",
    org: "William Carey University",
    detail:
      "A Blazor front end sitting in front of two separate ASP.NET Web APIs, backed by SQL Server, with authorization driven by existing directory group membership. Built on prem because that is where the institution was, but structured so on prem was a deployment target rather than an assumption baked into the code: the front end talks to APIs over HTTP rather than reaching into a database directly, environment specifics live in configuration, and data access goes through the API layer. The two-API split separates internal tooling from vendor integrations, making the trust boundary structural rather than a convention a developer has to remember. Front end and API were saved as templates in source control so new tools start as a fork and inherit the same wiring and conventions.",
  },
];

const SKILLS = {
  "Discovery & Demos": [
    "Technical discovery", "Solution design", "Demo and proof of concept builds",
    "Scoping", "SOWs", "Pricing models", "Executive presentations",
  ],
  "AI Agents": [
    "Agentic AI", "Conversational AI", "Generative AI", "MCP", "Personal Agent Protocol (Poppy)", "RAG",
    "Guardrails", "Human handoff",
  ],
  "CX & Contact Center": [
    "CCaaS architecture", "Contact center design", "Intelligent routing",
    "Workflow orchestration", "Twilio Flex",
  ],
  "Integrations & Engineering": [
    "REST APIs", "CRM and back-office integrations", "Salesforce", "Python",
    "JavaScript", "React", "Node.js", "C#", "ASP.NET", "SQL Server",
  ],
  "Leadership": [
    "Team leadership", "Mentorship", "Executive communication",
    "Vendor management", "Training and enablement",
  ],
};

// ---------------------------------------------------------------------------
// Blog parsing
// ---------------------------------------------------------------------------

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function metaContent(html, attr, value) {
  const re = new RegExp(
    `<meta[^>]+${attr}=["']${value}["'][^>]*content=["']([^"']*)["']`,
    "i"
  );
  const alt = new RegExp(
    `<meta[^>]+content=["']([^"']*)["'][^>]*${attr}=["']${value}["']`,
    "i"
  );
  const m = html.match(re) || html.match(alt);
  return m ? m[1] : null;
}

function parsePost(file) {
  const html = fs.readFileSync(file, "utf8");
  const slug = path.basename(file, ".html");

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title =
    (h1 && stripTags(h1[1])) ||
    metaContent(html, "property", "og:title") ||
    slug;

  const description =
    metaContent(html, "name", "description") ||
    metaContent(html, "property", "og:description") ||
    "";

  // section headers give a useful outline for the agent
  const sections = [...html.matchAll(/<h2[^>]*class="post-subhead"[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean);

  // body text: paragraphs inside the article body
  const bodyMatch = html.match(
    /<!--\s*ARTICLE BODY\s*-->([\s\S]*?)<!--\s*NAV BETWEEN ENTRIES\s*-->/i
  );
  const bodyHtml = bodyMatch ? bodyMatch[1] : html;
  const paragraphs = [...bodyHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((t) => t.length > 40);

  return {
    slug,
    title,
    description,
    url: `https://taylortreece.dev/blogs/${slug}`,
    sections,
    body: paragraphs.join("\n\n"),
  };
}

// ---------------------------------------------------------------------------

function main() {
  if (!fs.existsSync(BLOG_DIR)) {
    console.error(`No blogs directory at ${BLOG_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".html") && f !== "index.html")
    .map((f) => path.join(BLOG_DIR, f));

  const posts = files.map(parsePost);

  const payload = {
    generatedAt: new Date().toISOString(),
    person: {
      name: "Taylor Treece",
      title: "Solutions Architect at ConnexAI",
      location: "Hattiesburg, MS",
      site: "https://taylortreece.dev",
      linkedin: "https://www.linkedin.com/in/taylor-treece-dev/",
      summary:
        "Pre-sales solutions architect who leads the discovery and demos that move enterprise contact centers onto agentic AI. Translates CCaaS, CRM, and telephony requirements into working architectures, and shows buyers how AI agents will handle real customer interactions, including guardrails and human handoff. Works with MCP, RAG, and enterprise APIs. Currently a Solutions Architect at ConnexAI. Started in pre-sales at Waterfield Technologies, building and demoing twelve contact center environments with more than 80% leading to follow-on work, then became the customer as Director of Applications and Integrations at William Carey University: a cloud migration, eight vendor integrations, and a four-person team.",
    },
    experience: EXPERIENCE,
    projects: PROJECTS,
    skills: SKILLS,
    posts,
  };

  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(`  ${posts.length} posts`);
  posts.forEach((p) =>
    console.log(`    ${p.slug}: "${p.title}" (${p.body.length} chars, ${p.sections.length} sections)`)
  );
}

main();