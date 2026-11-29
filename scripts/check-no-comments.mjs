import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

import { findComments } from "./findComments.mjs";

const GENERATED_FILES = new Set(["src/lib/api/schema.d.ts", "next-env.d.ts"]);

const commentsFound = projectFiles().filter(isHandWritten).flatMap(commentsIn);

if (commentsFound.length > 0) {
  console.error(commentsFound.map(locationAndFirstLine).join("\n"));
  console.error(`\n${commentsFound.length} comment(s) found. See docs/CLEAN_CODE.md: no comments.`);
  process.exitCode = 1;
}

function projectFiles() {
  const listing = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  });
  return listing.split("\n").filter((file) => file !== "" && existsSync(file));
}

function isHandWritten(file) {
  return !GENERATED_FILES.has(file);
}

function commentsIn(file) {
  return findComments(file, readFileSync(file, "utf8")).map((comment) => ({ file, ...comment }));
}

function locationAndFirstLine(comment) {
  return `${comment.file}:${comment.line}  ${comment.text.split("\n")[0]}`;
}
