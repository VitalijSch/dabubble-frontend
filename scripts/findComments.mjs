import ts from "typescript";

const SCRIPT_FILE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/;
const STYLE_FILE = /\.css$/;
const HASH_COMMENT_FILE = /(\.ya?ml|Dockerfile|\.env\.example|ignore)$/;

const TOOL_DIRECTIVES = [/^\/\/\/ <reference /, /^\/\*\* @type \{.+\} \*\/$/];
const HASH_COMMENT_LINE = /^\s*#(?!!)(?! syntax=)/;
const STYLE_COMMENT = /\/\*[\s\S]*?\*\//g;

export function findComments(fileName, text) {
  if (SCRIPT_FILE.test(fileName)) return scriptComments(fileName, text);
  if (STYLE_FILE.test(fileName)) return styleComments(text);
  if (HASH_COMMENT_FILE.test(fileName)) return hashComments(text);
  return [];
}

function scriptComments(fileName, text) {
  const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  return onePerPosition(commentRangesBefore(sourceFile, text))
    .map((range) => ({ line: lineAt(text, range.pos), text: text.slice(range.pos, range.end) }))
    .filter((comment) => !isToolDirective(comment.text));
}

function commentRangesBefore(node, text) {
  if (node.kind === ts.SyntaxKind.JsxText) return [];
  const ownRanges = [
    ...(ts.getTrailingCommentRanges(text, node.pos) ?? []),
    ...(ts.getLeadingCommentRanges(text, node.pos) ?? []),
  ];
  const childRanges = node.getChildren().flatMap((child) => commentRangesBefore(child, text));
  return [...ownRanges, ...childRanges];
}

function onePerPosition(ranges) {
  const rangeAtPosition = new Map(ranges.map((range) => [range.pos, range]));
  return [...rangeAtPosition.values()].sort((first, second) => first.pos - second.pos);
}

function isToolDirective(comment) {
  return TOOL_DIRECTIVES.some((directive) => directive.test(comment));
}

function styleComments(text) {
  return [...text.matchAll(STYLE_COMMENT)].map((match) => ({
    line: lineAt(text, match.index),
    text: match[0],
  }));
}

function hashComments(text) {
  return text
    .split("\n")
    .map((line, index) => ({ line: index + 1, text: line }))
    .filter((line) => HASH_COMMENT_LINE.test(line.text));
}

function lineAt(text, position) {
  return text.slice(0, position).split("\n").length;
}
