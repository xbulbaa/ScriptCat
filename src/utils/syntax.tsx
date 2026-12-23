import React from 'react';
import { LanguageId } from '../types';

const KEYWORDS: Record<LanguageId, Set<string>> = {
  python: new Set([
    'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
    'True', 'False', 'None', 'import', 'from', 'as', 'class', 'break', 'continue', 'pass',
    'try', 'except', 'with', 'lambda', 'is',
  ]),
  javascript: new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'of', 'in',
    'true', 'false', 'null', 'undefined', 'async', 'await', 'new', 'class', 'export', 'import',
    'from', 'try', 'catch', 'typeof', 'break', 'continue',
  ]),
  typescript: new Set([
    'const', 'let', 'function', 'return', 'if', 'else', 'type', 'interface', 'extends', 'implements',
    'readonly', 'as', 'keyof', 'typeof', 'string', 'number', 'boolean', 'void', 'never', 'unknown',
    'any', 'null', 'undefined', 'true', 'false', 'enum', 'export', 'import', 'generic',
  ]),
  web: new Set([
    'display', 'flex', 'grid', 'justify-content', 'align-items', 'gap', 'color', 'background',
    'background-color', 'padding', 'margin', 'border', 'border-radius', 'font-size', 'font-weight',
    'grid-template-columns', 'flex-direction', 'center', 'space-between', 'column', 'row', 'none', 'solid',
  ]),
  sql: new Set([
    'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'ORDER', 'BY', 'ASC', 'DESC', 'LIMIT',
    'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'JOIN', 'INNER',
    'LEFT', 'RIGHT', 'ON', 'AS', 'GROUP', 'HAVING', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'DISTINCT',
    'NULL', 'IS', 'LIKE', 'IN', 'BETWEEN',
    'select', 'from', 'where', 'order', 'by', 'limit', 'join', 'on', 'group', 'having', 'count', 'as',
  ]),
  cpp: new Set([
    'int', 'double', 'float', 'char', 'bool', 'void', 'auto', 'const', 'if', 'else', 'for', 'while',
    'return', 'class', 'struct', 'public', 'private', 'namespace', 'using', 'include', 'true', 'false',
    'nullptr', 'new', 'delete', 'switch', 'case', 'break', 'continue', 'std',
  ]),
  java: new Set([
    'public', 'private', 'protected', 'static', 'final', 'void', 'class', 'interface', 'extends',
    'implements', 'new', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'int',
    'double', 'boolean', 'char', 'long', 'true', 'false', 'null', 'this', 'super', 'try', 'catch',
  ]),
  csharp: new Set([
    'using', 'namespace', 'class', 'public', 'private', 'static', 'void', 'int', 'double', 'string',
    'bool', 'var', 'const', 'if', 'else', 'for', 'foreach', 'in', 'while', 'return', 'new', 'true',
    'false', 'null', 'async', 'await', 'try', 'catch', 'get', 'set', 'override', 'virtual',
  ]),
};

const BUILTINS: Record<LanguageId, Set<string>> = {
  python: new Set(['print', 'len', 'range', 'type', 'int', 'str', 'float', 'list', 'dict', 'set', 'sum', 'max', 'min', 'append', 'input']),
  javascript: new Set(['console', 'log', 'map', 'filter', 'reduce', 'push', 'pop', 'length', 'Promise', 'fetch', 'JSON', 'Math', 'Object', 'Array', 'parseInt', 'querySelector', 'addEventListener']),
  typescript: new Set(['Array', 'Record', 'Partial', 'Pick', 'Omit', 'Readonly', 'Promise', 'console', 'log', 'length']),
  web: new Set(['div', 'span', 'section', 'header', 'main', 'footer', 'nav', 'article', 'h1', 'h2', 'p', 'a', 'img', 'ul', 'li', 'button', 'form', 'input', 'label', 'class', 'id', 'href', 'src', 'alt']),
  sql: new Set(['INTEGER', 'TEXT', 'VARCHAR', 'BOOLEAN', 'PRIMARY', 'KEY', 'DATE', 'INT']),
  cpp: new Set(['cout', 'cin', 'endl', 'string', 'vector', 'push_back', 'size', 'main', 'iostream']),
  java: new Set(['System', 'out', 'println', 'String', 'ArrayList', 'List', 'Map', 'HashMap', 'main', 'length', 'size', 'add']),
  csharp: new Set(['Console', 'WriteLine', 'List', 'Dictionary', 'Add', 'Count', 'Length', 'Main', 'Linq', 'Where', 'Select', 'Task']),
};

export function highlightLine(line: string, lang: LanguageId): React.ReactNode {
  const kw = KEYWORDS[lang];
  const bi = BUILTINS[lang];

  // Handle single-line comments
  const commentMarker = lang === 'python' ? '#' : lang === 'sql' ? '--' : '//';
  const commentIdx = findCommentStart(line, commentMarker);
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  // Tokenize strings, HTML tags, numbers, words, punctuation
  const regex = /('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`|<\/?[a-zA-Z0-9-]+|\/?>|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_][a-zA-Z0-9_-]*\b|\s+|[^\s])/g;
  const tokens: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = regex.exec(codePart)) !== null) {
    const tok = match[0];
    if (tok.startsWith("'") || tok.startsWith('"') || tok.startsWith('`')) {
      tokens.push(<span key={i++} className="text-[#9ec5a8]">{tok}</span>);
    } else if (/^<\/?[a-zA-Z0-9-]+/.test(tok) || tok === '/>' || tok === '>') {
      tokens.push(<span key={i++} className="text-[#93b7da]">{tok}</span>);
    } else if (/^\d/.test(tok)) {
      tokens.push(<span key={i++} className="text-[#dfc095]">{tok}</span>);
    } else if (kw.has(tok)) {
      tokens.push(<span key={i++} className="text-[#e2e5ec] font-semibold">{tok}</span>);
    } else if (bi.has(tok)) {
      tokens.push(<span key={i++} className="text-[#a8bcd8]">{tok}</span>);
    } else {
      tokens.push(<span key={i++} className="text-[#b8becb]">{tok}</span>);
    }
  }

  if (commentPart) {
    tokens.push(<span key={i++} className="italic text-[#757c8d]">{commentPart}</span>);
  }

  return tokens;
}

function findCommentStart(line: string, marker: string): number {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble && line[i - 1] !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && line[i - 1] !== '\\') inDouble = !inDouble;
    else if (!inSingle && !inDouble && line.startsWith(marker, i)) {
      // Avoid treating CSS hex colors like #fff or HTML comments as python #
      return i;
    }
  }
  return -1;
}

export function normalizeCodeAnswer(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*([(),:;{}=+\-*/<>])\s*/g, '$1')
    .replace(/"/g, "'")
    .replace(/;+$/, '');
}
