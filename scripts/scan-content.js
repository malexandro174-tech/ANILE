const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");

const sections = [
  {
    name: "portfolio",
    assetsDir: "assets/content/portfolio",
    jsonFile: "content/portfolio.json",
  },
  {
    name: "voice",
    assetsDir: "assets/content/voice",
    jsonFile: "content/voice.json",
  },
  {
    name: "backstage",
    assetsDir: "assets/content/backstage",
    jsonFile: "content/backstage.json",
  },
  {
    name: "achievements",
    assetsDir: "assets/content/achievements",
    jsonFile: "content/achievements.json",
  },
];

const typeByExtension = {
  ".jpg": "image",
  ".jpeg": "image",
  ".png": "image",
  ".webp": "image",
  ".gif": "image",
  ".svg": "image",
  ".mp4": "video",
  ".webm": "video",
  ".mov": "video",
  ".m4v": "video",
  ".mp3": "audio",
  ".wav": "audio",
  ".ogg": "audio",
  ".m4a": "audio",
  ".aac": "audio",
  ".pdf": "document",
  ".doc": "document",
  ".docx": "document",
  ".ppt": "document",
  ".pptx": "document",
};

function toPosixPath(filePath) {
  return filePath.split(path.sep).join("/");
}

function createId(fileName) {
  return path
    .basename(fileName, path.extname(fileName))
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

function createTitle(id) {
  return id
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function readJson(jsonPath) {
  if (!fs.existsSync(jsonPath)) {
    return [];
  }

  const raw = fs.readFileSync(jsonPath, "utf8").trim();
  if (!raw) {
    return [];
  }

  const data = JSON.parse(raw);
  return Array.isArray(data) ? data : [];
}

function scanFiles(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    return [];
  }

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => typeByExtension[path.extname(fileName).toLowerCase()]);
}

function buildEntry(section, fileName) {
  const ext = path.extname(fileName).toLowerCase();
  const id = createId(fileName);
  const media = toPosixPath(path.join(section.assetsDir, fileName));

  return {
    id,
    title: createTitle(id),
    description: "Краткое описание материала",
    type: typeByExtension[ext],
    category: section.name,
    media,
    thumbnail: "",
    date: new Date().toISOString().slice(0, 10),
    is_active: true,
  };
}

function updateSection(section) {
  const assetsPath = path.join(rootDir, section.assetsDir);
  const jsonPath = path.join(rootDir, section.jsonFile);
  const items = readJson(jsonPath);
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const files = scanFiles(assetsPath);
  let added = 0;
  let updated = 0;

  files.forEach((fileName) => {
    const nextEntry = buildEntry(section, fileName);
    const existing = itemsById.get(nextEntry.id);

    if (!existing) {
      items.push(nextEntry);
      itemsById.set(nextEntry.id, nextEntry);
      added += 1;
      return;
    }

    if (existing.media !== nextEntry.media) {
      existing.media = nextEntry.media;
      updated += 1;
    }
  });

  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, `${JSON.stringify(items, null, 2)}\n`, "utf8");

  return {
    section: section.name,
    files: files.length,
    added,
    updated,
  };
}

const result = sections.map(updateSection);

console.log("Content scan complete:");
result.forEach((item) => {
  console.log(
    `- ${item.section}: ${item.files} files, ${item.added} added, ${item.updated} paths updated`
  );
});
