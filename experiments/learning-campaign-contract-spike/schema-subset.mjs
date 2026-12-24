// Strict, local-only implementation of the keywords used by the v1 spike schema.
// This is intentionally not a general JSON Schema implementation.
const own = (o, k) => Object.hasOwn(o, k);
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const equal = (a, b) => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => equal(v, b[i]));
  if (object(a) && object(b)) return Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(k => own(b, k) && equal(a[k], b[k]));
  return a === b;
};
const keywords = new Set(['$schema', '$defs', '$ref', 'title', 'type', 'const', 'enum',
  'pattern', 'minLength', 'minimum', 'maximum', 'minItems', 'uniqueItems', 'items',
  'properties', 'required', 'additionalProperties', 'propertyNames', 'allOf', 'anyOf',
  'oneOf', 'not', 'if', 'then', 'else']);

export function compileSubset(root) {
  function resolve(ref) {
    if (!ref.startsWith('#/$defs/') || ref.slice(8).includes('/')) throw Error('Unsupported reference ' + ref);
    const rule = root.$defs?.[ref.slice(8)];
    if (!rule) throw Error('Missing schema reference ' + ref);
    return rule;
  }
  function inspect(s, seen = new Set()) {
    if (typeof s === 'boolean') return;
    if (!object(s)) throw Error('Invalid schema');
    if (seen.has(s)) return;
    seen.add(s);
    for (const k of Object.keys(s)) if (!keywords.has(k)) throw Error('Unsupported schema keyword ' + k);
    if (s.$schema && s.$schema !== 'https://json-schema.org/draft/2020-12/schema') throw Error('Unsupported dialect');
    if (s.type && !['object', 'array', 'string', 'number', 'integer', 'boolean', 'null'].includes(s.type)) throw Error('Unsupported type');
    if (s.$ref) inspect(resolve(s.$ref), seen);
    if (s.pattern) new RegExp(s.pattern, 'u');
    for (const k of ['$defs', 'properties']) if (s[k]) Object.values(s[k]).forEach(v => inspect(v, seen));
    for (const k of ['items', 'additionalProperties', 'propertyNames', 'not', 'if', 'then', 'else'])
      if (own(s, k)) inspect(s[k], seen);
    for (const k of ['allOf', 'anyOf', 'oneOf']) if (s[k]) s[k].forEach(v => inspect(v, seen));
  }
  inspect(root);
  function check(s, x, p) {
    if (s === true) return [];
    if (s === false) return [p + ': forbidden'];
    const errors = [];
    const fail = why => errors.push(p + ': ' + why);
    if (s.$ref) errors.push(...check(resolve(s.$ref), x, p));
    const types = { object: object(x), array: Array.isArray(x), string: typeof x === 'string',
      number: typeof x === 'number' && Number.isFinite(x), integer: Number.isInteger(x),
      boolean: typeof x === 'boolean', null: x === null };
    if (s.type && !types[s.type]) fail('expected ' + s.type);
    if (own(s, 'const') && !equal(x, s.const)) fail('const');
    if (s.enum && !s.enum.some(v => equal(x, v))) fail('enum');
    if (typeof x === 'string') {
      if (s.minLength !== undefined && [...x].length < s.minLength) fail('minLength');
      if (s.pattern && !new RegExp(s.pattern, 'u').test(x)) fail('pattern');
    }
    if (typeof x === 'number') {
      if (s.minimum !== undefined && x < s.minimum) fail('minimum');
      if (s.maximum !== undefined && x > s.maximum) fail('maximum');
    }
    if (Array.isArray(x)) {
      if (s.minItems !== undefined && x.length < s.minItems) fail('minItems');
      if (s.uniqueItems && x.some((v, i) => x.slice(0, i).some(w => equal(v, w)))) fail('uniqueItems');
      if (own(s, 'items')) x.forEach((v, i) => errors.push(...check(s.items, v, p + '/' + i)));
    }
    if (object(x)) {
      for (const k of s.required ?? []) if (!own(x, k)) fail('missing ' + k);
      for (const [k, v] of Object.entries(x)) {
        if (s.propertyNames) errors.push(...check(s.propertyNames, k, p + '/<key>'));
        if (s.properties && own(s.properties, k)) errors.push(...check(s.properties[k], v, p + '/' + k));
        else if (own(s, 'additionalProperties')) errors.push(...check(s.additionalProperties, v, p + '/' + k));
      }
    }
    if (s.allOf) for (const sub of s.allOf) errors.push(...check(sub, x, p));
    if (s.anyOf && !s.anyOf.some(sub => !check(sub, x, p).length)) fail('anyOf');
    if (s.oneOf && s.oneOf.filter(sub => !check(sub, x, p).length).length !== 1) fail('oneOf');
    if (s.not && !check(s.not, x, p).length) fail('not');
    if (s.if) {
      const branch = check(s.if, x, p).length ? s.else : s.then;
      if (branch !== undefined) errors.push(...check(branch, x, p));
    }
    return errors;
  }
  return value => check(root, value, '$');
}
