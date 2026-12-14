#!/usr/bin/env node
/**
 * Create a new blog post from the command line.
 *
 *   npm run new -- "Timing attacks in Node.js" --tags security,nodejs
 *   npm run new -- "Work in progress" --draft
 *   npm run new -- "With a custom date" --date 2026-12-20 --edit
 *
 * Markdown is the source of truth. This script only creates the file and
 * frontmatter; everything else is plain text.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import readline from "node:readline/promises";

const root = process.cwd();
const blogDir = path.join(root, "src/content/blog");
const timeZone = "Europe/Istanbul";

const help = `
Usage:
  npm run new -- "Post title" [options]

Options:
  --draft                 Mark the post as a draft
  --tags a,b,c            Comma-separated tags (default: [])
  --description "..."     Short description used by cards, SEO, and RSS
  --date YYYY-MM-DD       Override the publish date (default: today)
  --cover /path.webp      Cover image path (default: none)
  --edit                  Open the new file in $EDITOR
  --no-edit               Never open an editor (default)
  -h, --help              Show this help

Examples:
  npm run new -- "Understanding HMAC" --tags security,cryptography
  npm run new -- "A draft idea" --draft --tags notes
  npm run new:draft -- "Another draft" --tags personal
`.trim();

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { tags: [], edit: false, noEdit: false, draft: false };
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case "--draft":
        args.draft = true;
        break;
      case "--edit":
        args.edit = true;
        break;
      case "--no-edit":
        args.noEdit = true;
        break;
      case "--tags":
        args.tags.push(...String(argv[++i] ?? "").split(","));
        break;
      case "--description":
        args.description = argv[++i];
        break;
      case "--date":
        args.date = argv[++i];
        break;
      case "--cover":
        args.cover = argv[++i];
        break;
      case "-h":
      case "--help":
        args.help = true;
        break;
      default:
        if (arg.startsWith("--")) fail(`Unknown option: ${arg}`);
        positional.push(arg);
    }
  }

  args.title = positional.join(" ").trim();
  args.tags = [...new Set(args.tags.map((tag) => tag.trim()).filter(Boolean))];
  return args;
}

function slugify(input) {
  const map = {
    ı: "i",
    İ: "i",
    ş: "s",
    Ş: "s",
    ğ: "g",
    Ğ: "g",
    ü: "u",
    Ü: "u",
    ö: "o",
    Ö: "o",
    ç: "c",
    Ç: "c",
  };

  return input
    .replace(/[ıİşŞğĞüÜöÖçÇ]/g, (char) => map[char] ?? char)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function isoDate(input) {
  if (input) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) {
      fail("--date must look like YYYY-MM-DD");
    }
    return `${input}T12:00:00+03:00`;
  }

  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const pick = (type) => parts.find((part) => part.type === type)?.value ?? "00";

  return `${pick("year")}-${pick("month")}-${pick("day")}T${pick("hour")}:${pick(
    "minute",
  )}:${pick("second")}+03:00`;
}

function yamlString(value) {
  return JSON.stringify(value);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    console.log(help);
    return;
  }

  if (!args.title) {
    if (!process.stdin.isTTY) {
      console.error(help);
      fail("A post title is required.");
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    args.title = (await rl.question("Post title: ")).trim();
    rl.close();
    if (!args.title) fail("A post title is required.");
  }

  const slug = slugify(args.title);
  if (!slug) fail("Could not derive a filename from that title.");

  fs.mkdirSync(blogDir, { recursive: true });
  const file = path.join(blogDir, `${slug}.md`);
  if (fs.existsSync(file)) {
    fail(`src/content/blog/${slug}.md already exists.`);
  }

  const tags = args.tags.length
    ? `tags: [${args.tags.map(yamlString).join(", ")}]`
    : "tags: []";

  const lines = [
    "---",
    `title: ${yamlString(args.title)}`,
    `description: ${yamlString(args.description ?? "")}`,
    `date: ${isoDate(args.date)}`,
    tags,
    "draft: false",
  ];

  if (args.draft) lines[lines.length - 1] = "draft: true";
  if (args.cover) lines.push(`cover: ${yamlString(args.cover)}`);

  lines.push("---", "", "Write the post here.", "");

  fs.writeFileSync(file, lines.join("\n"));

  const relative = path.relative(root, file);
  console.log(`\n✓ created ${relative}`);
  if (args.draft) console.log("  draft: hidden from production builds");
  console.log("  dev:   npm run dev");
  console.log("  build: npm run build\n");

  if (args.edit && !args.noEdit) {
    const editor = process.env.EDITOR || process.env.VISUAL;
    if (!editor) {
      console.log("Set $EDITOR to use --edit, or open the file manually.");
      return;
    }
    const result = spawnSync(editor, [file], { stdio: "inherit", shell: true });
    if (result.error) console.error(`Could not open ${editor}: ${result.error.message}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
