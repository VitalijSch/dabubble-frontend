import { describe, expect, it } from "vitest";

import { findComments } from "./findComments.mjs";

const textsOf = (fileName, text) => findComments(fileName, text).map((comment) => comment.text);

describe("findComments in scripts", () => {
  it("finds line, block and trailing comments with their line numbers", () => {
    const code = "// first\nconst a = 1; /* second */\nconst b = 2; // third\n";

    expect(findComments("a.ts", code)).toEqual([
      { line: 1, text: "// first" },
      { line: 2, text: "/* second */" },
      { line: 3, text: "// third" },
    ]);
  });

  it("finds doc comments and a comment at the end of the file", () => {
    expect(textsOf("a.ts", "/** Explains a. */\nexport const a = 1;\n// last words\n")).toEqual([
      "/** Explains a. */",
      "// last words",
    ]);
  });

  it("finds a comment inside JSX", () => {
    expect(textsOf("a.tsx", "export const A = () => <div>{/* hidden */}</div>;\n")).toEqual([
      "/* hidden */",
    ]);
  });

  it("ignores comment-like text inside strings, templates and JSX text", () => {
    const code = [
      'const url = "https://example.com/* not */";',
      "const path = `a//b`;",
      "export const A = () => <p>Visit http://example.com // not a comment</p>;",
      "",
    ].join("\n");

    expect(findComments("a.tsx", code)).toEqual([]);
  });

  it("allows the tool directives the rules permit", () => {
    const code = '/// <reference types="vite/client" />\n/** @type {import("x").Config} */\n';

    expect(findComments("config.mjs", code)).toEqual([]);
  });
});

describe("findComments in other files", () => {
  it("finds comments in CSS", () => {
    expect(findComments("a.css", ".a {\n  color: red; /* brand */\n}\n")).toEqual([
      { line: 2, text: "/* brand */" },
    ]);
  });

  it("finds hash comments in YAML, Dockerfiles, ignore files and .env.example", () => {
    expect(textsOf("ci.yml", "# build\nname: ci\n")).toEqual(["# build"]);
    expect(textsOf("Dockerfile", "FROM node\n  # install\n")).toEqual(["  # install"]);
    expect(textsOf(".gitignore", "# deps\nnode_modules\n")).toEqual(["# deps"]);
    expect(textsOf(".env.example", "# url\nAPI_URL=x\n")).toEqual(["# url"]);
  });

  it("allows the Dockerfile syntax line and a shebang", () => {
    expect(findComments("Dockerfile", "# syntax=docker/dockerfile:1\nFROM node\n")).toEqual([]);
    expect(findComments("run.yml", "#!/bin/sh\n")).toEqual([]);
  });

  it("ignores files that can't hold comments, like Markdown and JSON", () => {
    expect(findComments("README.md", "# Title\n")).toEqual([]);
    expect(findComments("package.json", '{ "a": "// b" }')).toEqual([]);
  });
});
