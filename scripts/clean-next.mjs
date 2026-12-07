// Guards against OneDrive "Files On-Demand" corrupting the Next.js build cache.
// OneDrive can turn files in .next into cloud placeholders (reparse points). Directory
// listings report those as links, Next.js then calls readlink() on them and crashes with
// `EINVAL: invalid argument, readlink '...\.next\...'`.
// If any such entry is found, the cache is deleted. Next.js rebuilds it automatically.
// The permanent fix is to keep the project outside OneDrive (see README → Local development).
import { existsSync, readdirSync, readlinkSync, rmSync } from "node:fs";
import path from "node:path";

const dir = path.resolve(".next");

/** Same check Next.js effectively performs: entries listed as links must be readable links. */
function findBroken(p) {
  let entries;
  try {
    entries = readdirSync(p, { withFileTypes: true });
  } catch {
    return p;
  }
  for (const entry of entries) {
    const full = path.join(p, entry.name);
    if (entry.isSymbolicLink()) {
      try {
        readlinkSync(full);
      } catch {
        return full;
      }
    } else if (entry.isDirectory()) {
      const broken = findBroken(full);
      if (broken) return broken;
    }
  }
  return null;
}

const broken = existsSync(dir) ? findBroken(dir) : null;
if (broken) {
  rmSync(dir, { recursive: true, force: true });
  console.log(`⚠ Cleared .next: OneDrive had converted build files into cloud placeholders (${path.relative(process.cwd(), broken)}).`);
}
