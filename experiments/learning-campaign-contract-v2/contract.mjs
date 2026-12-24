import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { compileSubset } from './schema-subset.mjs';

export const VERSION = '2.0-experimental';
export function insist(condition, message) { if (!condition) throw Error(message); }
export const clone = x => structuredClone(x);
export function canonical(x) {
  if (x === null || typeof x === 'string' || typeof x === 'boolean') return JSON.stringify(x);
  if (typeof x === 'number' && Number.isFinite(x)) return JSON.stringify(x);
  if (Array.isArray(x)) return '[' + Array.from(x, canonical).join(',') + ']';
  if (x && typeof x === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(x)))
    return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canonical(x[k])).join(',') + '}';
  throw Error('not a JSON value');
}
export const hash = x => createHash('sha256').update(canonical(x), 'utf8').digest('hex');
const validators = new Map();
export function shape(name, value) {
  if (!validators.has(name)) {
    const schema = JSON.parse(readFileSync(new URL('./schemas/' + name + '.schema.json', import.meta.url), 'utf8'));
    validators.set(name, compileSubset(schema));
  }
  canonical(value);
  const errors = validators.get(name)(value);
  insist(!errors.length, name + ': ' + errors.slice(0, 3).join('; '));
  return value;
}
const key = n => n.kind + ':' + n.ref;
const sort = xs => [...xs].sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);

// Dependencies are explicit forward content dependencies, not parent backlinks.
export class ContentGraph {
  #nodes = new Map();
  constructor(nodes) {
    for (const input of nodes) {
      const n = clone(shape('contentNode', input));
      insist(!this.#nodes.has(key(n)), 'duplicate content node');
      insist(new Set(n.dependencies.map(key)).size === n.dependencies.length, 'duplicate dependency');
      this.#nodes.set(key(n), n);
    }
    for (const n of this.#nodes.values()) this.manifest(n.kind, n.ref);
  }
  get(kind, ref) {
    const n = this.#nodes.get(kind + ':' + ref);
    insist(n, 'missing content ' + kind + ':' + ref);
    return clone(n);
  }
  manifest(kind, ref) {
    const visiting = new Set(), done = new Map();
    const walk = (k, r) => {
      const id = k + ':' + r;
      insist(!visiting.has(id), 'dependency cycle');
      if (done.has(id)) return;
      visiting.add(id);
      const n = this.get(k, r);
      for (const d of n.dependencies) walk(d.kind, d.ref);
      done.set(id, { kind: k, ref: r, hash: hash({ ...n, dependencies: sort(n.dependencies) }) });
      visiting.delete(id);
    };
    walk(kind, ref);
    return sort(done.values());
  }
  dependencyHash(kind, ref) { return hash(this.manifest(kind, ref)); }
}

// This is an experiment with a trusted in-process caller, not an auth service.
export class PublicationLedger {
  #graph; #reviews = new Map(); #heads = new Map(); #publications = new Map(); #lifecycle = [];
  constructor(graph) { this.#graph = graph; }
  review(input) {
    const r = clone(shape('review', input)), scope = r.targetType + ':' + r.targetRef;
    insist(!this.#reviews.has(r.id), 'duplicate review');
    const n = this.#graph.get(r.targetType, r.targetRef);
    insist(r.targetHash === hash(n.body) && r.dependencyHash === this.#graph.dependencyHash(r.targetType, r.targetRef),
      'review content mismatch');
    insist(this.#heads.get(scope) === r.supersedesId, 'review head conflict');
    this.#reviews.set(r.id, r); this.#heads.set(scope, r.id);
    return clone(r);
  }
  publish(input) {
    const p = clone(shape('publication', input));
    insist(!this.#publications.has(p.id), 'duplicate publication');
    const manifest = this.#graph.manifest('campaign', p.campaignRef);
    insist(hash(manifest) === p.manifestHash, 'manifest mismatch');
    const required = manifest.filter(n => !['source', 'evidence'].includes(n.kind));
    insist(p.reviewIds.length === required.length, 'review coverage mismatch');
    for (const n of required) {
      const head = this.#heads.get(n.kind + ':' + n.ref);
      const r = this.#reviews.get(head);
      insist(r && p.reviewIds.includes(head) && r.decision === 'approved' &&
        r.dependencyHash === this.#graph.dependencyHash(n.kind, n.ref), 'current approval missing');
    }
    this.#publications.set(p.id, { publication: p, manifest: clone(manifest) });
    this.#lifecycle.push({ contractVersion: VERSION, id: 'pub-' + hash(p.id).slice(0, 24),
      publicationId: p.id, type: 'Published', reason: 'approved snapshot', recordedAt: p.recordedAt });
    return clone(p);
  }
  revoke(input) {
    const e = clone(shape('lifecycle', input));
    insist(e.type === 'Revoked' && this.#publications.has(e.publicationId), 'invalid revocation');
    insist(!this.#lifecycle.some(x => x.id === e.id) && !this.isRevoked(e.publicationId), 'duplicate revocation');
    this.#lifecycle.push(e);
  }
  isRevoked(id) { return this.#lifecycle.some(e => e.publicationId === id && e.type === 'Revoked'); }
  publication(id) {
    insist(this.#publications.has(id), 'unknown publication');
    return clone(this.#publications.get(id));
  }
  lifecycle() { return clone(this.#lifecycle); }
  reviewRecord(id) { insist(this.#reviews.has(id), 'unknown review'); return clone(this.#reviews.get(id)); }
  content(kind, ref, publicationId) {
    const p = this.publication(publicationId);
    insist(p.manifest.some(n => n.kind === kind && n.ref === ref), 'content outside publication');
    return this.#graph.get(kind, ref).body;
  }
}
