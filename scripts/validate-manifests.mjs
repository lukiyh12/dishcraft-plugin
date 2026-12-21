import { readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const name = 'dishcraft';
const endpoint = 'https://trydishcraft.com/mcp';
const endpointHost = new URL(endpoint).hostname;
const skillFile = 'skills/dishcraft/SKILL.md';
const pluginFiles = ['plugin.json', '.claude-plugin/plugin.json', '.cursor-plugin/plugin.json'];
const mcpFiles = ['mcp_config.json', '.mcp.json'];
const errors = [];
const report = (file, message) => errors.push(file + ': ' + message);

function read(file) {
  try {
    return readFileSync(resolve(root, file), 'utf8');
  } catch {
    report(file, 'could not read file');
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readManifest(file) {
  const text = read(file);
  if (text === undefined) return;
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    report(file, 'invalid JSON');
    return;
  }
  if (!isObject(value)) {
    report(file, 'expected a JSON object');
    return;
  }
  inspect(file, value);
  return value;
}

const email = /[a-z0-9.!#$%&'*+/=?^_~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const credentials = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(?:github_pat_|gh[pousr]_|xox[baprs]-|sk-(?:proj-)?|AIza|(?:AKIA|ASIA))[a-z0-9_-]{16,}\b/i,
  /\beyJ[a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+\b/i,
  /\bBearer[ \t]+[a-z0-9._~+/-]{8,}={0,2}(?![a-z0-9._~+/=$-])/i,
  /\bAuthorization[ \t]*:[ \t]*Basic[ \t]+[a-z0-9+/]+=*/i,
  /\bhttps?:\/\/[^/\s@]+:[^/\s@]+@/i,
  /[?&](?:access_token|api_key|client_secret|token|password)=[^&#\s]+/i,
  /\b(?:api[_-]?key|(?:access|refresh|auth)[_-]?token|client[_-]?secret|password)[ \t]*[:=][ \t]*["']?[a-z0-9._~+/-]{4,}/i,
];
const secretKey = /(?:^|_)(?:authorization|api_?key|(?:access_|refresh_|auth_|id_|session_)?token|secret|password|private_?key|credential)s?$/i;
const envReference = /^\s*(?:(?:Bearer|Basic)\s+)?\$\{(?:env:)?[a-z_][a-z0-9_]*\}\s*$/i;

function inspectText(file, text) {
  if ([...text.matchAll(email)].some(([address]) => address.toLowerCase() !== 'support@trydishcraft.com')) {
    report(file, 'unexpected email address');
  }
  if (credentials.some((pattern) => pattern.test(text))) {
    report(file, 'possible hardcoded credential');
  }
}

function isInside(path) {
  const fromRoot = relative(root, path);
  return fromRoot !== '..' && !fromRoot.startsWith('..' + sep) && !isAbsolute(fromRoot);
}

function checkPath(file, field, value) {
  try {
    if (typeof value !== 'string' || !value.trim() || isAbsolute(value)) throw new Error();
    const path = resolve(root, value);
    if (!isInside(path) || !isInside(realpathSync(path))) throw new Error();
    const stat = statSync(path);
    if (stat.isFile() || (field === 'skills' && stat.isDirectory())) return;
  } catch {
    // Do not print path values, which may contain credentials.
  }
  report(file, field + ' must reference an existing path inside the repository');
}

function inspect(file, value) {
  if (typeof value === 'string') inspectText(file, value);
  else if (Array.isArray(value)) value.forEach((entry) => inspect(file, entry));
  else if (isObject(value)) {
    for (const [key, entry] of Object.entries(value)) {
      inspectText(file, key);
      const normalizedKey = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replaceAll('-', '_');
      if (secretKey.test(normalizedKey) && entry != null && entry !== '' &&
          !(typeof entry === 'string' && envReference.test(entry))) {
        report(file, 'possible hardcoded credential in a sensitive field');
      }
      if (['icon', 'logo', 'skill', 'skills'].includes(key)) {
        for (const path of Array.isArray(entry) && key === 'skills' ? entry : [entry]) {
          checkPath(file, key, path);
        }
      }
      inspect(file, entry);
    }
  }
}

const plugins = pluginFiles.map(readManifest);
for (const [index, plugin] of plugins.entries()) {
  if (!plugin) continue;
  const file = pluginFiles[index];
  if (plugin.name !== name) report(file, 'name must be dishcraft');
  for (const field of ['version', 'repository', 'license']) {
    if (typeof plugin[field] !== 'string' || !plugin[field].trim()) {
      report(file, field + ' must be a nonempty string');
    } else if (index !== 0 && plugin[field] !== plugins[0]?.[field]) {
      report(file, field + ' must match plugin.json');
    }
  }
}

for (const file of mcpFiles) {
  const config = readManifest(file);
  if (!config) continue;
  const server = config.mcpServers?.[name];
  const urlField = file === '.mcp.json' ? 'url' : 'serverUrl';
  if (!isObject(server) || server[urlField] !== endpoint ||
      ['url', 'serverUrl'].some((field) => Object.hasOwn(server, field) && server[field] !== endpoint)) {
    report(file, 'mcpServers.dishcraft.' + urlField + ' must be ' + endpoint);
  }
  if (file === '.mcp.json' && server?.type !== 'http') {
    report(file, 'mcpServers.dishcraft.type must be http');
  }
}

function readSkillFrontmatter(text) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  if (frontmatter === undefined) return;
  const fields = new Map();
  let block = false;
  for (const line of frontmatter.split(/\r?\n/)) {
    if (/^\s*(?:#.*)?$/.test(line) || (block && /^ +\S/.test(line))) continue;
    const field = line.match(/^([a-z][a-z0-9_-]*):(?:[ \t]+(.*)|$)/i);
    if (!field || fields.has(field[1])) return;
    const [, key, value = ''] = field;
    const quoted = value.match(/^(?:"((?:[^"\\]|\\.)*)"|'((?:[^']|'')*)')(?:[ \t]+#.*)?[ \t]*$/);
    const plain = value.replace(/(?:^|[ \t]+)#.*$/, '').trimEnd();
    block = !quoted && /^[>|](?:[+-][1-9]?|[1-9][+-]?)?$/.test(plain);
    if (!quoted && !block && (/^["'|>]/.test(plain) || /:(?:[ \t]|$)/.test(plain))) return;
    fields.set(key, quoted ? (quoted[1] ?? quoted[2]) : plain);
  }
  return fields;
}

const skill = read(skillFile);
if (skill !== undefined) {
  inspectText(skillFile, skill);
  const frontmatter = readSkillFrontmatter(skill);
  if (!frontmatter) {
    report(skillFile, 'invalid or unsupported frontmatter');
  } else if (frontmatter.get('name') !== name) {
    report(skillFile, 'frontmatter name must be dishcraft');
  }
  const urls = [...skill.matchAll(/`(https?:\/\/[^`\s]+)`|(https?:\/\/[^\s<>"'`)\]]+)/gi)]
    .map(([, code, bare]) => code ?? bare.replace(/[.,;!]+$/, ''));
  const mcpUrls = urls.filter((url) => {
    try {
      const { hostname, pathname } = new URL(url);
      return hostname === endpointHost && /^\/mcp(?:[/.]|$)/i.test(pathname);
    } catch {
      return false;
    }
  });
  if (!mcpUrls.length || mcpUrls.some((url) => url !== endpoint)) {
    report(skillFile, 'MCP URL must be ' + endpoint);
  }
}

if (errors.length > 0) {
  console.error([...new Set(errors)].join('\n'));
  process.exitCode = 1;
} else {
  console.log('Validated 6 Dishcraft manifests.');
}
