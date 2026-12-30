function __upxClass(C) { return new Proxy(C, { apply(t, _, a) { return Reflect.construct(t, a); } }); }
function __upxAttachRecv(T, name, fn) { if (typeof T === 'function' && T.prototype) { T.prototype[name] = function(...a) { return fn(this, ...a); }; } }
function __upxIn(k, obj) { if (obj == null) return false; if (Array.isArray(obj)) return obj.some((x) => __upxEq(x, k)); if (typeof obj === 'string') return obj.includes(String(k)); if (obj instanceof Set) return obj.has(k); if (obj.__upxIsMap || obj instanceof Map) return obj.has(k); if (typeof obj === 'object') return k in obj; return false; }
function __upxCmp(a, b) { if (typeof a === 'number' && typeof b === 'number') return a - b; const sa = String(a), sb = String(b); return sa < sb ? -1 : (sa > sb ? 1 : 0); }
function __upxPowInt(a, b) { const e = Math.trunc(b); if (e < 0) return 0; return Math.trunc(Math.pow(a, e)); }
function __upxUshr(a, b) { const s = BigInt(Math.trunc(b) & 63); return Number(BigInt.asIntN(64, BigInt.asUintN(64, BigInt(Math.trunc(a))) >> s)); }
function __upxListRepeat(arr, n) { const c = Math.max(0, Math.trunc(n)); const out = []; for (let i = 0; i < c; i++) for (let j = 0; j < arr.length; j++) out.push(arr[j]); return out; }
function __upxVecOp(op, a, b) {
  if (a && a._upxSimd && b && b._upxSimd) {
    if (op === '+') return a.add(b);
    if (op === '-') return a.sub(b);
    if (op === '*') return a.mul(b);
    if (op === '/') return a.div(b);
  }
  if (op === '*' && a && a._upxSimd && typeof b === 'number') return a.scale(b);
  if (op === '*' && typeof a === 'number' && b && b._upxSimd) return b.scale(a);
  if (Array.isArray(a) && Array.isArray(b)) {
    const n = Math.min(a.length, b.length), out = new Array(n);
    if (op === '+') { for (let i = 0; i < n; i++) out[i] = a[i] + b[i]; return out; }
    if (op === '-') { for (let i = 0; i < n; i++) out[i] = a[i] - b[i]; return out; }
    if (op === '*') { for (let i = 0; i < n; i++) out[i] = a[i] * b[i]; return out; }
    if (op === '/') { for (let i = 0; i < n; i++) out[i] = a[i] / b[i]; return out; }
  }
  if (op === '*' && Array.isArray(a) && typeof b === 'number') return a.map((x) => x * b);
  if (op === '*' && typeof a === 'number' && Array.isArray(b)) return b.map((x) => a * x);
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  return a / b;
}
function __upxMatMul(a, b) {
  if (a && a._upxSimd && b && b._upxSimd) return a.dot(b);
  if (Array.isArray(a) && a.length > 0 && Array.isArray(a[0])) {
    if (Array.isArray(b) && b.length > 0 && Array.isArray(b[0])) {
      const rA = a.length, cA = a[0].length, cB = b[0].length, out = [];
      for (let i = 0; i < rA; i++) {
        const row = [];
        for (let j = 0; j < cB; j++) { let s = 0; for (let k = 0; k < cA; k++) s += a[i][k] * b[k][j]; row.push(s); }
        out.push(row);
      }
      return out;
    }
    return a.map((row) => { let s = 0; const n = Math.min(row.length, b.length); for (let i = 0; i < n; i++) s += row[i] * b[i]; return s; });
  }
  let s = 0; const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) s += a[i] * b[i]; return s;
}
function __upxStrReplace(s, a, b) { if (typeof s === 'string' && typeof a === 'string') return s.replaceAll(a, b); return s.replace(a, b); }
function __upxAny(r, ...a) { return Array.isArray(r) ? r.some(...a) : r.any(...a); }
function __upxAll(r, ...a) { return Array.isArray(r) ? r.every(...a) : r.all(...a); }
function __upxCountOnes(n) { let v = BigInt.asUintN(64, BigInt(Math.trunc(n))), c = 0; while (v) { v &= v - 1n; c++; } return c; }
function __upxLeadingZeros(n) { let v = BigInt.asUintN(64, BigInt(Math.trunc(n))); if (v === 0n) return 64; let c = 0; for (let i = 63n; i >= 0n; i--) { if ((v >> i) & 1n) break; c++; } return c; }
function __upxTrailingZeros(n) { let v = BigInt.asUintN(64, BigInt(Math.trunc(n))); if (v === 0n) return 64; let c = 0; while ((v & 1n) === 0n) { v >>= 1n; c++; } return c; }
function __upxRotateLeft(n, k) { const v = BigInt.asUintN(64, BigInt(Math.trunc(n))), s = BigInt(k & 63); return Number(BigInt.asIntN(64, ((v << s) | (v >> (64n - s))) & 0xffffffffffffffffn)); }
function __upxRotateRight(n, k) { const v = BigInt.asUintN(64, BigInt(Math.trunc(n))), s = BigInt(k & 63); return Number(BigInt.asIntN(64, ((v >> s) | (v << (64n - s))) & 0xffffffffffffffffn)); }
function __upxSwapBytes(n) { let v = BigInt.asUintN(64, BigInt(Math.trunc(n))), r = 0n; for (let i = 0; i < 8; i++) { r = (r << 8n) | (v & 0xffn); v >>= 8n; } return Number(BigInt.asIntN(64, r)); }
function __upxEntries(x) {
  if (x == null) return [];
  if (x._upxSpan) return Array.from(x.toStr()).entries();
  if (x.__upxIsMap || x instanceof Map) return x.entries();
  if (x instanceof __UpxBytes || x instanceof __UpxByteBuf) { const a = []; const n = x.len(); for (let i = 0; i < n; i++) a.push([i, x.get(i)]); return a; }
  if (typeof x === 'string' || x instanceof Set) return Array.from(x).entries();
  if (typeof x.entries === 'function') return x.entries();
  if (typeof x === 'object' && typeof x[Symbol.iterator] !== 'function') return Object.entries(x);
  return Array.from(x).entries();
}
function __upxIter(x) {
  if (x == null) return [];
  if (x._upxSpan) return x.toStr();
  if (x.__upxIsMap || x instanceof Map) return x.keys();
  if (Array.isArray(x)) return (x.length > 0 && x[0] && x[0]._upxSimd) ? x.map(__upxCopy) : x;
  if (typeof x === 'object' && typeof x[Symbol.iterator] !== 'function') return Object.keys(x);
  return x;
}
function __upxFreeze(x) {
  if (x == null || typeof x !== 'object') return x;
  if (typeof x.__upxFreezeClone === 'function') return x.__upxFreezeClone();
  if (typeof x.__upxFreezeSelf === 'function') { x.__upxFreezeSelf(); return x; }
  if (x instanceof Map || x instanceof Set) {
    const _deny = () => { throw new TypeError('E_FROZEN_MUT: cannot mutate frozen collection'); };
    for (const fn of ['set', 'add', 'delete', 'clear', 'addAll', 'add_all', 'merge', 'extend']) {
      if (typeof x[fn] === 'function') Object.defineProperty(x, fn, { value: _deny, configurable: false });
    }
    return Object.freeze(x);
  }
  return Object.freeze(x);
}
function __upxCastInt(v, bits, signed) {
  const n = Math.trunc(Number(v));
  if (bits === 4) return signed ? (((n & 15) ^ 8) - 8) : (n & 15);
  if (bits === 8) return signed ? (((n & 255) ^ 128) - 128) : (n & 255);
  if (bits === 16) return signed ? (((n & 65535) ^ 32768) - 32768) : (n & 65535);
  if (bits === 32) return signed ? (n | 0) : (n >>> 0);
  return n;
}
function __upxPadArray(arr, wantLen, fill) {
  const out = Array.isArray(arr) ? arr.slice(0, wantLen) : [];
  while (out.length < wantLen) out.push(fill);
  return out;
}
function __upxMap(init, numKey = false) {
  const m = new Map(init || []);
  let _frozen = false;
  const _chk = () => { if (_frozen) throw new TypeError('E_FROZEN_MUT: cannot mutate frozen Map'); };
  return new Proxy(m, {
    get(t, p) {
      if (p === '__upxIsMap') return true;
      if (p === '__upxFreezeSelf') return () => { _frozen = true; };
      if (p === 'has') return (k) => t.has(k);
      if (p === 'get' || p === 'getOr' || p === 'get_or') return (k, d) => t.has(k) ? t.get(k) : (d !== undefined ? d : null);
      if (p === 'set') return (k, v) => { _chk(); t.set(k, v); return t; };
      if (p === 'take') return (k) => { _chk(); if (!t.has(k)) return null; const v = t.get(k); t.delete(k); return v; };
      if (p === 'delete' || p === 'remove') return (k) => { _chk(); return t.delete(k); };
      if (p === 'clear') return () => { _chk(); t.clear(); };
      if (p === 'isEmpty' || p === 'is_empty') return () => t.size === 0;
      if (p === 'keys') return () => Array.from(t.keys());
      if (p === 'values') return () => Array.from(t.values());
      if (p === 'entries') return () => Array.from(t.entries());
      if (p === 'size' || p === 'length') return t.size;
      if (p === 'len') return () => t.size;
      if (p === 'merge' || p === 'extend') return (o) => { _chk(); if (o) { const ents = (o.__upxIsMap || o instanceof Map) ? o.entries() : Object.entries(o); for (const [k, v] of ents) t.set(k, v); } };
      if (p === 'clone') return () => { const c = __upxMap(undefined, numKey); for (const [k, v] of t.entries()) c.set(k, v); return c; };
      if (p === Symbol.iterator) return () => t.keys();
      if (typeof p === 'symbol') { const v = t[p]; return typeof v === 'function' ? v.bind(t) : v; }
      if (t.has(p)) return t.get(p);
      if (typeof p === 'string' && p.length > 0) { const np = Number(p); if (!Number.isNaN(np) && String(np) === p && t.has(np)) return t.get(np); }
      return undefined;
    },
    set(t, p, v) { _chk(); if (typeof p === 'string' && p.length > 0 && !t.has(p)) { const np = Number(p); if (!Number.isNaN(np) && String(np) === p && (numKey || t.has(np) || (t.size > 0 && typeof t.keys().next().value === 'number'))) { t.set(np, v); return true; } } t.set(p, v); return true; },
    has(t, p) { if (t.has(p)) return true; if (typeof p === 'string' && p.length > 0) { const np = Number(p); if (!Number.isNaN(np) && String(np) === p && t.has(np)) return true; } return false; }
  });
}
class __UpxStrBuf {
  constructor() { this._p = []; this._len = 0; this._frozen = false; }
  __upxFreezeSelf() { this._frozen = true; }
  _chk() { if (this._frozen) throw new TypeError('E_FROZEN_MUT: cannot mutate frozen StrBuf'); }
  _push(s) { this._p.push(s); this._len += s.length; }
  append(s) { this._chk(); this._push(String(s)); return this; }
  appendByte(b) { this._chk(); this._push(String.fromCharCode(b & 255)); return this; }
  append_byte(b) { return this.appendByte(b); }
  appendInt(v) { this._chk(); this._push(String(Math.trunc(Number(v)))); return this; }
  append_int(v) { return this.appendInt(v); }
  appendFloat(v, prec) { this._chk(); const n = Number(v); if (prec === undefined) { this._push(String(n)); } else { const p = Math.min(20, Math.max(0, prec | 0)); this._push(Number.isFinite(n) ? n.toFixed(p) : String(n)); } return this; }
  append_float(v, prec) { return this.appendFloat(v, prec); }
  appendLine(s = '') { this._chk(); this._push(String(s) + '\n'); return this; }
  append_line(s = '') { return this.appendLine(s); }
  isEmpty() { return this._len === 0; }
  is_empty() { return this._len === 0; }
  str() { return this._p.join(''); }
  toStr() { return this._p.join(''); }
  to_str() { return this._p.join(''); }
  toString() { return this._p.join(''); }
  len() { return this._len; }
  clear() { this._chk(); this._p.length = 0; this._len = 0; return this; }
}
function __upxEq(a, b, d) {
  if (a && a._upxSpan) a = a.toStr();
  if (b && b._upxSpan) b = b.toStr();
  if (a && a._upxSimd && b && b._upxSimd) {
    if (a._v.length !== b._v.length || a._isInt !== b._isInt || a._bits !== b._bits) return false;
    for (let i = 0; i < a._v.length; i++) if (a._v[i] !== b._v[i]) return false;
    return true;
  }
  if ((d | 0) > 32) return a === b;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!__upxEq(a[i], b[i], (d | 0) + 1)) return false;
    return true;
  }
  if (a === b) return true;
  if (a == null || b == null) return a == null && b == null;
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  if (a && a._upxDate && b && b._upxDate) {
    return a.unix() === b.unix();
  }
  const aIsB = a._u8 instanceof Uint8Array || a instanceof Uint8Array;
  const bIsB = b._u8 instanceof Uint8Array || b instanceof Uint8Array;
  const aIsBB = Array.isArray(a._b);
  const bIsBB = Array.isArray(b._b);
  if ((aIsB && bIsB) || (aIsBB && bIsBB)) {
    const au = aIsB ? (a._u8 || a) : a._b;
    const bu = bIsB ? (b._u8 || b) : b._b;
    if (au.length !== bu.length) return false;
    for (let i = 0; i < au.length; i++) if (au[i] !== bu[i]) return false;
    return true;
  }
  if ((aIsB && bIsBB) || (aIsBB && bIsB)) return false;
  if (a instanceof Set && b instanceof Set) {
    if (a.size !== b.size) return false;
    for (const v of a) {
      if (b.has(v)) continue;
      if (v !== null && typeof v === 'object') {
        let found = false;
        for (const bv of b) if (__upxEq(v, bv, (d | 0) + 1)) { found = true; break; }
        if (found) continue;
      }
      return false;
    }
    return true;
  }
  const am = (a.__upxIsMap || a instanceof Map) ? a : null;
  const bm = (b.__upxIsMap || b instanceof Map) ? b : null;
  if (am || bm) {
    const ae = am ? Array.from(am.entries()) : ((Object.getPrototypeOf(a) === Object.prototype || Object.getPrototypeOf(a) === null) ? Object.entries(a) : null);
    const be = bm ? Array.from(bm.entries()) : ((Object.getPrototypeOf(b) === Object.prototype || Object.getPrototypeOf(b) === null) ? Object.entries(b) : null);
    if (!ae || !be || ae.length !== be.length) return false;
    const bMap = bm ? bm : new Map(be);
    for (let i = 0; i < ae.length; i++) if (!bMap.has(ae[i][0]) || !__upxEq(ae[i][1], bMap.get(ae[i][0]), (d | 0) + 1)) return false;
    return true;
  }
  const pa = Object.getPrototypeOf(a), pb = Object.getPrototypeOf(b);
  if ((pa === Object.prototype || pa === null) && (pb === Object.prototype || pb === null)) {
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (let i = 0; i < ka.length; i++) if (!Object.prototype.hasOwnProperty.call(b, ka[i]) || !__upxEq(a[ka[i]], b[ka[i]], (d | 0) + 1)) return false;
    return true;
  }
  return false;
}
if (!Array.prototype.clone) Object.defineProperty(Array.prototype, 'clone', { value: function() { return this.map(__upxCopy); }, configurable: true, writable: true });
if (!Array.prototype.extend) Object.defineProperty(Array.prototype, 'extend', { value: function(o) { if (o) for (let i = 0; i < o.length; i++) this.push(__upxCopy(o[i])); return this; }, configurable: true, writable: true });
if (!Array.prototype.append) Object.defineProperty(Array.prototype, 'append', { value: Array.prototype.push, configurable: true, writable: true });
if (!Array.prototype.clear) Object.defineProperty(Array.prototype, 'clear', { value: function() { this.length = 0; }, configurable: true, writable: true });
if (!Array.prototype.isEmpty) Object.defineProperty(Array.prototype, 'isEmpty', { value: function() { return this.length === 0; }, configurable: true, writable: true });
if (!Array.prototype.len) Object.defineProperty(Array.prototype, 'len', { value: function() { return this.length; }, configurable: true, writable: true });
if (!Array.prototype.first) Object.defineProperty(Array.prototype, 'first', { value: function() { return this.length > 0 ? __upxCopy(this[0]) : null; }, configurable: true, writable: true });
if (!Array.prototype.last) Object.defineProperty(Array.prototype, 'last', { value: function() { return this.length > 0 ? __upxCopy(this[this.length - 1]) : null; }, configurable: true, writable: true });
if (!Array.prototype.insert) Object.defineProperty(Array.prototype, 'insert', { value: function(i, v) { this.splice(Math.max(0, Math.min(this.length, i | 0)), 0, __upxCopy(v)); }, configurable: true, writable: true });
if (!Array.prototype.remove) Object.defineProperty(Array.prototype, 'remove', { value: function(i) { return (i >= 0 && i < this.length) ? this.splice(i, 1)[0] : null; }, configurable: true, writable: true });
if (!Array.prototype.swapRemove) Object.defineProperty(Array.prototype, 'swapRemove', { value: function(i) { if (i < 0 || i >= this.length) return null; const v = this[i]; const last = this.pop(); if (i < this.length) this[i] = last; return v; }, configurable: true, writable: true });
if (!Array.prototype.sum) Object.defineProperty(Array.prototype, 'sum', { value: function() { let s = 0; for (let i = 0; i < this.length; i++) s += this[i]; return s; }, configurable: true, writable: true });
if (!Array.prototype.minVal) Object.defineProperty(Array.prototype, 'minVal', { value: function() { if (!this.length) return null; let m = this[0]; for (let i = 1; i < this.length; i++) if (this[i] < m) m = this[i]; return m; }, configurable: true, writable: true });
if (!Array.prototype.maxVal) Object.defineProperty(Array.prototype, 'maxVal', { value: function() { if (!this.length) return null; let m = this[0]; for (let i = 1; i < this.length; i++) if (this[i] > m) m = this[i]; return m; }, configurable: true, writable: true });
if (!Array.prototype.take) Object.defineProperty(Array.prototype, 'take', { value: function(n) { return this.slice(0, Math.max(0, n | 0)); }, configurable: true, writable: true });
if (!Array.prototype.skip) Object.defineProperty(Array.prototype, 'skip', { value: function(n) { return this.slice(Math.max(0, n | 0)); }, configurable: true, writable: true });
if (!Array.prototype.unique) Object.defineProperty(Array.prototype, 'unique', { value: function() { const out = [], seenPrim = new Set(), seenObj = []; for (let i = 0; i < this.length; i++) { const v = this[i]; if (v !== null && typeof v === 'object') { if (!seenObj.some((o) => __upxEq(o, v))) { seenObj.push(v); out.push(v); } } else if (!seenPrim.has(v)) { seenPrim.add(v); out.push(v); } } return out; }, configurable: true, writable: true });
if (!Array.prototype.sortRange) Object.defineProperty(Array.prototype, 'sortRange', { value: function(lo, hi, cmp) { const s = Math.max(0, lo | 0), e = Math.min(this.length, hi | 0); if (e <= s) return this; const sub = this.slice(s, e); if (typeof cmp === 'function') sub.sort(cmp); else sub.sort((a, b) => (typeof a === 'number' && typeof b === 'number') ? (a - b) : (String(a) < String(b) ? -1 : (String(a) > String(b) ? 1 : 0))); for (let i = 0; i < sub.length; i++) this[s + i] = sub[i]; return this; }, configurable: true, writable: true });
function __upxToStr(v) { if (v == null) return 'nil'; if (typeof v.toStr === 'function') return v.toStr(); return String(v); }
if (!Number.prototype.toInt) Object.defineProperty(Number.prototype, 'toInt', { value: function() { return Math.trunc(this.valueOf()); }, configurable: true, writable: true });
if (!Number.prototype.toFloat) Object.defineProperty(Number.prototype, 'toFloat', { value: function(p) { const n = this.valueOf(); return p !== undefined ? n.toFixed(Math.max(0, Math.min(64, p | 0))) : n; }, configurable: true, writable: true });
if (!Number.prototype.isNaN) Object.defineProperty(Number.prototype, 'isNaN', { value: function() { return Number.isNaN(this.valueOf()); }, configurable: true, writable: true });
if (!Number.prototype.isInf) Object.defineProperty(Number.prototype, 'isInf', { value: function() { const n = this.valueOf(); return !Number.isFinite(n) && !Number.isNaN(n); }, configurable: true, writable: true });
if (!Number.prototype.isFinite) Object.defineProperty(Number.prototype, 'isFinite', { value: function() { return Number.isFinite(this.valueOf()); }, configurable: true, writable: true });
if (!Boolean.prototype.toInt) Object.defineProperty(Boolean.prototype, 'toInt', { value: function() { return this.valueOf() ? 1 : 0; }, configurable: true, writable: true });
if (!Boolean.prototype.toFloat) Object.defineProperty(Boolean.prototype, 'toFloat', { value: function(p) { const n = this.valueOf() ? 1 : 0; return p !== undefined ? n.toFixed(Math.max(0, Math.min(64, p | 0))) : n; }, configurable: true, writable: true });
function __upxCopy(x) {
  return (x && x._upxSimd) ? x.clone() : x;
}
function __upxKey(v) {
  const seen = new WeakSet();
  const ser = (x) => {
    if (x === null) return 'null';
    if (x === undefined) return 'undef';
    const t = typeof x;
    if (t === 'bigint') return 'bi:' + x.toString();
    if (t === 'number') return 'num:' + String(Object.is(x, -0) ? 0 : x);
    if (t !== 'object') return t + ':' + String(x);
    if (seen.has(x)) return '[Circular]';
    seen.add(x);
    if (x._upxSpan) return 'span:' + x.toStr();
    if (x._upxDate) return 'date:' + String(x.unix());
    if (x._upxSimd) return 'Simd(' + x._v.join(',') + ')';
    if (x._u8 instanceof Uint8Array) return 'bytes:' + Array.from(x._u8).join(',');
    if (x instanceof Map) return 'Map{' + Array.from(x.entries()).map(([k, val]) => ser(k) + '=>' + ser(val)).join(',') + '}';
    if (x instanceof Set) return 'Set{' + Array.from(x.values()).map(ser).join(',') + '}';
    if (Array.isArray(x)) return '[' + x.map(ser).join(',') + ']';
    return '{' + Object.keys(x).sort().map((k) => k + ':' + ser(x[k])).join(',') + '}';
  };
  return ser(v);
}
function __upxHash(v) {
  const s = __upxKey(v);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
class __UpxSimd {
  constructor(vals, isInt = false, bits = 64, frozen = false) {
    this._upxSimd = true;
    this._isInt = !!isInt;
    this._bits = bits | 0;
    this._v = vals.map((x) => this._norm(x));
    this._frozen = !!frozen;
    const _self = new Proxy(this, {
      get(t, p) { if (typeof p === 'string' && /^-?\d+$/.test(p)) { const i = Number(p); if (i < 0 || i >= t._v.length) throw new RangeError('E_BOUNDS'); return t._v[i]; } const v = t[p]; return typeof v === 'function' ? (...a) => { const r = v.apply(t, a); return r === t ? _self : r; } : v; },
      set(t, p, v) { if (typeof p === 'string' && /^-?\d+$/.test(p)) { if (t._frozen) throw new Error('E_FROZEN_MUT'); const i = Number(p); if (i < 0 || i >= t._v.length) throw new RangeError('E_BOUNDS'); t._v[i] = t._norm(v); return true; } t[p] = v; return true; }
    });
    return _self;
  }
  _norm(x) { const n = Number(x); if (this._isInt) { const ni = Number.isFinite(n) ? n : 0; return this._bits === 32 ? (ni | 0) : Math.trunc(ni); } return this._bits === 32 ? Math.fround(n) : n; }
  _chk(o) { if (!o || !o._upxSimd || o._v.length !== this._v.length) throw new RangeError('E_BOUNDS: Simd lane count mismatch'); }
  __upxFreezeSelf() { this._frozen = true; }
  __upxFreezeClone() { return new __UpxSimd(this._v, this._isInt, this._bits, true); }
  clone() { return new __UpxSimd(this._v, this._isInt, this._bits); }
  toStr() { return 'Simd(' + this._v.join(', ') + ')'; }
  toString() { return this.toStr(); }
  lanes() { return this._v.length; }
  lane(i) { if (i < 0 || i >= this._v.length) throw new RangeError('E_BOUNDS'); return this._v[i]; }
  sum() { let s = 0; for (let i = 0; i < this._v.length; i++) s += this._v[i]; return this._norm(s); }
  dot(o) { this._chk(o); let s = 0; for (let i = 0; i < this._v.length; i++) s += this._v[i] * o._v[i]; return this._norm(s); }
  norm() { let s = 0; for (let i = 0; i < this._v.length; i++) s += this._v[i] * this._v[i]; return Math.sqrt(s); }
  add(o) { this._chk(o); return new __UpxSimd(this._v.map((x, i) => x + o._v[i]), this._isInt, this._bits); }
  sub(o) { this._chk(o); return new __UpxSimd(this._v.map((x, i) => x - o._v[i]), this._isInt, this._bits); }
  mul(o) { if (o && o._upxSimd) this._chk(o); return new __UpxSimd(this._v.map((x, i) => x * (o && o._upxSimd ? o._v[i] : Number(o))), this._isInt, this._bits); }
  div(o) { this._chk(o); return new __UpxSimd(this._v.map((x, i) => x / o._v[i]), this._isInt, this._bits); }
  scale(s) { return new __UpxSimd(this._v.map((x) => x * Number(s)), this._isInt, this._bits); }
  neg() { return new __UpxSimd(this._v.map((x) => -x), this._isInt, this._bits); }
  fma(b, c) { this._chk(b); this._chk(c); return new __UpxSimd(this._v.map((x, i) => x * b._v[i] + c._v[i]), this._isInt, this._bits); }
  relu() { return new __UpxSimd(this._v.map((x) => x > 0 ? x : 0), this._isInt, this._bits); }
  sqrt() { return new __UpxSimd(this._v.map((x) => Math.sqrt(x)), false, this._bits); }
  abs() { return new __UpxSimd(this._v.map((x) => Math.abs(x)), this._isInt, this._bits); }
  clamp(lo, hi) { return new __UpxSimd(this._v.map((x) => Math.min(hi, Math.max(lo, x))), this._isInt, this._bits); }
  min(o) { this._chk(o); return new __UpxSimd(this._v.map((x, i) => Math.min(x, o._v[i])), this._isInt, this._bits); }
  max(o) { this._chk(o); return new __UpxSimd(this._v.map((x, i) => Math.max(x, o._v[i])), this._isInt, this._bits); }
  band(o) { this._chk(o); if (!this._isInt || !o._isInt) throw new TypeError('E_TYPE: bitwise Simd op requires integer Simd'); return new __UpxSimd(this._v.map((x, i) => this._bits === 32 ? ((x | 0) & (o._v[i] | 0)) : Number(BigInt(Math.trunc(x)) & BigInt(Math.trunc(o._v[i])))), true, this._bits); }
  bor(o) { this._chk(o); if (!this._isInt || !o._isInt) throw new TypeError('E_TYPE: bitwise Simd op requires integer Simd'); return new __UpxSimd(this._v.map((x, i) => this._bits === 32 ? ((x | 0) | (o._v[i] | 0)) : Number(BigInt(Math.trunc(x)) | BigInt(Math.trunc(o._v[i])))), true, this._bits); }
  bxor(o) { this._chk(o); if (!this._isInt || !o._isInt) throw new TypeError('E_TYPE: bitwise Simd op requires integer Simd'); return new __UpxSimd(this._v.map((x, i) => this._bits === 32 ? ((x | 0) ^ (o._v[i] | 0)) : Number(BigInt(Math.trunc(x)) ^ BigInt(Math.trunc(o._v[i])))), true, this._bits); }
  static splat(v, lanes = 4, isInt = false, bits = 64) { return new __UpxSimd(Array.from({ length: lanes }, () => v), isInt, bits); }
  static load(arr, off = 0, lanes = 4, isInt = false, bits = 64) { if (off < 0 || off + lanes > arr.length) throw new RangeError('E_BOUNDS'); return new __UpxSimd(arr.slice(off, off + lanes), isInt, bits); }
  static store(arr, off, v) { if (off < 0 || off + v._v.length > arr.length) throw new RangeError('E_BOUNDS'); for (let i = 0; i < v._v.length; i++) arr[off + i] = v._v[i]; }
  static loadPtr(p, off = 0, lanes = 4, isInt = false, bits = 64) { const es = bits === 32 ? 4 : 8; const baseOff = p ? (p._off | 0) : 0; const ob = baseOff + (off | 0) * es; const u8 = p && p._owner && Array.isArray(p._owner._b) ? Uint8Array.from(p._owner._b) : (p && p._u8 ? p._u8 : (p && Array.isArray(p._b) ? Uint8Array.from(p._b) : null)); if (!u8 || (off | 0) < 0 || ob < 0 || ob + lanes * es > u8.length) throw new RangeError('E_BOUNDS'); const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), out = []; for (let i = 0; i < lanes; i++) { const pos = ob + i * es; out.push(isInt ? (bits === 32 ? dv.getInt32(pos, true) : Number(dv.getBigInt64(pos, true))) : (bits === 32 ? dv.getFloat32(pos, true) : dv.getFloat64(pos, true))); } return new __UpxSimd(out, isInt, bits); }
  static storePtr(p, off, v) { const sv = v && v._upxSimd ? v : off; const elemOff = v && v._upxSimd ? (off | 0) : 0; if (p && p._owner && p._owner._frozen) throw new TypeError('E_FROZEN_MUT: cannot write to frozen Bytes Ptr'); const es = sv._bits === 32 ? 4 : 8; const baseOff = p ? (p._off | 0) : 0; const ob = baseOff + elemOff * es; const bbOwner = p && p._owner && Array.isArray(p._owner._b) ? p._owner : (p && !p._u8 && Array.isArray(p._b) ? p : null); const isBB = !!bbOwner; const u8 = !isBB && p && p._u8 ? p._u8 : (isBB ? new Uint8Array(sv._v.length * es) : null); const totalLen = !isBB && p && p._u8 ? p._u8.length : (isBB ? bbOwner._b.length : 0); if (!u8 || elemOff < 0 || ob < 0 || ob + sv._v.length * es > totalLen) throw new RangeError('E_BOUNDS'); const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); for (let i = 0; i < sv._v.length; i++) { const pos = (isBB ? 0 : ob) + i * es; if (sv._isInt) { if (sv._bits === 32) dv.setInt32(pos, sv._v[i] | 0, true); else dv.setBigInt64(pos, BigInt(Math.trunc(sv._v[i])), true); } else { if (sv._bits === 32) dv.setFloat32(pos, sv._v[i], true); else dv.setFloat64(pos, sv._v[i], true); } } if (isBB) { for (let bi = 0; bi < u8.length; bi++) { bbOwner._b[ob + bi] = u8[bi]; if (p && p._u8 && ob + bi < p._u8.length) p._u8[ob + bi] = u8[bi]; } } }
  static __make(isInt, bits, lanes, ...a) { const vals = a.length === 1 ? Array.from({ length: lanes }, () => a[0]) : Array.from({ length: lanes }, (_, i) => i < a.length ? a[i] : 0); return new __UpxSimd(vals, isInt, bits); }
  static lanes(n = 4) { return n; }
}
function Simd(...a) { const vals = a.length === 1 ? [a[0], a[0], a[0], a[0]] : (a.length ? a : [0, 0, 0, 0]); return new __UpxSimd(vals, false, 64); }
Simd.splat = __UpxSimd.splat; Simd.load = __UpxSimd.load; Simd.store = __UpxSimd.store; Simd.loadPtr = __UpxSimd.loadPtr; Simd.load_ptr = __UpxSimd.loadPtr; Simd.storePtr = __UpxSimd.storePtr; Simd.store_ptr = __UpxSimd.storePtr; Simd.__make = __UpxSimd.__make; Simd.lanes = __UpxSimd.lanes;
if (!Array.prototype.readN) Object.defineProperty(Array.prototype, 'readN', { value: function(o, c) { const off = o | 0, cnt = c | 0; if (off < 0 || cnt < 0 || off > this.length || cnt > this.length - off) throw new RangeError('E_BOUNDS: readN out of bounds'); const out = this.slice(off, off + cnt); out.toList = () => out.slice(); out.to_list = out.toList; return out; }, configurable: true, writable: true });
if (!Array.prototype.cPtr) Object.defineProperty(Array.prototype, 'cPtr', { value: function() { return null; }, configurable: true, writable: true });
if (!Set.prototype.includes) Object.defineProperty(Set.prototype, 'includes', { value: function(x) { return this.has(x); }, configurable: true, writable: true });
if (!Set.prototype.insert) Object.defineProperty(Set.prototype, 'insert', { value: function(x) { this.add(x); return this; }, configurable: true, writable: true });
if (!Set.prototype.remove) Object.defineProperty(Set.prototype, 'remove', { value: function(x) { return this.delete(x); }, configurable: true, writable: true });
if (!Set.prototype.len) Object.defineProperty(Set.prototype, 'len', { value: function() { return this.size; }, configurable: true, writable: true });
if (!Set.prototype.isEmpty) Object.defineProperty(Set.prototype, 'isEmpty', { value: function() { return this.size === 0; }, configurable: true, writable: true });
if (!Set.prototype.toList) Object.defineProperty(Set.prototype, 'toList', { value: function() { return Array.from(this); }, configurable: true, writable: true });
if (!Set.prototype.clone) Object.defineProperty(Set.prototype, 'clone', { value: function() { return new Set(this); }, configurable: true, writable: true });
if (!Set.prototype.union) Object.defineProperty(Set.prototype, 'union', { value: function(o) { const s = new Set(this); if (o) for (const v of o) s.add(v); return s; }, configurable: true, writable: true });
if (!Set.prototype.intersect) Object.defineProperty(Set.prototype, 'intersect', { value: function(o) { const s = new Set(); if (o) for (const v of this) if (o.has(v)) s.add(v); return s; }, configurable: true, writable: true });
if (!Set.prototype.diff) Object.defineProperty(Set.prototype, 'diff', { value: function(o) { const s = new Set(); for (const v of this) if (!o || !o.has(v)) s.add(v); return s; }, configurable: true, writable: true });
if (!Set.prototype.difference) Object.defineProperty(Set.prototype, 'difference', { value: Set.prototype.diff, configurable: true, writable: true });
if (!Set.prototype.addAll) Object.defineProperty(Set.prototype, 'addAll', { value: function(o) { if (o) for (const v of o) this.add(v); }, configurable: true, writable: true });
if (!Set.prototype.merge) Object.defineProperty(Set.prototype, 'merge', { value: Set.prototype.addAll, configurable: true, writable: true });
if (!Set.prototype.extend) Object.defineProperty(Set.prototype, 'extend', { value: Set.prototype.addAll, configurable: true, writable: true });
if (!Set.prototype.isSubset) Object.defineProperty(Set.prototype, 'isSubset', { value: function(o) { if (!o) return this.size === 0; for (const v of this) if (!o.has(v)) return false; return true; }, configurable: true, writable: true });
if (!Set.prototype.isSuperset) Object.defineProperty(Set.prototype, 'isSuperset', { value: function(o) { if (!o) return true; for (const v of o) if (!this.has(v)) return false; return true; }, configurable: true, writable: true });
if (!Set.prototype.isDisjoint) Object.defineProperty(Set.prototype, 'isDisjoint', { value: function(o) { if (!o) return true; for (const v of this) if (o.has(v)) return false; return true; }, configurable: true, writable: true });
if (!String.prototype.len) Object.defineProperty(String.prototype, 'len', { value: function() { return this.length; }, configurable: true, writable: true });
if (!String.prototype.isEmpty) Object.defineProperty(String.prototype, 'isEmpty', { value: function() { return this.length === 0; }, configurable: true, writable: true });
if (!String.prototype.lines) Object.defineProperty(String.prototype, 'lines', { value: function() { return this.length === 0 ? [] : this.split(/\r?\n/); }, configurable: true, writable: true });
if (!String.prototype.chars) Object.defineProperty(String.prototype, 'chars', { value: function() { return Array.from(this); }, configurable: true, writable: true });
if (!String.prototype.stripPrefix) Object.defineProperty(String.prototype, 'stripPrefix', { value: function(p) { return this.startsWith(p) ? this.slice(p.length) : String(this); }, configurable: true, writable: true });
if (!String.prototype.stripSuffix) Object.defineProperty(String.prototype, 'stripSuffix', { value: function(p) { return p.length > 0 && this.endsWith(p) ? this.slice(0, this.length - p.length) : String(this); }, configurable: true, writable: true });
if (!String.prototype.padLeft) Object.defineProperty(String.prototype, 'padLeft', { value: function(w, ch = ' ') { return this.padStart(w, ch); }, configurable: true, writable: true });
if (!String.prototype.padRight) Object.defineProperty(String.prototype, 'padRight', { value: function(w, ch = ' ') { return this.padEnd(w, ch); }, configurable: true, writable: true });
if (!String.prototype.toBytes) Object.defineProperty(String.prototype, 'toBytes', { value: function() { const u = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(this) : Uint8Array.from(this, (c) => c.charCodeAt(0) & 255); return new __UpxBytes(u); }, configurable: true, writable: true });
if (!String.prototype.toInt) Object.defineProperty(String.prototype, 'toInt', { value: function() { return Math.trunc(Number(this.trim())) || 0; }, configurable: true, writable: true });
if (!String.prototype.toFloat) Object.defineProperty(String.prototype, 'toFloat', { value: function(p) { const n = Number(this.trim()) || 0; return p !== undefined ? n.toFixed(Math.max(0, Math.min(64, p | 0))) : n; }, configurable: true, writable: true });
if (!String.prototype.reverse) Object.defineProperty(String.prototype, 'reverse', { value: function() { return Array.from(this).reverse().join(''); }, configurable: true, writable: true });
if (!String.prototype.byteAt) Object.defineProperty(String.prototype, 'byteAt', { value: function(i) { const idx = i | 0; if (idx < 0) return 0; if (!/[\u0080-\uffff]/.test(this)) return idx < this.length ? this.charCodeAt(idx) : 0; const u = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(this) : Uint8Array.from(this, (ch) => ch.charCodeAt(0) & 255); return idx < u.length ? u[idx] : 0; }, configurable: true, writable: true });
function __upxMakeSpan(s) { let _u8Cache = null; const _getU8 = () => { if (_u8Cache === null) _u8Cache = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s) : Uint8Array.from(s, (ch) => ch.charCodeAt(0) & 255); return _u8Cache; }; const _isAscii = !/[\u0080-\uffff]/.test(s); const obj = { _upxSpan: true, toStr: () => s, toString: () => s, valueOf: () => s, len: () => _isAscii ? s.length : _getU8().length, isEmpty: () => s.length === 0, byteAt: (i) => { const idx = i | 0; if (idx < 0) return 0; if (_isAscii) return idx < s.length ? s.charCodeAt(idx) : 0; const u = _getU8(); return idx < u.length ? u[idx] : 0; }, indexOfByte: (b, f = 0) => { const target = b & 255; const st = Math.max(0, f | 0); if (_isAscii) { for (let i = st; i < s.length; i++) if (s.charCodeAt(i) === target) return i; return -1; } const u = _getU8(); for (let i = st; i < u.length; i++) if (u[i] === target) return i; return -1; }, eqStr: (o) => s === String(o), trim: () => __upxMakeSpan(s.trim()), trimStart: () => __upxMakeSpan(s.trimStart()), trimEnd: () => __upxMakeSpan(s.trimEnd()), stripPrefix: (p) => { const ps = String(p); return __upxMakeSpan(s.startsWith(ps) ? s.slice(ps.length) : s); }, stripSuffix: (p) => { const ps = String(p); return __upxMakeSpan(ps.length > 0 && s.endsWith(ps) ? s.slice(0, s.length - ps.length) : s); }, startsWith: (p) => s.startsWith(String(p)), endsWith: (p) => s.endsWith(String(p)), contains: (p) => s.includes(String(p)), includes: (p) => s.includes(String(p)), indexOf: (p, f) => s.indexOf(String(p), f), lastIndexOf: (p) => s.lastIndexOf(String(p)), toInt: () => Math.trunc(Number(s.trim())) || 0, toFloat: (p) => { const n = Number(s.trim()) || 0; return p !== undefined ? n.toFixed(Math.max(0, Math.min(64, p | 0))) : n; }, toList: () => Array.from(s), readN: (o, n) => s.readN(o, n), slice: (a, b) => s.slice(a, b), [Symbol.iterator]: () => s[Symbol.iterator]() }; return new Proxy(obj, { get(t, p, r) { if (typeof p === 'string') { if (/^\d+$/.test(p)) { const idx = Number(p); return idx < s.length ? s[idx] : undefined; } if (!(p in t) && p.includes('_')) { const cp = p.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase()); if (cp in t) return t[cp]; } } return Reflect.get(t, p, r); } }); }
if (!String.prototype.readN) Object.defineProperty(String.prototype, 'readN', { value: function(o, n) { const off = o | 0, cnt = n | 0; if (!/[\u0080-\uffff]/.test(this)) { if (off < 0 || cnt < 0 || off > this.length || cnt > this.length - off) throw new RangeError('E_BOUNDS: readN out of bounds'); return __upxMakeSpan(this.slice(off, off + cnt)); } const u = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(this) : Uint8Array.from(this, (ch) => ch.charCodeAt(0) & 255); if (off < 0 || cnt < 0 || off > u.length || cnt > u.length - off) throw new RangeError('E_BOUNDS: readN out of bounds'); const sub = u.subarray(off, off + cnt); return __upxMakeSpan(typeof TextDecoder !== 'undefined' ? new TextDecoder().decode(sub) : String.fromCharCode(...sub)); }, configurable: true, writable: true });
for (const [P, pairs] of [
  [Array.prototype, [['is_empty','isEmpty'],['swap_remove','swapRemove'],['min_val','minVal'],['max_val','maxVal'],['read_n','readN'],['c_ptr','cPtr'],['index_of','indexOf'],['last_index_of','lastIndexOf'],['for_each','forEach'],['sort_range','sortRange']]],
  [Set.prototype, [['is_empty','isEmpty'],['to_list','toList'],['add_all','addAll'],['is_subset','isSubset'],['is_superset','isSuperset'],['is_disjoint','isDisjoint']]],
  [String.prototype, [['is_empty','isEmpty'],['strip_prefix','stripPrefix'],['strip_suffix','stripSuffix'],['trim_start','trimStart'],['trim_end','trimEnd'],['starts_with','startsWith'],['ends_with','endsWith'],['index_of','indexOf'],['last_index_of','lastIndexOf'],['pad_left','padLeft'],['pad_right','padRight'],['to_bytes','toBytes'],['to_int','toInt'],['to_float','toFloat'],['to_str','toString'],['to_upper','toUpperCase'],['to_lower','toLowerCase'],['byte_at','byteAt'],['read_n','readN']]],
  [Number.prototype, [['to_int','toInt'],['to_float','toFloat'],['to_str','toString'],['is_nan','isNaN'],['is_inf','isInf'],['is_finite','isFinite']]],
  [Boolean.prototype, [['to_int','toInt'],['to_float','toFloat'],['to_str','toString']]]
]) { for (const [sn, cm] of pairs) { if (!P[sn] && P[cm]) Object.defineProperty(P, sn, { value: P[cm], configurable: true, writable: true }); } }
let currentNotebook = null;
let currentProfile = null;
let currentDag = null;
let currentVariables = null;
let currentSnapshots = null;
let currentSnapshotDiff = null;
let activePath = "";
let activeTab = "cells";
let selectedCellId = "";
let studioMode = "command";
let csrfToken = "";
let varFilterQuery = "";
let runningCells = {};
let runningStartMs = {};
let elapsedTimerId = null;
let activeRunController = null;
let editingCells = {};
let tableSortState = {};
let tablePageState = {};
let expandedDirs = {"examples": true};
let dirCache = {};
let selectedDir = "";
let createMode = "";
let openMenuName = "";
let lastEventSeq = 0;
let sseSource = null;
let widgetTimer = null;
let autosaveTimer = null;
let loadedExtAssets = {};
let deletedCellStack = [];
let pendingDeleteKeyTime = 0;
let confirmCallback = null;
let lastFocusedBeforeModal = null;
let extRegistry = [];
let extMap = {};
let extDisabled = {};
const UP_KEYWORDS = new Set(["func", "class", "struct", "enum", "import", "from", "return", "if", "else", "for", "while", "in", "match", "const", "let", "true", "false", "nil", "try", "catch", "throw", "up", "down", "test", "it", "this", "continue", "break"]);
const SQL_KEYWORDS = new Set(["SELECT", "FROM", "WHERE", "GROUP", "BY", "ORDER", "LIMIT", "OFFSET", "AS", "AND", "OR", "JOIN", "INNER", "LEFT", "ON", "DESC", "ASC", "CREATE", "TABLE", "INSERT", "INTO", "VALUES", "LIKE", "COUNT", "SUM", "AVG", "MIN", "MAX"]);
const UP_TYPES = new Set(["int", "float", "str", "bool", "List", "Map", "Set", "StrBuf", "Json", "Cell", "Notebook", "DagPlan", "WidgetSpec", "DataFrame", "Tensor", "Figure"]);
const SVG_NS = "http://www.w3.org/2000/svg";
const SAFE_HTML_TAGS = new Set(["div", "span", "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "code", "pre", "blockquote", "ul", "ol", "li", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "a", "img", "audio", "video", "source", "button", "small", "sub", "sup", "mark", "dl", "dt", "dd", "figure", "figcaption", "kbd"]);
const SAFE_SVG_TAGS = new Set(["svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "title", "desc", "defs", "lineargradient", "radialgradient", "stop", "clippath", "pattern", "symbol", "use"]);
const SAFE_HTML_ATTRS = new Set(["class", "id", "title", "role", "tabindex", "type", "alt", "width", "height", "controls", "colspan", "rowspan", "scope", "target", "rel", "href", "src", "style", "data-focus-cell", "aria-label", "aria-hidden", "aria-expanded"]);
const SAFE_SVG_ATTRS = new Set(["class", "id", "viewbox", "width", "height", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "d", "points", "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "opacity", "transform", "text-anchor", "dominant-baseline", "font-family", "font-size", "font-weight", "letter-spacing", "offset", "stop-color", "stop-opacity", "gradientunits", "clip-path", "preserveaspectratio", "xmlns", "role", "aria-label", "style"]);
function arrMin(arr) {
  let m = Infinity;
  for (let i = 0; (i < arr.length); (i++)) {
    if ((arr[i] < m)) {
      m = arr[i];
    }
  }
  return ((m === Infinity) ? 0 : m);
}
function arrMax(arr) {
  let m = (-Infinity);
  for (let i = 0; (i < arr.length); (i++)) {
    if ((arr[i] > m)) {
      m = arr[i];
    }
  }
  return ((m === (-Infinity)) ? 0 : m);
}
function escHtml(s) {
  return String(((s == null) ? "" : s)).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
}
function fmtDuration(us) {
  const n = Number((us || 0));
  if ((n <= 0)) {
    return "";
  }
  if ((n < 1000)) {
    return `${Math.round(n)} us`;
  }
  if ((n < 1000000)) {
    return `${(n / 1000).toFixed(1)} ms`;
  }
  return `${(n / 1000000).toFixed(2)} s`;
}
function fmtUs(us) {
  return ((us < 1000) ? `${us} us` : `${(us / 1000).toFixed(2)} ms`);
}
function fmtBytes(b) {
  if (((!b) || (b <= 0))) {
    return "0 B";
  }
  if ((b < (1024 * 1024))) {
    return `${(b / 1024).toFixed(1)} KB`;
  }
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}
function isIdentChar(ch) {
  return /[A-Za-z0-9_]/.test(ch);
}
function isIdentStart(ch) {
  return /[A-Za-z_]/.test(ch);
}
function prefersReducedMotion() {
  try {
    return (!(!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)));
  } catch (e) {
    return false;
  }
}
function clearNode(node) {
  if ((!node)) {
    return;
  }
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}
function appendChildren(parent, children) {
  if (((!parent) || (children == null))) {
    return;
  }
  if (Array.isArray(children)) {
    for (let i = 0; (i < children.length); (i++)) {
      appendChildren(parent, children[i]);
    }
    return;
  }
  if (((children === false) || (children === true))) {
    return;
  }
  if ((((typeof children) === "string") || ((typeof children) === "number"))) {
    parent.appendChild(document.createTextNode(String(children)));
  } else if ((children instanceof Node)) {
    parent.appendChild(children);
  }
}
function domEl(tag, attrs = null, children = null) {
  const el = document.createElement(tag);
  if (attrs) {
    const keys = Object.keys(attrs);
    for (let i = 0; (i < keys.length); (i++)) {
      const k = keys[i];
      const v = attrs[k];
      if (((v == null) || (v === false))) {
        continue;
      }
      if ((k === "className")) {
        el.className = String(v);
      } else if ((k === "textContent")) {
        el.textContent = String(v);
      } else if ((k === "value")) {
        el.value = String(v);
      } else if ((k === "checked")) {
        el.checked = (!(!v));
      } else if ((k === "disabled")) {
        el.disabled = (!(!v));
      } else if ((k === "selected")) {
        el.selected = (!(!v));
      } else if (((k === "style") && ((typeof v) === "object"))) {
        const sKeys = Object.keys(v);
        for (let j = 0; (j < sKeys.length); (j++)) {
          el.style[sKeys[j]] = v[sKeys[j]];
        }
      } else if ((k.startsWith("on") && ((typeof v) === "function"))) {
        el.addEventListener(k.slice(2).toLowerCase(), v);
      } else if ((v === true)) {
        el.setAttribute(k, "");
      } else {
        el.setAttribute(k, String(v));
      }
    }
  }
  appendChildren(el, children);
  return el;
}
function iconEl(cls) {
  return domEl("i", {className: cls, "aria-hidden": "true"});
}
function svgEl(tag, attrs = null, children = null) {
  const el = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    const keys = Object.keys(attrs);
    for (let i = 0; (i < keys.length); (i++)) {
      const k = keys[i];
      const v = attrs[k];
      if (((v != null) && (v !== false))) {
        el.setAttribute(k, String(v));
      }
    }
  }
  appendChildren(el, children);
  return el;
}
function isSafeUrl(raw, isMedia = false) {
  const s = String((raw || "")).trim();
  if ((!s)) {
    return false;
  }
  const low = __upxStrReplace(s.toLowerCase(), /[\u0000-\u0020]+/g, "");
  if ((((low.startsWith("javascript:") || low.startsWith("vbscript:")) || low.startsWith("data:text/html")) || low.startsWith("data:image/svg"))) {
    return false;
  }
  if ((((low.startsWith("http://") || low.startsWith("https://")) || low.startsWith("/")) || low.startsWith("#"))) {
    return true;
  }
  if ((isMedia && (((((low.startsWith("data:image/png") || low.startsWith("data:image/jpeg")) || low.startsWith("data:image/webp")) || low.startsWith("data:image/gif")) || low.startsWith("data:audio/")) || low.startsWith("data:video/")))) {
    return true;
  }
  return false;
}
function sanitizeStyleValue(raw) {
  const s = String((raw || ""));
  const low = s.toLowerCase();
  if ((((low.includes("expression(") || low.includes("javascript:")) || low.includes("url(")) || low.includes("@import"))) {
    return "";
  }
  return s;
}
function sanitizeDomNode(node, inSvg) {
  if ((!node)) {
    return null;
  }
  if ((node.nodeType === 3)) {
    return document.createTextNode((node.nodeValue || ""));
  }
  if ((node.nodeType !== 1)) {
    return null;
  }
  const tag = String((node.tagName || "")).toLowerCase();
  if (((((((((((tag === "script") || (tag === "style")) || (tag === "iframe")) || (tag === "object")) || (tag === "embed")) || (tag === "foreignobject")) || (tag === "form")) || (tag === "base")) || (tag === "meta")) || (tag === "link"))) {
    return null;
  }
  const isSvgNode = (inSvg || (tag === "svg"));
  const allowedTags = (isSvgNode ? SAFE_SVG_TAGS : SAFE_HTML_TAGS);
  const allowedAttrs = (isSvgNode ? SAFE_SVG_ATTRS : SAFE_HTML_ATTRS);
  if ((!allowedTags.has(tag))) {
    const frag = document.createDocumentFragment();
    for (let i = 0; (i < node.childNodes.length); (i++)) {
      const cleanChild = sanitizeDomNode(node.childNodes[i], inSvg);
      if (cleanChild) {
        frag.appendChild(cleanChild);
      }
    }
    return frag;
  }
  const out = (isSvgNode ? document.createElementNS(SVG_NS, tag) : document.createElement(tag));
  const attrs = (node.attributes || []);
  for (let i = 0; (i < attrs.length); (i++)) {
    const name = String((attrs[i].name || ""));
    const low = name.toLowerCase();
    const val = String((attrs[i].value || ""));
    if ((low.startsWith("on") || (!allowedAttrs.has(low)))) {
      continue;
    }
    if (((low === "href") || (low === "src"))) {
      if ((!isSafeUrl(val, (low === "src")))) {
        continue;
      }
    }
    if ((low === "style")) {
      const cleanStyle = sanitizeStyleValue(val);
      if ((!cleanStyle)) {
        continue;
      }
      out.setAttribute("style", cleanStyle);
      continue;
    }
    out.setAttribute(name, val);
  }
  if (((tag === "a") && (out.getAttribute("target") === "_blank"))) {
    out.setAttribute("rel", "noopener noreferrer");
  }
  for (let i = 0; (i < node.childNodes.length); (i++)) {
    const cleanChild = sanitizeDomNode(node.childNodes[i], isSvgNode);
    if (cleanChild) {
      out.appendChild(cleanChild);
    }
  }
  return out;
}
function sanitizeHtmlToFragment(rawHtml) {
  const frag = document.createDocumentFragment();
  const str = String(((rawHtml == null) ? "" : rawHtml));
  if ((!str)) {
    return frag;
  }
  try {
    const parser = new DOMParser();
    const trimmed = str.trim();
    const looksSvg = trimmed.toLowerCase().startsWith("<svg");
    const doc = parser.parseFromString((looksSvg ? trimmed : `<div>${str}</div>`), (looksSvg ? "image/svg+xml" : "text/html"));
    if (((looksSvg && doc.documentElement) && (doc.documentElement.tagName.toLowerCase() === "svg"))) {
      const cleanSvg = sanitizeDomNode(doc.documentElement, true);
      if (cleanSvg) {
        frag.appendChild(cleanSvg);
      }
      return frag;
    }
    const root = ((doc.body && doc.body.firstChild) ? doc.body.firstChild : doc.body);
    if (root) {
      for (let i = 0; (i < root.childNodes.length); (i++)) {
        const clean = sanitizeDomNode(root.childNodes[i], false);
        if (clean) {
          frag.appendChild(clean);
        }
      }
    }
  } catch (e) {
    frag.appendChild(document.createTextNode(str));
  }
  return frag;
}
function setMode(nextMode) {
  studioMode = ((nextMode === "edit") ? "edit" : "command");
  const badge = document.getElementById("sbMode");
  if (badge) {
    badge.textContent = ((studioMode === "edit") ? "EDIT" : "CMD");
    badge.className = ((studioMode === "edit") ? "sb-mode edit" : "sb-mode");
  }
}
function syncInterruptButton() {
  const btn = document.getElementById("interruptBtn");
  const hasRunning = ((Object.keys(runningCells).length > 0) || (!(!activeRunController)));
  if (btn) {
    btn.disabled = (!hasRunning);
    btn.classList.toggle("active-stop", hasRunning);
  }
}
function updateLiveElapsedTick() {
  const ids = Object.keys(runningStartMs);
  if ((ids.length === 0)) {
    if (elapsedTimerId) {
      clearInterval(elapsedTimerId);
      elapsedTimerId = null;
    }
    return;
  }
  const now = Date.now();
  for (let i = 0; (i < ids.length); (i++)) {
    const id = ids[i];
    const el = document.querySelector(`.cell-elapsed-live[data-cell="${id}"]`);
    if (el) {
      el.textContent = `${Math.max(1, (now - runningStartMs[id]))} ms`;
    }
  }
}
function markCellsRunning(ids) {
  const now = Date.now();
  for (let i = 0; (i < ids.length); (i++)) {
    runningCells[ids[i]] = true;
    runningStartMs[ids[i]] = now;
  }
  syncInterruptButton();
  if ((!elapsedTimerId)) {
    elapsedTimerId = setInterval(updateLiveElapsedTick, 80);
  }
}
function clearCellsRunning(ids) {
  if ((!ids)) {
    runningCells = {};
    runningStartMs = {};
  } else {
    for (let i = 0; (i < ids.length); (i++)) {
      (delete runningCells[ids[i]]);
      (delete runningStartMs[ids[i]]);
    }
  }
  syncInterruptButton();
  if (((Object.keys(runningStartMs).length === 0) && elapsedTimerId)) {
    clearInterval(elapsedTimerId);
    elapsedTimerId = null;
  }
}
function setStatus(msg, state = "") {
  const el = document.getElementById("statusMsg");
  if (el) {
    el.textContent = msg;
  }
  const dot = document.getElementById("kernelDot");
  if (dot) {
    dot.className = ("kernel-dot" + ((state === "busy") ? " busy" : ((state === "err") ? " err" : "")));
  }
}
function showToast(message, opts = null) {
  const region = document.getElementById("toastRegion");
  if ((!region)) {
    return;
  }
  const cfg = (opts || {});
  const kind = (cfg.kind || "info");
  const duration = ((cfg.durationMs != null) ? cfg.durationMs : (cfg.actionLabel ? 6500 : 3400));
  const iconCls = ((kind === "error") ? "ri-error-warning-line" : ((kind === "success") ? "ri-checkbox-circle-line" : "ri-information-line"));
  const toast = domEl("div", {className: `toast toast-${kind}`, role: ((kind === "error") ? "alert" : "status")}, [iconEl(iconCls), domEl("span", {className: "toast-msg", textContent: String((message || ""))})]);
  const dismiss = () => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  };
  if ((cfg.actionLabel && ((typeof cfg.onAction) === "function"))) {
    toast.appendChild(domEl("button", {type: "button", className: "toast-action", textContent: cfg.actionLabel, onClick: () => {
      dismiss();
      cfg.onAction();
    }}));
  }
  toast.appendChild(domEl("button", {type: "button", className: "toast-close", "aria-label": "Dismiss notification", onClick: dismiss}, [iconEl("ri-close-line")]));
  region.appendChild(toast);
  while ((region.childNodes.length > 4)) {
    region.removeChild(region.firstChild);
  }
  if ((duration > 0)) {
    setTimeout(dismiss, duration);
  }
}
function openConfirmModal(opts) {
  const modal = document.getElementById("confirmModal");
  const titleEl = document.getElementById("confirmTitle");
  const descEl = document.getElementById("confirmDesc");
  const okBtn = document.getElementById("confirmOkBtn");
  if (((((!modal) || (!titleEl)) || (!descEl)) || (!okBtn))) {
    return;
  }
  lastFocusedBeforeModal = document.activeElement;
  titleEl.textContent = ((opts && opts.title) || "Confirm Action");
  descEl.textContent = ((opts && opts.message) || "");
  okBtn.textContent = ((opts && opts.confirmLabel) || "Confirm");
  okBtn.className = ((opts && opts.danger) ? "btn btn-danger" : "btn btn-primary");
  confirmCallback = ((opts && ((typeof opts.onConfirm) === "function")) ? opts.onConfirm : null);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  okBtn.focus();
}
function appendEventLog(ev) {
  if (((!ev) || (ev.seq && (ev.seq <= lastEventSeq)))) {
    return;
  }
  if (ev.seq) {
    lastEventSeq = ev.seq;
  }
  const feed = document.getElementById("streamFeed");
  if ((!feed)) {
    return;
  }
  const tag = ((ev.kind === "cell_cached") ? "HIT" : ((ev.kind === "cell_error") ? "ERR" : ((ev.kind === "cell_cancelled") ? "STOP" : ((ev.kind === "wave_start") ? "WAVE" : "RUN"))));
  const dur = ((ev.durationUs > 0) ? ` ${fmtDuration(ev.durationUs)}` : "");
  const row = domEl("div", {className: `ev-row ev-${(ev.kind || "info")}`}, [domEl("span", {className: "ev-tag", textContent: tag}), domEl("span", {className: "ev-txt", textContent: `${(ev.cellId ? `${ev.cellId} ` : "")}${(ev.detail || ev.kind)}${dur}`})]);
  feed.prepend(row);
  while ((feed.children.length > 35)) {
    feed.removeChild(feed.lastChild);
  }
}
function normalizeMediaSrc(mime, data) {
  const raw = String((data || ""));
  if (((raw.startsWith("data:") || raw.startsWith("http://")) || raw.startsWith("https://"))) {
    return raw;
  }
  return `data:${mime};base64,${raw}`;
}
async function api(url, opts = null) {
  const baseOpts = (opts || {});
  const headers = Object.assign({"Content-Type": "application/json"}, (baseOpts.headers || {}));
  if (csrfToken) {
    headers["X-UpNote-CSRF"] = csrfToken;
  }
  const res = (await fetch(url, Object.assign({}, baseOpts, {headers})));
  if ((res.status === 401)) {
    const gate = document.getElementById("authGate");
    if (gate) {
      gate.style.display = "flex";
      gate.setAttribute("aria-hidden", "false");
      const pw = document.getElementById("pwInput");
      if (pw) {
        pw.focus();
      }
    }
    throw new Error("auth required");
  }
  const txt = (await res.text());
  let data = {};
  try {
    data = JSON.parse(txt);
  } catch (e) {
    data = {raw: txt};
  }
  if ((!res.ok)) {
    throw new Error(((data && data.error) ? data.error : `HTTP ${res.status}`));
  }
  return data;
}
function connectEventStream() {
  if (sseSource) {
    try {
      sseSource.close();
    } catch (e) {
    }
  }
  try {
    sseSource = new EventSource(`/api/events?since=${lastEventSeq}`);
    sseSource.onmessage = (msg) => {
      try {
        appendEventLog(JSON.parse(msg.data));
      } catch (e) {
      }
    };
  } catch (e) {
  }
}
async function loadDirEntries(relDir) {
  const q = (relDir ? `?dir=${encodeURIComponent(relDir)}` : "");
  const res = (await api(`/api/files${q}`));
  dirCache[relDir] = (res.entries || []);
  return dirCache[relDir];
}
async function refreshExplorer() {
  try {
    (await loadDirEntries(""));
    const expKeys = Object.keys(expandedDirs);
    for (let i = 0; (i < expKeys.length); (i++)) {
      if (expandedDirs[expKeys[i]]) {
        try {
          (await loadDirEntries(expKeys[i]));
        } catch (e) {
        }
      }
    }
    renderExplorerTree();
  } catch (e) {
  }
}
async function loadWorkspaceExtensions() {
  try {
    const res = (await api("/api/extensions"));
    const list = (res.extensions || []);
    for (let i = 0; (i < list.length); (i++)) {
      const m = list[i];
      if ((m.enabled === false)) {
        extDisabled[m.id] = true;
      }
      if (m.style) {
        const href = `/extensions/${encodeURIComponent(m.id)}/${m.style}`;
        if ((!loadedExtAssets[href])) {
          loadedExtAssets[href] = true;
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = href;
          document.head.appendChild(link);
        }
      }
      if (m.entry) {
        const src = `/extensions/${encodeURIComponent(m.id)}/${m.entry}`;
        if ((!loadedExtAssets[src])) {
          loadedExtAssets[src] = true;
          (await new Promise((resolve) => {
            const sc = document.createElement("script");
            sc.src = src;
            sc.onload = () => resolve();
            sc.onerror = () => resolve();
            document.head.appendChild(sc);
          }));
        }
      }
    }
  } catch (e) {
  }
}
function syncModeBadge() {
  const btn = document.getElementById("execModeBtn");
  const mode = ((currentNotebook && currentNotebook.executionMode) || "auto");
  if (btn) {
    btn.textContent = ((mode === "lazy") ? "Lazy" : "Auto");
    btn.className = ((mode === "lazy") ? "mode-pill mode-lazy" : "mode-pill mode-auto");
  }
}
function scheduleAutosave() {
  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
  }
  autosaveTimer = setTimeout(async () => {
    try {
      const res = (await api("/api/notebook/autosave", {method: "POST", body: JSON.stringify({path: activePath, pretty: true})}));
      if (res.snapshotId) {
        try {
          currentSnapshots = (await api("/api/snapshots"));
        } catch (e) {
        }
        if ((activeTab === "history")) {
          renderHistoryPanel();
        }
      }
    } catch (e) {
    }
  }, 1800);
}
async function refreshAll() {
  try {
    const [sess, nb, dag, prof, vars, snaps] = (await Promise.all([api("/api/session"), api("/api/notebook"), api("/api/dag"), api("/api/profile"), api("/api/variables"), api("/api/snapshots")]));
    currentNotebook = nb;
    currentDag = dag;
    currentProfile = prof;
    currentVariables = vars;
    currentSnapshots = snaps;
    if ((sess && (sess.activePath != null))) {
      activePath = sess.activePath;
    }
    const titleInp = document.getElementById("nbTitleInput");
    if ((titleInp && (document.activeElement !== titleInp))) {
      titleInp.value = (nb.title || "Untitled Notebook");
    }
    document.title = `${(nb.title || "upnote")} | upnote`;
    const pathEl = document.getElementById("nbFilePath");
    if (pathEl) {
      pathEl.textContent = (activePath || "unsaved.upnb");
    }
    const statsEl = document.getElementById("sbStats");
    if (statsEl) {
      const cellCount = (nb.cells || []).length;
      const waveCount = ((dag && dag.waveCount) || 0);
      const varCount = ((vars && vars.count) || 0);
      statsEl.textContent = `${cellCount} cells  /  ${waveCount} waves  /  ${varCount} symbols`;
    }
    syncModeBadge();
    if ((((!selectedCellId) && nb.cells) && (nb.cells.length > 0))) {
      selectedCellId = nb.cells[0].id;
    }
    renderCells();
    renderVariableInspector();
    renderExtensionChrome();
    if ((activeTab === "profile")) {
      renderProfilePanel();
    }
    if ((activeTab === "dag")) {
      renderDagPanel();
    }
    if ((activeTab === "history")) {
      renderHistoryPanel();
    }
    if ((activeTab === "extensions")) {
      renderExtensionsPanel();
    }
    (await refreshExplorer());
  } catch (e) {
    if ((e.message !== "auth required")) {
      setStatus("Disconnected", "err");
      showToast(`Sync failed: ${(e.message || e)}`, {kind: "error"});
    }
  }
}
function renderTableWidgetDom(w) {
  const varName = w.varName;
  const opts = (Array.isArray(w.options) ? w.options : []);
  const parsedRows = [];
  const colSet = [];
  for (let i = 0; (i < opts.length); (i++)) {
    try {
      const obj = (((typeof opts[i]) === "string") ? JSON.parse(opts[i]) : opts[i]);
      parsedRows.push({_idx: i, data: obj});
      const ks = Object.keys((obj || {}));
      for (let k = 0; (k < ks.length); (k++)) {
        if ((!colSet.includes(ks[k]))) {
          colSet.push(ks[k]);
        }
      }
    } catch (e) {
      parsedRows.push({_idx: i, data: {value: String(opts[i])}});
      if ((!colSet.includes("value"))) {
        colSet.push("value");
      }
    }
  }
  const selIdx = Number((w.value || 0));
  const stateKey = `wtbl_${varName}`;
  const st = (tableSortState[stateKey] || {col: null, asc: true, filter: ""});
  const page = (tablePageState[stateKey] || 0);
  const pageSize = 5;
  const tbody = domEl("tbody", {});
  const pagerInfo = domEl("span", {className: "un-tbl-stat"});
  const prevBtn = domEl("button", {type: "button", className: "un-tbl-btn", textContent: "Prev"});
  const nextBtn = domEl("button", {type: "button", className: "un-tbl-btn", textContent: "Next"});
  const repaint = (curPage) => {
    const q = (st.filter || "").toLowerCase();
    let view = parsedRows.filter((r) => ((!q) || colSet.some((c) => String(((r.data[c] == null) ? "" : r.data[c])).toLowerCase().includes(q))));
    if (st.col) {
      view = view.slice().sort((a, b) => {
        const av = a.data[st.col];
        const bv = b.data[st.col];
        if ((((typeof av) === "number") && ((typeof bv) === "number"))) {
          return (st.asc ? (av - bv) : (bv - av));
        }
        return (st.asc ? String(((av == null) ? "" : av)).localeCompare(String(((bv == null) ? "" : bv))) : String(((bv == null) ? "" : bv)).localeCompare(String(((av == null) ? "" : av))));
      });
    }
    const totalPages = Math.max(1, Math.ceil((view.length / pageSize)));
    const clamped = Math.max(0, Math.min(curPage, (totalPages - 1)));
    tablePageState[stateKey] = clamped;
    const slice = view.slice((clamped * pageSize), ((clamped + 1) * pageSize));
    clearNode(tbody);
    for (let r = 0; (r < slice.length); (r++)) {
      const item = slice[r];
      const isSel = (item._idx === selIdx);
      const tr = domEl("tr", {className: (isSel ? "wtbl-row selected" : "wtbl-row"), "aria-selected": (isSel ? "true" : "false"), onClick: () => window.upnoteSetWidget(varName, String(item._idx))});
      tr.appendChild(domEl("td", {className: "wtbl-sel-cell", textContent: (isSel ? "●" : "○")}));
      for (let c = 0; (c < colSet.length); (c++)) {
        const v = item.data[colSet[c]];
        tr.appendChild(domEl("td", {textContent: ((v == null) ? "" : String(v))}));
      }
      tbody.appendChild(tr);
    }
    pagerInfo.textContent = `Row ${selIdx} selected  /  Page ${(clamped + 1)}/${totalPages} (${view.length} rows)`;
    prevBtn.disabled = (clamped <= 0);
    nextBtn.disabled = ((clamped + 1) >= totalPages);
  };
  prevBtn.addEventListener("click", () => repaint(((tablePageState[stateKey] || 0) - 1)));
  nextBtn.addEventListener("click", () => repaint(((tablePageState[stateKey] || 0) + 1)));
  const theadRow = domEl("tr", {}, [domEl("th", {textContent: ""})]);
  for (let c = 0; (c < colSet.length); (c++)) {
    const cname = colSet[c];
    const arrow = ((st.col === cname) ? (st.asc ? " ↑" : " ↓") : "");
    theadRow.appendChild(domEl("th", {className: "un-th-sort", textContent: `${cname}${arrow}`, onClick: () => {
      if ((st.col === cname)) {
        st.asc = (!st.asc);
      } else {
        st.col = cname;
        st.asc = true;
      }
      tableSortState[stateKey] = st;
      repaint(0);
    }}));
  }
  const filterInp = domEl("input", {type: "search", className: "un-tbl-search", "aria-label": `Filter ${w.label} table`, placeholder: "Filter rows...", value: (st.filter || ""), onInput: (ev) => {
    st.filter = (ev.target.value || "");
    tableSortState[stateKey] = st;
    repaint(0);
  }});
  repaint(page);
  return domEl("div", {className: "un-wtable-wrap"}, [domEl("div", {className: "un-tbl-bar"}, [filterInp, pagerInfo, domEl("div", {className: "un-pager-btns"}, [prevBtn, nextBtn])]), domEl("div", {className: "un-tbl-scroll"}, [domEl("table", {className: "un-data-tbl un-wtable-tbl"}, [domEl("thead", {}, [theadRow]), tbody])])]);
}
function renderWidgetControlBody(w) {
  const v = w.varName;
  if ((w.kind === "slider")) {
    const valSpan = domEl("span", {className: "widget-val", textContent: String(w.value)});
    const rng = domEl("input", {type: "range", "aria-label": `${w.label} slider`, min: w.min, max: w.max, step: w.step, value: w.value, onInput: (ev) => window.upnoteWidgetInput(v, ev.target.value, valSpan)});
    return [domEl("div", {className: "widget-control"}, [rng, valSpan])];
  }
  if ((w.kind === "number")) {
    const numInp = domEl("input", {type: "number", className: "widget-num-in", "aria-label": `${w.label} number`, min: w.min, max: w.max, step: w.step, value: w.value, onChange: (ev) => window.upnoteSetWidget(v, ev.target.value)});
    return [domEl("div", {className: "widget-control"}, [numInp])];
  }
  if ((w.kind === "range")) {
    const parts = String((w.value || "")).split("..");
    const lo = (parts[0] || String(w.min));
    const hi = (parts[1] || String(w.max));
    const loIn = domEl("input", {type: "number", className: "range-in", "aria-label": `${w.label} minimum`, value: lo});
    const hiIn = domEl("input", {type: "number", className: "range-in", "aria-label": `${w.label} maximum`, value: hi});
    loIn.addEventListener("change", () => window.upnoteRangeUpdate(v, loIn.value, hiIn.value));
    hiIn.addEventListener("change", () => window.upnoteRangeUpdate(v, loIn.value, hiIn.value));
    return [domEl("div", {className: "widget-control"}, [loIn, domEl("span", {className: "range-sep", textContent: "to"}), hiIn])];
  }
  if ((w.kind === "dateRange")) {
    const parts = String((w.value || "")).split("..");
    const dStart = (parts[0] || "2026-01-01").trim();
    const dEnd = (parts[1] || "2026-12-31").trim();
    const sIn = domEl("input", {type: "date", className: "date-in", "aria-label": `${w.label} start date`, value: dStart});
    const eIn = domEl("input", {type: "date", className: "date-in", "aria-label": `${w.label} end date`, value: dEnd});
    sIn.addEventListener("change", () => window.upnoteRangeUpdate(v, sIn.value, eIn.value));
    eIn.addEventListener("change", () => window.upnoteRangeUpdate(v, sIn.value, eIn.value));
    return [domEl("div", {className: "widget-control"}, [sIn, domEl("span", {className: "range-sep", textContent: "to"}), eIn])];
  }
  if ((w.kind === "tabs")) {
    const strip = domEl("div", {className: "widget-tabs", role: "tablist", "aria-label": w.label});
    const opts = (w.options || []);
    for (let i = 0; (i < opts.length); (i++)) {
      const o = opts[i];
      const active = (o === w.value);
      strip.appendChild(domEl("button", {type: "button", role: "tab", "aria-selected": (active ? "true" : "false"), className: (active ? "widget-tab active" : "widget-tab"), textContent: o, onClick: () => window.upnoteSetWidget(v, o)}));
    }
    return [domEl("div", {className: "widget-control"}, [strip])];
  }
  if (((w.kind === "select") || (w.kind === "dropdown"))) {
    const sel = domEl("select", {"aria-label": w.label, onChange: (ev) => window.upnoteSetWidget(v, ev.target.value)});
    const opts = (w.options || []);
    for (let i = 0; (i < opts.length); (i++)) {
      sel.appendChild(domEl("option", {value: opts[i], selected: (opts[i] === w.value), textContent: opts[i]}));
    }
    return [domEl("div", {className: "widget-control"}, [sel])];
  }
  if (((w.kind === "checkbox") || (w.kind === "toggle"))) {
    const isChecked = (String(w.value) === "true");
    const chk = domEl("input", {type: "checkbox", "aria-label": w.label, checked: isChecked, onChange: (ev) => window.upnoteSetWidget(v, (ev.target.checked ? "true" : "false"))});
    return [domEl("div", {className: "widget-control"}, [domEl("label", {className: "chk-wrap"}, [chk, domEl("span", {textContent: (isChecked ? "True" : "False")})])])];
  }
  if ((w.kind === "table")) {
    return [renderTableWidgetDom(w)];
  }
  if ((w.kind === "button")) {
    const btn = domEl("button", {type: "button", className: "btn btn-sm", onClick: () => window.upnoteSetWidget(v, "click")}, [iconEl("ri-cursor-line"), ` ${w.label} (${(w.value || "0")})`]);
    return [domEl("div", {className: "widget-control"}, [btn])];
  }
  const txtIn = domEl("input", {type: "text", "aria-label": w.label, value: (w.value || ""), onChange: (ev) => window.upnoteSetWidget(v, ev.target.value)});
  return [domEl("div", {className: "widget-control"}, [txtIn])];
}
function renderWidgetDom(c) {
  const w = c.widget;
  if ((!w)) {
    return domEl("div");
  }
  const cls = ((w.kind === "table") ? "widget-box widget-box-table" : "widget-box");
  const box = domEl("div", {className: cls, "data-widget-kind": w.kind, "data-widget-var": w.varName}, [domEl("div", {className: "widget-lbl"}, [domEl("span", {className: "widget-name", textContent: w.label}), domEl("code", {className: "widget-var", textContent: w.varName})])]);
  const bodyNodes = renderWidgetControlBody(w);
  for (let i = 0; (i < bodyNodes.length); (i++)) {
    box.appendChild(bodyNodes[i]);
  }
  return box;
}
function highlightCodeLineDom(line, langId) {
  const frag = document.createDocumentFragment();
  if ((!line)) {
    frag.appendChild(document.createTextNode(" "));
    return frag;
  }
  const hl = findSyntaxHighlighter((langId || "up"));
  if ((hl && ((typeof hl.tokenizeLine) === "function"))) {
    try {
      const toks = (hl.tokenizeLine(line) || []);
      for (let i = 0; (i < toks.length); (i++)) {
        const t = toks[i];
        const text = String(((t.text == null) ? "" : t.text));
        if (t.token) {
          frag.appendChild(domEl("span", {className: `hl-${__upxStrReplace(String(t.token), /[^a-z0-9_-]/gi, "")}`, textContent: text}));
        } else {
          frag.appendChild(document.createTextNode(text));
        }
      }
      return frag;
    } catch (e) {
    }
  }
  frag.appendChild(document.createTextNode(line));
  return frag;
}
function renderCodeViewDom(cellId, src, langId) {
  const lines = String((src || "")).split("\n");
  const wrap = domEl("div", {className: "code-view", role: "button", tabindex: "0", "aria-label": `Edit cell ${cellId}`, onClick: (ev) => {
    ev.stopPropagation();
    window.upnoteStartEdit(cellId);
  }, onKeydown: (ev) => {
    if ((ev.key === "Enter")) {
      ev.preventDefault();
      window.upnoteStartEdit(cellId);
    }
  }});
  for (let i = 0; (i < lines.length); (i++)) {
    const ct = domEl("span", {className: "ct"});
    ct.appendChild(highlightCodeLineDom(lines[i], langId));
    wrap.appendChild(domEl("div", {className: "cl"}, [domEl("span", {className: "ln", textContent: String((i + 1))}), ct]));
  }
  return wrap;
}
function formatMathText(raw) {
  return String((raw || "")).trim().replaceAll("\\alpha", "α").replaceAll("\\beta", "β").replaceAll("\\gamma", "γ").replaceAll("\\delta", "δ").replaceAll("\\epsilon", "ε").replaceAll("\\lambda", "λ").replaceAll("\\mu", "μ").replaceAll("\\sigma", "σ").replaceAll("\\Sigma", "Σ").replaceAll("\\pi", "π").replaceAll("\\theta", "θ").replaceAll("\\omega", "ω").replaceAll("\\sum", "∑").replaceAll("\\int", "∫").replaceAll("\\prod", "∏").replaceAll("\\infty", "∞").replaceAll("\\pm", "±").replaceAll("\\times", "×").replaceAll("\\cdot", "·").replaceAll("\\leq", "≤").replaceAll("\\geq", "≥").replaceAll("\\neq", "≠").replaceAll("\\approx", "≈").replaceAll("\\to", "→").replaceAll("\\sqrt", "√");
}
function renderMathDom(raw, displayMode) {
  const cls = (displayMode ? "un-math-block katex-display" : "un-math-inline katex");
  return domEl((displayMode ? "div" : "span"), {className: cls, role: "math", textContent: formatMathText(raw)});
}
function renderMermaidSvgDom(src) {
  const lines = String((src || "")).split("\n");
  const nodes = [];
  const idxMap = {};
  const edges = [];
  for (let i = 0; (i < lines.length); (i++)) {
    const ln = lines[i].trim();
    if (((((!ln) || ln.startsWith("graph ")) || ln.startsWith("flowchart ")) || ln.startsWith("%%"))) {
      continue;
    }
    const parts = (ln.includes("-->") ? ln.split("-->") : (ln.includes("->") ? ln.split("->") : null));
    if ((parts && (parts.length >= 2))) {
      const a = parts[0].trim();
      const b = parts[1].trim();
      if ((idxMap[a] == null)) {
        idxMap[a] = nodes.length;
        nodes.push(a);
      }
      if ((idxMap[b] == null)) {
        idxMap[b] = nodes.length;
        nodes.push(b);
      }
      edges.push([idxMap[a], idxMap[b]]);
    }
  }
  if ((nodes.length === 0)) {
    return domEl("pre", {className: "un-out-text", textContent: String((src || ""))});
  }
  const w = Math.max(420, ((nodes.length * 155) + 40));
  const svg = svgEl("svg", {class: "un-mermaid-svg", viewBox: `0 0 ${w} 112`, width: "100%", height: "112", role: "img", "aria-label": "Mermaid diagram"});
  for (let i = 0; (i < edges.length); (i++)) {
    const x1 = ((20 + (edges[i][0] * 155)) + 120);
    const x2 = (20 + (edges[i][1] * 155));
    svg.appendChild(svgEl("line", {x1, y1: 56, x2, y2: 56, stroke: "currentColor", "stroke-width": 1.5}));
  }
  for (let i = 0; (i < nodes.length); (i++)) {
    const x = (20 + (i * 155));
    svg.appendChild(svgEl("rect", {x, y: 34, width: 120, height: 44, rx: 6, fill: "none", stroke: "currentColor", "stroke-width": 1.5}));
    svg.appendChild(svgEl("text", {x: (x + 60), y: 60, "text-anchor": "middle", "font-size": 12, fill: "currentColor"}, [nodes[i]]));
  }
  return domEl("div", {className: "un-mermaid-wrap"}, [svg]);
}
function appendInlineMdNodes(parent, raw) {
  const s = String((raw || ""));
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\$[^$]+\$)/g;
  let last = 0;
  let m = re.exec(s);
  while (m) {
    if ((m.index > last)) {
      parent.appendChild(document.createTextNode(s.slice(last, m.index)));
    }
    const tok = m[0];
    if ((tok.startsWith("**") && tok.endsWith("**"))) {
      parent.appendChild(domEl("strong", {textContent: tok.slice(2, (-2))}));
    } else if ((tok.startsWith("`") && tok.endsWith("`"))) {
      parent.appendChild(domEl("code", {textContent: tok.slice(1, (-1))}));
    } else if ((tok.startsWith("$") && tok.endsWith("$"))) {
      parent.appendChild(renderMathDom(tok.slice(1, (-1)), false));
    }
    last = (m.index + tok.length);
    m = re.exec(s);
  }
  if ((last < s.length)) {
    parent.appendChild(document.createTextNode(s.slice(last)));
  }
}
function renderMarkdownViewDom(cellId, src) {
  const lines = String((src || "")).split("\n");
  const wrap = domEl("div", {className: "md-view", role: "button", tabindex: "0", "aria-label": `Edit markdown cell ${cellId}`, onClick: (ev) => {
    ev.stopPropagation();
    window.upnoteStartEdit(cellId);
  }, onKeydown: (ev) => {
    if ((ev.key === "Enter")) {
      ev.preventDefault();
      window.upnoteStartEdit(cellId);
    }
  }});
  let inFence = false;
  let fenceLang = "";
  let fenceLines = [];
  let inMath = false;
  let mathLines = [];
  for (let i = 0; (i < lines.length); (i++)) {
    const raw = lines[i];
    const tr = raw.trim();
    if (inMath) {
      if ((tr === "$$")) {
        wrap.appendChild(renderMathDom(mathLines.join("\n"), true));
        inMath = false;
        mathLines = [];
      } else {
        mathLines.push(raw);
      }
      continue;
    }
    if (inFence) {
      if (tr.startsWith("```")) {
        const block = fenceLines.join("\n");
        if ((fenceLang === "mermaid")) {
          wrap.appendChild(renderMermaidSvgDom(block));
        } else if (((fenceLang === "up.plot") || (fenceLang === "plot"))) {
          try {
            wrap.appendChild(renderDeclarativePlotSvgDom(JSON.parse(block)));
          } catch (e) {
            wrap.appendChild(domEl("pre", {className: "un-out-text", textContent: block}));
          }
        } else {
          wrap.appendChild(domEl("pre", {className: "md-code-block", textContent: block}));
        }
        inFence = false;
        fenceLang = "";
        fenceLines = [];
      } else {
        fenceLines.push(raw);
      }
      continue;
    }
    if ((tr === "$$")) {
      inMath = true;
      mathLines = [];
      continue;
    }
    if (((tr.startsWith("$$") && tr.endsWith("$$")) && (tr.length > 4))) {
      wrap.appendChild(renderMathDom(tr.slice(2, (-2)), true));
      continue;
    }
    if (tr.startsWith("```")) {
      inFence = true;
      fenceLang = tr.slice(3).trim().toLowerCase();
      fenceLines = [];
      continue;
    }
    if ((!tr)) {
      continue;
    }
    if (tr.startsWith("### ")) {
      const el = domEl("h3");
      appendInlineMdNodes(el, tr.slice(4));
      wrap.appendChild(el);
    } else if (tr.startsWith("## ")) {
      const el = domEl("h2");
      appendInlineMdNodes(el, tr.slice(3));
      wrap.appendChild(el);
    } else if (tr.startsWith("# ")) {
      const el = domEl("h1");
      appendInlineMdNodes(el, tr.slice(2));
      wrap.appendChild(el);
    } else if ((tr.startsWith("- ") || tr.startsWith("* "))) {
      const el = domEl("div", {className: "md-li"});
      appendInlineMdNodes(el, tr.slice(2));
      wrap.appendChild(el);
    } else {
      const el = domEl("p");
      appendInlineMdNodes(el, tr);
      wrap.appendChild(el);
    }
  }
  return wrap;
}
function renderDataTableDom(cellId, rawJson) {
  let obj = null;
  try {
    obj = (((typeof rawJson) === "string") ? JSON.parse(rawJson) : rawJson);
  } catch (e) {
    return domEl("pre", {className: "un-out-text", textContent: String((rawJson || ""))});
  }
  const cols = (obj.columns || []);
  const allRows = (obj.rows || []);
  const st = (tableSortState[cellId] || {col: null, asc: true, filter: ""});
  const tbody = domEl("tbody", {});
  const statSpan = domEl("span", {className: "un-tbl-stat"});
  const repaintRows = () => {
    const q = (st.filter || "").toLowerCase();
    let rows = allRows.filter((r) => ((!q) || cols.some((c) => String(((r[c.name] == null) ? "" : r[c.name])).toLowerCase().includes(q))));
    if (st.col) {
      rows = rows.slice().sort((a, b) => {
        const av = a[st.col];
        const bv = b[st.col];
        if ((((typeof av) === "number") && ((typeof bv) === "number"))) {
          return (st.asc ? (av - bv) : (bv - av));
        }
        return (st.asc ? String(((av == null) ? "" : av)).localeCompare(String(((bv == null) ? "" : bv))) : String(((bv == null) ? "" : bv)).localeCompare(String(((av == null) ? "" : av))));
      });
    }
    const colMax = {};
    for (let c = 0; (c < cols.length); (c++)) {
      const cn = cols[c].name;
      let mx = 0;
      for (let r = 0; (r < rows.length); (r++)) {
        const v = rows[r][cn];
        if ((((typeof v) === "number") && (Math.abs(v) > mx))) {
          mx = Math.abs(v);
        }
      }
      if ((mx > 0)) {
        colMax[cn] = mx;
      }
    }
    clearNode(tbody);
    const shown = Math.min(rows.length, 60);
    for (let r = 0; (r < shown); (r++)) {
      const row = rows[r];
      const tr = domEl("tr", {});
      for (let c = 0; (c < cols.length); (c++)) {
        const cn = cols[c].name;
        const v = row[cn];
        const txt = (((typeof v) === "number") ? (Number.isInteger(v) ? String(v) : v.toFixed(3)) : String(((v == null) ? "" : v)));
        if ((((typeof v) === "number") && colMax[cn])) {
          const pct = Math.max(2, Math.min(100, Math.round(((Math.abs(v) / colMax[cn]) * 100))));
          tr.appendChild(domEl("td", {className: "un-td-num"}, [domEl("div", {className: "un-num-bar-wrap"}, [domEl("div", {className: "un-num-bar", style: {width: `${pct}%`}}), domEl("span", {textContent: txt})])]));
        } else {
          tr.appendChild(domEl("td", {textContent: txt}));
        }
      }
      tbody.appendChild(tr);
    }
    statSpan.textContent = `${rows.length} rows  /  ${cols.length} cols`;
  };
  const theadRow = domEl("tr", {});
  for (let c = 0; (c < cols.length); (c++)) {
    const cn = cols[c].name;
    const dt = (cols[c].dtype || "");
    const arrow = ((st.col === cn) ? (st.asc ? " ↑" : " ↓") : "");
    theadRow.appendChild(domEl("th", {className: "un-th-sort", onClick: () => {
      if ((st.col === cn)) {
        st.asc = (!st.asc);
      } else {
        st.col = cn;
        st.asc = true;
      }
      tableSortState[cellId] = st;
      renderCells();
    }}, [domEl("span", {textContent: `${cn}${arrow}`}), (dt ? domEl("span", {className: "un-dtype", textContent: ` ${dt}`}) : null)]));
  }
  const searchInp = domEl("input", {type: "search", className: "un-tbl-search", "aria-label": `Filter table in cell ${cellId}`, placeholder: "Filter rows...", value: (st.filter || ""), onInput: (ev) => {
    st.filter = (ev.target.value || "");
    tableSortState[cellId] = st;
    repaintRows();
  }});
  repaintRows();
  return domEl("div", {className: "un-data-wrap"}, [domEl("div", {className: "un-tbl-bar"}, [searchInp, domEl("div", {className: "un-tbl-meta"}, [statSpan, domEl("button", {type: "button", className: "un-tbl-btn", title: "Download CSV", onClick: () => window.upnoteDownloadCsv(cellId)}, [iconEl("ri-download-2-line"), " CSV"])])]), domEl("div", {className: "un-tbl-scroll"}, [domEl("table", {className: "un-data-tbl"}, [domEl("thead", {}, [theadRow]), tbody])])]);
}
function renderNumTensorDom(rawJson) {
  let obj = null;
  try {
    obj = (((typeof rawJson) === "string") ? JSON.parse(rawJson) : rawJson);
  } catch (e) {
    return domEl("pre", {className: "un-out-text", textContent: String((rawJson || ""))});
  }
  const title = (obj.title || "up.num Tensor");
  const dtype = (obj.dtype || "f64");
  const shape = (Array.isArray(obj.shape) ? obj.shape.join(" x ") : (obj.shape || ""));
  const flat = [];
  if (Array.isArray(obj.matrix)) {
    for (let r = 0; (r < obj.matrix.length); (r++)) {
      for (let c = 0; (c < obj.matrix[r].length); (c++)) {
        flat.push(Number(obj.matrix[r][c]));
      }
    }
  } else if (Array.isArray(obj.values)) {
    for (let i = 0; (i < obj.values.length); (i++)) {
      flat.push(Number(obj.values[i]));
    }
  }
  const card = domEl("div", {className: "un-eco-card"}, [domEl("div", {className: "un-eco-hdr"}, [domEl("span", {textContent: title}), domEl("span", {className: "un-eco-badge", textContent: `${dtype}${(shape ? ` [${shape}]` : "")}`})])]);
  if (obj.svg) {
    const s = domEl("div", {className: "un-rich-svg"});
    s.appendChild(sanitizeHtmlToFragment(obj.svg));
    card.appendChild(s);
  } else if ((Array.isArray(obj.matrix) && (obj.matrix.length > 0))) {
    const mn = arrMin(flat);
    const mx = arrMax(flat);
    const span = ((mx - mn) || 1);
    const cols = obj.matrix[0].length;
    const grid = domEl("div", {className: "un-matrix-grid", style: {gridTemplateColumns: `repeat(${cols}, minmax(44px, 1fr))`}});
    for (let r = 0; (r < Math.min(obj.matrix.length, 12)); (r++)) {
      for (let c = 0; (c < Math.min(cols, 12)); (c++)) {
        const v = Number(obj.matrix[r][c]);
        const norm = ((v - mn) / span);
        grid.appendChild(domEl("div", {className: ((norm > 0.58) ? "un-mcell inv" : "un-mcell"), style: {background: `rgba(128,128,128,${(0.08 + (norm * 0.72)).toFixed(2)})`}, title: `[${r},${c}] = ${v}`, textContent: (Number.isInteger(v) ? String(v) : v.toFixed(2))}));
      }
    }
    card.appendChild(domEl("div", {className: "un-matrix-wrap"}, [grid]));
  }
  if ((flat.length > 0)) {
    const mn = arrMin(flat);
    const mx = arrMax(flat);
    const sum = flat.reduce((a, b) => (a + b), 0);
    card.appendChild(domEl("div", {className: "un-eco-stats", textContent: `n=${flat.length}  min=${mn.toFixed(3)}  max=${mx.toFixed(3)}  mean=${(sum / flat.length).toFixed(3)}`}));
  }
  return card;
}
function renderDeclarativePlotSvgDom(obj) {
  const series = (Array.isArray(obj.series) ? obj.series : []);
  const pts = ((series.length > 0) ? ((series[0].values || series[0].y) || []) : (obj.values || []));
  if (((!Array.isArray(pts)) || (pts.length === 0))) {
    return domEl("pre", {className: "un-out-text", textContent: JSON.stringify(obj)});
  }
  const W = 540;
  const H = 180;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const pw = ((W - padL) - padR);
  const ph = ((H - padT) - padB);
  const mn = arrMin(pts);
  const mx = arrMax(pts);
  const span = ((mx - mn) || 1);
  const svg = svgEl("svg", {viewBox: `0 0 ${W} ${H}`, width: "100%", class: "un-plot-svg", role: "img", "aria-label": (obj.title || "up.plot chart")});
  svg.appendChild(svgEl("line", {x1: padL, y1: padT, x2: padL, y2: (padT + ph), stroke: "var(--border)"}));
  svg.appendChild(svgEl("line", {x1: padL, y1: (padT + ph), x2: (padL + pw), y2: (padT + ph), stroke: "var(--border)"}));
  const coords = [];
  for (let i = 0; (i < pts.length); (i++)) {
    const x = (padL + ((pts.length === 1) ? (pw / 2) : ((i / (pts.length - 1)) * pw)));
    const y = ((padT + ph) - (((pts[i] - mn) / span) * ph));
    coords.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  svg.appendChild(svgEl("polyline", {fill: "none", stroke: "var(--fg)", "stroke-width": 2, points: coords.join(" ")}));
  svg.appendChild(svgEl("text", {x: (padL - 6), y: (padT + 4), "text-anchor": "end", "font-size": 10, fill: "var(--muted)"}, [mx.toFixed(2)]));
  svg.appendChild(svgEl("text", {x: (padL - 6), y: (padT + ph), "text-anchor": "end", "font-size": 10, fill: "var(--muted)"}, [mn.toFixed(2)]));
  return svg;
}
function renderPlotDom(cellId, rawJson) {
  let obj = null;
  try {
    obj = (((typeof rawJson) === "string") ? JSON.parse(rawJson) : rawJson);
  } catch (e) {
    return domEl("pre", {className: "un-out-text", textContent: String((rawJson || ""))});
  }
  const card = domEl("div", {className: "un-plot-card"}, [domEl("div", {className: "un-eco-hdr"}, [domEl("span", {textContent: (obj.title || "up.plot Figure")}), domEl("button", {type: "button", className: "un-tbl-btn", title: "Download SVG", onClick: () => window.upnoteDownloadSvg(cellId)}, [iconEl("ri-download-2-line"), " SVG"])])]);
  const body = domEl("div", {className: "un-rich-plot"});
  if (obj.svg) {
    body.appendChild(sanitizeHtmlToFragment(obj.svg));
  } else {
    body.appendChild(renderDeclarativePlotSvgDom(obj));
  }
  card.appendChild(body);
  return card;
}
function renderAudioWaveBars(arr) {
  const W = 520;
  const H = 64;
  const svg = svgEl("svg", {viewBox: `0 0 ${W} ${H}`, width: "100%", height: "64", role: "img", "aria-label": "Audio waveform"});
  const step = (W / Math.max(1, arr.length));
  for (let i = 0; (i < arr.length); (i++)) {
    const amp = Math.min(1, Math.abs((Number(arr[i]) || 0)));
    const h = Math.max(2, (amp * (H - 8)));
    svg.appendChild(svgEl("rect", {x: (i * step).toFixed(1), y: ((H - h) / 2).toFixed(1), width: Math.max(1.5, (step - 1.2)).toFixed(1), height: h.toFixed(1), rx: 1, fill: "var(--fg)"}));
  }
  return svg;
}
function renderOutputDom(cellId, o) {
  const renderer = findMimeRenderer(o.mime);
  if ((renderer && ((typeof renderer.render) === "function"))) {
    try {
      const out = renderer.render(o.data, getHostHelpers(), {cellId, mime: o.mime});
      if ((out instanceof Node)) {
        return out;
      }
      const wrap = domEl("div", {className: "un-ext-out"});
      wrap.appendChild(sanitizeHtmlToFragment(String(((out == null) ? "" : out))));
      return wrap;
    } catch (e) {
    }
  }
  return domEl("pre", {className: "un-out-text", textContent: String((o.data || ""))});
}
function renderExtCellActionsDom(cell) {
  const exts = getEnabledExtensions();
  const btns = [];
  for (let i = 0; (i < exts.length); (i++)) {
    const ex = exts[i];
    for (let a = 0; (a < ex.cellActions.length); (a++)) {
      const act = ex.cellActions[a];
      const eid = ex.id;
      const aIdx = a;
      btns.push(domEl("button", {type: "button", className: "icon-btn-xs", title: (act.title || act.id), "aria-label": (act.title || act.id), onClick: (ev) => {
        ev.stopPropagation();
        window.upnoteRunExtCellAction(eid, aIdx, cell.id);
      }}, [iconEl((act.icon || "ri-puzzle-line"))]));
    }
  }
  return btns;
}
function renderEmptyStateDom() {
  return domEl("div", {className: "empty-state"}, [domEl("div", {className: "empty-icon"}, [iconEl("ri-booklet-line")]), domEl("h2", {className: "empty-title", textContent: "Start Your Reactive Notebook"}), domEl("p", {className: "empty-sub", textContent: "Add code, SQL, markdown, or interactive widget cells. Press Shift+Enter to run reactive waves."}), domEl("div", {className: "empty-actions"}, [domEl("button", {type: "button", className: "btn btn-primary", onClick: () => window.upnoteLoadStarter()}, [iconEl("ri-sparkling-line"), " Load Starter Example"]), domEl("button", {type: "button", className: "btn", onClick: () => window.upnoteAddCell("code")}, [iconEl("ri-code-s-slash-line"), " Code Cell"]), domEl("button", {type: "button", className: "btn", onClick: () => window.upnoteAddCell("sql")}, [iconEl("ri-database-2-line"), " SQL Cell"]), domEl("button", {type: "button", className: "btn", onClick: () => window.upnoteAddCell("control")}, [iconEl("ri-equalizer-line"), " Control Widget"])])]);
}
function renderSingleCellCard(c, i, total, nbNeighbors) {
  const isSel = (selectedCellId === c.id);
  const isRunning = (!(!runningCells[c.id]));
  const isEditing = (!(!editingCells[c.id]));
  const isExec = (((c.kind === "code") || (c.kind === "sql")) || (c.kind === "control"));
  const execIdx = (isRunning ? "[*]" : (((c.status === "error") || (c.status === "timeout")) ? "[!]" : ((c.execCount > 0) ? `[${c.execCount}]` : "[ ]")));
  const durStr = (isRunning ? `${Math.max(1, (Date.now() - (runningStartMs[c.id] || Date.now())))} ms` : (c.cacheHit ? "cached" : fmtDuration((c.wallUs || (c.durationMs * 1000)))));
  const lang = ((c.kind === "sql") ? "sql" : (c.language || "up"));
  const dagCls = (nbNeighbors.upstream.has(c.id) ? " dag-upstream" : (nbNeighbors.downstream.has(c.id) ? " dag-downstream" : ""));
  const statusCls = (((c.status === "error") || (c.status === "timeout")) ? " cell-error" : ((c.status === "stale") ? " cell-stale" : ""));
  const cls = `cell${(isSel ? " selected" : "")}${(isRunning ? " running" : "")}${statusCls}${dagCls}`;
  const gutterChildren = [];
  if (isExec) {
    gutterChildren.push((isRunning ? domEl("button", {type: "button", className: "gutter-play gutter-stop", title: "Interrupt execution", "aria-label": `Interrupt cell ${c.id}`, onClick: (ev) => {
      ev.stopPropagation();
      window.upnoteInterruptKernel();
    }}, [iconEl("ri-stop-fill")]) : domEl("button", {type: "button", className: "gutter-play", title: `Run ${c.id} (Shift+Enter)`, "aria-label": `Run cell ${c.id}`, onClick: (ev) => {
      ev.stopPropagation();
      window.upnoteRunCell(c.id, false);
    }}, [iconEl("ri-play-fill")])));
    gutterChildren.push(domEl("span", {className: `exec-idx${(isRunning ? " spin" : "")}`, textContent: execIdx}));
  } else {
    gutterChildren.push(domEl("span", {className: "md-gutter-icon"}, [iconEl("ri-markdown-line")]));
  }
  const metaLeft = [domEl("span", {className: "cell-id", textContent: c.id})];
  if ((c.kind === "sql")) {
    metaLeft.push(domEl("span", {className: "cell-kind-tag cell-kind-sql", textContent: "SQL"}));
  } else if ((c.kind === "code")) {
    const langSel = domEl("select", {className: "lang-select", "aria-label": `Language for cell ${c.id}`, onClick: (ev) => ev.stopPropagation(), onChange: (ev) => window.upnoteChangeCellLang(c.id, ev.target.value)});
    const langs = getAvailableLanguages();
    for (let li = 0; (li < langs.length); (li++)) {
      langSel.appendChild(domEl("option", {value: langs[li], selected: (langs[li] === lang), textContent: langs[li]}));
    }
    metaLeft.push(langSel);
  } else {
    metaLeft.push(domEl("span", {className: "cell-kind-tag", textContent: c.kind}));
  }
  if ((c.status === "stale")) {
    metaLeft.push(domEl("span", {className: "cell-stale-badge", textContent: "stale"}));
  }
  if (durStr) {
    metaLeft.push(domEl("span", {className: (isRunning ? "cell-dur cell-elapsed-live" : "cell-dur"), "data-cell": c.id}, [iconEl((isRunning ? "ri-loader-4-line" : "ri-time-line")), ` ${durStr}`]));
  }
  if (((c.waveIndex >= 0) && isExec)) {
    metaLeft.push(domEl("span", {className: "cell-wave", textContent: `w${c.waveIndex}`}));
  }
  const actChildren = renderExtCellActionsDom(c);
  if ((c.kind !== "control")) {
    actChildren.push(domEl("button", {type: "button", className: "icon-btn-xs", title: "Edit source", "aria-label": `Edit cell ${c.id}`, onClick: (ev) => {
      ev.stopPropagation();
      window.upnoteStartEdit(c.id);
    }}, [iconEl("ri-edit-line")]));
  }
  actChildren.push(domEl("button", {type: "button", className: "icon-btn-xs", title: "Move up", "aria-label": `Move cell ${c.id} up`, onClick: (ev) => {
    ev.stopPropagation();
    window.upnoteMoveCell(c.id, Math.max(0, (i - 1)));
  }}, [iconEl("ri-arrow-up-s-line")]), domEl("button", {type: "button", className: "icon-btn-xs", title: "Move down", "aria-label": `Move cell ${c.id} down`, onClick: (ev) => {
    ev.stopPropagation();
    window.upnoteMoveCell(c.id, Math.min((total - 1), (i + 1)));
  }}, [iconEl("ri-arrow-down-s-line")]), domEl("button", {type: "button", className: "icon-btn-xs", title: "Delete cell", "aria-label": `Delete cell ${c.id}`, onClick: (ev) => {
    ev.stopPropagation();
    window.upnoteDeleteCell(c.id);
  }}, [iconEl("ri-delete-bin-line")]));
  let bodyNode = null;
  if (((c.kind === "control") && c.widget)) {
    bodyNode = renderWidgetDom(c);
  } else if (isEditing) {
    const lineCount = Math.max(3, (String((c.source || "")).split("\n").length + 1));
    bodyNode = domEl("textarea", {className: "cell-editor", "data-cell": c.id, "aria-label": `Source editor for cell ${c.id}`, rows: String(lineCount), spellcheck: "false", value: (c.source || ""), onClick: (ev) => ev.stopPropagation(), onFocus: () => setMode("edit"), onKeydown: (ev) => window.upnoteEditorKey(ev, c.id, ev.target), onBlur: (ev) => window.upnoteFinishEdit(c.id, ev.target.value)});
  } else if ((c.kind === "markdown")) {
    bodyNode = renderMarkdownViewDom(c.id, c.source);
  } else {
    bodyNode = renderCodeViewDom(c.id, c.source, lang);
  }
  const bodyChildren = [domEl("div", {className: "cell-meta"}, [domEl("div", {className: "cell-meta-left"}, metaLeft), domEl("div", {className: "cell-actions"}, actChildren)]), domEl("div", {className: "cell-source-wrap"}, [bodyNode])];
  if (((c.outputs && (c.outputs.length > 0)) && (c.kind !== "control"))) {
    const outBox = domEl("div", {className: "cell-out"});
    for (let oi = 0; (oi < c.outputs.length); (oi++)) {
      outBox.appendChild(renderOutputDom(c.id, c.outputs[oi]));
    }
    bodyChildren.push(outBox);
  }
  return domEl("article", {className: cls, "data-id": c.id, "data-kind": c.kind, onClick: () => window.upnoteSelectCell(c.id)}, [domEl("div", {className: "cell-shell"}, [domEl("div", {className: "cell-gutter"}, gutterChildren), domEl("div", {className: "cell-body"}, bodyChildren)])]);
}
function renderCells() {
  const el = document.getElementById("cellList");
  if (((!el) || (!currentNotebook))) {
    return;
  }
  clearNode(el);
  const cells = (currentNotebook.cells || []);
  if ((cells.length === 0)) {
    el.appendChild(renderEmptyStateDom());
    return;
  }
  const nbNeighbors = getDagNeighbors(selectedCellId);
  for (let i = 0; (i < cells.length); (i++)) {
    el.appendChild(renderSingleCellCard(cells[i], i, cells.length, nbNeighbors));
  }
  el.appendChild(domEl("div", {className: "cell-add-strip"}, [domEl("button", {type: "button", className: "add-strip-btn", onClick: () => window.upnoteAddCell("code")}, [iconEl("ri-code-s-slash-line"), " Code"]), domEl("button", {type: "button", className: "add-strip-btn", onClick: () => window.upnoteAddCell("sql")}, [iconEl("ri-database-2-line"), " SQL"]), domEl("button", {type: "button", className: "add-strip-btn", onClick: () => window.upnoteAddCell("markdown")}, [iconEl("ri-markdown-line"), " Markdown"]), domEl("button", {type: "button", className: "add-strip-btn", onClick: () => window.upnoteAddCell("control")}, [iconEl("ri-equalizer-line"), " Control"])]));
}
function renderFileTreeNodes(relDir) {
  const entries = (dirCache[relDir] || []);
  const frag = document.createDocumentFragment();
  if ((entries.length === 0)) {
    if ((relDir === "")) {
      frag.appendChild(domEl("div", {className: "tree-empty", textContent: "Empty workspace"}));
    }
    return frag;
  }
  for (let i = 0; (i < entries.length); (i++)) {
    const e = entries[i];
    const isOpen = (!(!expandedDirs[e.path]));
    const isActive = ((!e.isDir) && (activePath === e.path));
    const isSelDir = (e.isDir && (selectedDir === e.path));
    if (e.isDir) {
      const folderRow = domEl("div", {className: `file-row folder-row${(isSelDir ? " sel-dir" : "")}`, role: "treeitem", "aria-expanded": (isOpen ? "true" : "false")}, [domEl("button", {type: "button", className: "file-main", onClick: () => window.upnoteToggleDir(e.path)}, [iconEl((isOpen ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line")), iconEl((isOpen ? "ri-folder-open-line" : "ri-folder-3-line")), domEl("span", {className: "file-name", textContent: e.name})]), domEl("div", {className: "file-row-acts"}, [domEl("button", {type: "button", className: "icon-btn-xs", title: `New notebook in ${e.path}`, "aria-label": `New notebook in ${e.path}`, onClick: (ev) => {
        ev.stopPropagation();
        window.upnoteBeginCreate("notebook", e.path);
      }}, [iconEl("ri-file-add-line")]), domEl("button", {type: "button", className: "icon-btn-xs", title: `New folder in ${e.path}`, "aria-label": `New folder in ${e.path}`, onClick: (ev) => {
        ev.stopPropagation();
        window.upnoteBeginCreate("folder", e.path);
      }}, [iconEl("ri-folder-add-line")])])]);
      const nodeWrap = domEl("div", {className: "tree-node"}, [folderRow]);
      if (isOpen) {
        const kids = domEl("div", {className: "tree-children", role: "group"});
        kids.appendChild(renderFileTreeNodes(e.path));
        nodeWrap.appendChild(kids);
      }
      frag.appendChild(nodeWrap);
    } else {
      const isNb = (e.name.endsWith(".upnb") || e.name.endsWith(".ipynb"));
      const iconCls = (isNb ? "ri-booklet-line" : (e.name.endsWith(".up") ? "ri-code-s-slash-line" : "ri-file-text-line"));
      const fileRow = domEl("div", {className: `file-row${(isActive ? " active" : "")}`, role: "treeitem", "aria-selected": (isActive ? "true" : "false")}, [domEl("button", {type: "button", className: "file-main", onClick: () => window.upnoteClickFile(e.path)}, [domEl("span", {className: "tree-indent", "aria-hidden": "true"}), iconEl(iconCls), domEl("span", {className: "file-name", textContent: e.name})]), domEl("div", {className: "file-row-acts"}, [domEl("button", {type: "button", className: "icon-btn-xs", title: `Delete ${e.name}`, "aria-label": `Delete ${e.name}`, onClick: (ev) => {
        ev.stopPropagation();
        window.upnoteDeleteFile(e.path);
      }}, [iconEl("ri-delete-bin-line")])])]);
      frag.appendChild(fileRow);
    }
  }
  return frag;
}
function renderExplorerTree() {
  const fl = document.getElementById("fileList");
  if ((!fl)) {
    return;
  }
  clearNode(fl);
  fl.appendChild(renderFileTreeNodes(""));
  const targetEl = document.getElementById("explorerTarget");
  if (targetEl) {
    if (selectedDir) {
      clearNode(targetEl);
      targetEl.appendChild(domEl("span", {}, ["Target: ", domEl("code", {textContent: `${selectedDir}/`}), " ", domEl("button", {type: "button", className: "link-btn", textContent: "root", onClick: () => window.upnoteSelectRootDir()})]));
      targetEl.style.display = "block";
    } else {
      targetEl.style.display = "none";
    }
  }
}
function renderSnapshotDiffCard(diffData) {
  if (((!diffData) || (!Array.isArray(diffData.diffs)))) {
    return domEl("div");
  }
  const box = domEl("div", {className: "panel-card diff-card"}, [domEl("div", {className: "panel-title"}, [`Cell Diff vs ${diffData.snapshotId}  (+${(diffData.added || 0)} added, ~${(diffData.modified || 0)} modified, -${(diffData.removed || 0)} removed)`])]);
  const rows = diffData.diffs;
  for (let i = 0; (i < rows.length); (i++)) {
    const d = rows[i];
    const badgeCls = `diff-badge diff-${d.changeType}`;
    const item = domEl("div", {className: "diff-row"}, [domEl("div", {className: "diff-row-hdr"}, [domEl("span", {className: badgeCls, textContent: d.changeType.toUpperCase()}), domEl("code", {textContent: `[${d.cellId}] ${d.kind}`}), domEl("span", {className: "diff-summary", textContent: (d.summary || "")})])]);
    if ((((d.changeType === "modified") || (d.changeType === "added")) || (d.changeType === "removed"))) {
      const pre = domEl("pre", {className: "diff-code"});
      if (d.beforeSource) {
        pre.appendChild(domEl("div", {className: "diff-del", textContent: `- ${d.beforeSource}`}));
      }
      if (d.afterSource) {
        pre.appendChild(domEl("div", {className: "diff-add", textContent: `+ ${d.afterSource}`}));
      }
      item.appendChild(pre);
    }
    box.appendChild(item);
  }
  return box;
}
function renderHistoryPanel() {
  const el = document.getElementById("historyPanel");
  if ((!el)) {
    return;
  }
  clearNode(el);
  const snaps = ((currentSnapshots && currentSnapshots.snapshots) || []);
  const hdr = domEl("div", {className: "panel-card"}, [domEl("div", {className: "history-hdr"}, [domEl("div", {}, [domEl("div", {className: "panel-title", textContent: "Snapshot History & Cell Diff"}), domEl("div", {className: "empty-sub", textContent: "Capture point-in-time snapshots, inspect cell-level diffs, or restore previous notebook versions."})]), domEl("button", {type: "button", className: "btn btn-primary", onClick: () => window.upnoteCaptureSnapshot()}, [iconEl("ri-camera-line"), " Capture Snapshot"])])]);
  el.appendChild(hdr);
  if ((snaps.length === 0)) {
    el.appendChild(domEl("div", {className: "panel-card", textContent: "No snapshots captured yet. Click Capture Snapshot or save the notebook to create one."}));
    return;
  }
  const listCard = domEl("div", {className: "panel-card"});
  for (let i = 0; (i < snaps.length); (i++)) {
    const s = snaps[i];
    const ts = (s.timestampMs ? new Date(s.timestampMs).toLocaleTimeString() : "");
    listCard.appendChild(domEl("div", {className: "snap-row"}, [domEl("div", {className: "snap-meta"}, [domEl("strong", {textContent: (s.label || s.id)}), domEl("code", {textContent: `${s.id}  /  ${s.cellCount} cells  /  ${ts}`})]), domEl("div", {className: "snap-actions"}, [domEl("button", {type: "button", className: "btn btn-sm", textContent: "Diff", onClick: () => window.upnoteDiffSnapshot(s.id)}), domEl("button", {type: "button", className: "btn btn-sm", textContent: "Restore", onClick: () => window.upnoteRestoreSnapshot(s.id)})])]));
  }
  el.appendChild(listCard);
  if (currentSnapshotDiff) {
    el.appendChild(renderSnapshotDiffCard(currentSnapshotDiff));
  }
}
function getHostHelpers() {
  return {escapeHtml: escHtml, domEl, svgEl, sanitizeHtml: sanitizeHtmlToFragment, formatDuration: fmtDuration, formatBytes: fmtBytes, theme: () => (document.documentElement.dataset.theme || "light")};
}
function registerExtension(def) {
  if (((!def) || (!def.id))) {
    return null;
  }
  const existing = extMap[def.id];
  const entry = {id: def.id, name: (def.name || def.id), version: (def.version || "0.1.0"), description: (def.description || ""), builtin: (!(!def.builtin)), enabled: (existing ? existing.enabled : (!extDisabled[def.id])), highlighters: [], mimeRenderers: [], menuItems: [], toolbarActions: [], cellActions: [], sidebarPanels: [], statusBarItems: []};
  const ctx = {registerSyntaxHighlighter: (h) => {
    if (((h && h.id) && ((typeof h.tokenizeLine) === "function"))) {
      entry.highlighters.push(h);
    }
  }, registerMimeRenderer: (r) => {
    if (((r && r.mime) && ((typeof r.render) === "function"))) {
      entry.mimeRenderers.push(r);
    }
  }, registerMenuItem: (item) => {
    if (((item && item.label) && ((typeof item.run) === "function"))) {
      entry.menuItems.push(item);
    }
  }, registerToolbarAction: (act) => {
    if (((act && act.id) && ((typeof act.run) === "function"))) {
      entry.toolbarActions.push(act);
    }
  }, registerCellAction: (act) => {
    if (((act && act.id) && ((typeof act.run) === "function"))) {
      entry.cellActions.push(act);
    }
  }, registerSidebarPanel: (panel) => {
    if (((panel && panel.id) && ((typeof panel.render) === "function"))) {
      entry.sidebarPanels.push(panel);
    }
  }, registerStatusBarItem: (item) => {
    if (((item && item.id) && ((typeof item.render) === "function"))) {
      entry.statusBarItems.push(item);
    }
  }, getNotebook: () => currentNotebook, getDag: () => currentDag, getProfile: () => currentProfile, getSelectedCellId: () => selectedCellId, setStatus: (msg) => setStatus(msg, "ready"), notify: (msg, kind) => showToast(msg, {kind: (kind || "info")}), addCell: (kind, source, language) => window.upnoteAddCell(kind, source, language), runCell: (id) => window.upnoteRunCell(id), runAll: (force) => window.upnoteRunAll(force), focusCell: (id) => window.upnoteFocusCell(id), refresh: () => refreshAll(), helpers: getHostHelpers()};
  try {
    if (((typeof def.activate) === "function")) {
      def.activate(ctx);
    }
  } catch (e) {
  }
  if (existing) {
    const idx = extRegistry.indexOf(existing);
    if ((idx >= 0)) {
      extRegistry[idx] = entry;
    }
  } else {
    extRegistry.push(entry);
  }
  extMap[entry.id] = entry;
  renderExtensionChrome();
  if (currentNotebook) {
    renderCells();
  }
  if ((activeTab === "extensions")) {
    renderExtensionsPanel();
  }
  return entry;
}
window.UpNote = {version: "0.2.0", extensions: {register: registerExtension, list: () => extRegistry.map((e) => ({id: e.id, name: e.name, version: e.version, builtin: e.builtin, enabled: e.enabled, description: e.description})), setEnabled: (id, enabled) => {
  const ex = extMap[id];
  if ((!ex)) {
    return false;
  }
  ex.enabled = (!(!enabled));
  extDisabled[id] = (!ex.enabled);
  renderExtensionChrome();
  if (currentNotebook) {
    renderCells();
  }
  if ((activeTab === "extensions")) {
    renderExtensionsPanel();
  }
  return true;
}}};
function getEnabledExtensions() {
  return extRegistry.filter((e) => e.enabled);
}
function getAvailableLanguages() {
  const set = new Set(["up", "sql"]);
  const exts = getEnabledExtensions();
  for (let i = 0; (i < exts.length); (i++)) {
    for (let j = 0; (j < exts[i].highlighters.length); (j++)) {
      set.add(exts[i].highlighters[j].id);
    }
  }
  return Array.from(set);
}
function findSyntaxHighlighter(langId) {
  const key = String((langId || "up")).toLowerCase();
  const exts = getEnabledExtensions();
  for (let i = (exts.length - 1); (i >= 0); (i--)) {
    const hls = exts[i].highlighters;
    for (let j = (hls.length - 1); (j >= 0); (j--)) {
      const h = hls[j];
      if ((h.id.toLowerCase() === key)) {
        return h;
      }
      if ((Array.isArray(h.aliases) && h.aliases.some((a) => (String(a).toLowerCase() === key)))) {
        return h;
      }
    }
  }
  return null;
}
function findMimeRenderer(mime) {
  const exts = getEnabledExtensions();
  let best = null;
  let bestPrio = (-9999);
  for (let i = 0; (i < exts.length); (i++)) {
    const rs = exts[i].mimeRenderers;
    for (let j = 0; (j < rs.length); (j++)) {
      const r = rs[j];
      const match = (((r.mime === mime) || ((r.mime === "*") && (!best))) || (r.mime.endsWith("/*") && mime.startsWith(r.mime.slice(0, (-1)))));
      if (match) {
        const prio = ((r.priority != null) ? r.priority : (exts[i].builtin ? 0 : 20));
        if ((prio >= bestPrio)) {
          best = r;
          bestPrio = prio;
        }
      }
    }
  }
  return best;
}
function tokenizeUpLine(line) {
  const toks = [];
  let i = 0;
  while ((i < line.length)) {
    const ch = line[i];
    if ((ch === "#")) {
      toks.push({text: line.slice(i), token: "cmt"});
      break;
    }
    if (((ch === "\"") || (ch === "'"))) {
      let j = (i + 1);
      while ((j < line.length)) {
        if ((line[j] === "\\")) {
          j += 2;
          continue;
        }
        if ((line[j] === ch)) {
          j += 1;
          break;
        }
        j += 1;
      }
      toks.push({text: line.slice(i, j), token: "str"});
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = (i + 1);
      while (((j < line.length) && /[0-9._]/.test(line[j]))) {
        j += 1;
      }
      toks.push({text: line.slice(i, j), token: "num"});
      i = j;
      continue;
    }
    if (isIdentStart(ch)) {
      let j = (i + 1);
      while (((j < line.length) && isIdentChar(line[j]))) {
        j += 1;
      }
      const w = line.slice(i, j);
      let tok = "";
      if (UP_KEYWORDS.has(w)) {
        tok = "kw";
      } else if (UP_TYPES.has(w)) {
        tok = "type";
      } else if ((line[j] === "(")) {
        tok = "fn";
      }
      toks.push({text: w, token: tok});
      i = j;
      continue;
    }
    toks.push({text: ch, token: ""});
    i += 1;
  }
  return toks;
}
function tokenizeSqlLine(line) {
  const toks = [];
  let i = 0;
  while ((i < line.length)) {
    if ((line.slice(i, (i + 2)) === "--")) {
      toks.push({text: line.slice(i), token: "cmt"});
      break;
    }
    const ch = line[i];
    if (((ch === "'") || (ch === "\""))) {
      let j = (i + 1);
      while (((j < line.length) && (line[j] !== ch))) {
        j += 1;
      }
      toks.push({text: line.slice(i, (j + 1)), token: "str"});
      i = (j + 1);
      continue;
    }
    if (((((ch === "$") || (ch === ":")) && ((i + 1) < line.length)) && isIdentStart(line[(i + 1)]))) {
      let j = (i + 1);
      while (((j < line.length) && isIdentChar(line[j]))) {
        j += 1;
      }
      toks.push({text: line.slice(i, j), token: "type"});
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = (i + 1);
      while (((j < line.length) && /[0-9.]/.test(line[j]))) {
        j += 1;
      }
      toks.push({text: line.slice(i, j), token: "num"});
      i = j;
      continue;
    }
    if (isIdentStart(ch)) {
      let j = (i + 1);
      while (((j < line.length) && isIdentChar(line[j]))) {
        j += 1;
      }
      const w = line.slice(i, j);
      toks.push({text: w, token: (SQL_KEYWORDS.has(w.toUpperCase()) ? "kw" : ((line[j] === "(") ? "fn" : ""))});
      i = j;
      continue;
    }
    toks.push({text: ch, token: ""});
    i += 1;
  }
  return toks;
}
function registerBuiltinExtensions() {
  registerExtension({id: "upnote.builtin-languages", name: "Up & SQL Syntax Pack", version: "0.2.0", builtin: true, description: "UpLight semantic syntax highlighters for native up and reactive SQL cells.", activate: (ctx) => {
    ctx.registerSyntaxHighlighter({id: "up", aliases: ["upx", "upnb"], tokenizeLine: tokenizeUpLine});
    ctx.registerSyntaxHighlighter({id: "sql", aliases: ["sqlite", "postgres"], tokenizeLine: tokenizeSqlLine});
  }});
  registerExtension({id: "upnote.builtin-ecosystem", name: "up.data / up.num / up.plot / Media", version: "0.2.0", builtin: true, description: "Interactive tables, numeric tensor grids, SVG/declarative plots, audio, video, and sanitized HTML.", activate: (ctx) => {
    ctx.registerMimeRenderer({mime: "application/vnd.up.table+json", priority: 10, render: (d, _h, info) => renderDataTableDom(info.cellId, d)});
    ctx.registerMimeRenderer({mime: "application/vnd.up.data+json", priority: 10, render: (d, _h, info) => renderDataTableDom(info.cellId, d)});
    ctx.registerMimeRenderer({mime: "application/vnd.up.tensor+json", priority: 10, render: (d) => renderNumTensorDom(d)});
    ctx.registerMimeRenderer({mime: "application/vnd.up.num+json", priority: 10, render: (d) => renderNumTensorDom(d)});
    ctx.registerMimeRenderer({mime: "application/vnd.up.plot+json", priority: 10, render: (d, _h, info) => renderPlotDom(info.cellId, d)});
    ctx.registerMimeRenderer({mime: "image/svg+xml", priority: 10, render: (d) => {
      const w = domEl("div", {className: "un-rich-svg"});
      w.appendChild(sanitizeHtmlToFragment(d));
      return w;
    }});
    ctx.registerMimeRenderer({mime: "text/html", priority: 10, render: (d) => {
      const w = domEl("div", {className: "un-rich-html"});
      w.appendChild(sanitizeHtmlToFragment(d));
      return w;
    }});
    ctx.registerMimeRenderer({mime: "image/*", priority: 5, render: (d, _h, info) => domEl("img", {className: "un-rich-img", src: normalizeMediaSrc(info.mime, d), alt: "Cell image output"})});
    ctx.registerMimeRenderer({mime: "audio/*", priority: 5, render: (d, _h, info) => domEl("audio", {controls: true, className: "un-rich-audio", src: normalizeMediaSrc(info.mime, d)})});
    ctx.registerMimeRenderer({mime: "video/*", priority: 5, render: (d, _h, info) => domEl("video", {controls: true, className: "un-rich-video", src: normalizeMediaSrc(info.mime, d)})});
    ctx.registerMimeRenderer({mime: "application/vnd.up.audio+json", priority: 10, render: (d) => {
      try {
        const obj = (((typeof d) === "string") ? JSON.parse(d) : d);
        return domEl("div", {className: "un-eco-card"}, [domEl("div", {className: "un-eco-hdr"}, [domEl("span", {textContent: (obj.title || "up.audio")})]), (Array.isArray(obj.samples) ? renderAudioWaveBars(obj.samples) : domEl("div", {className: "un-eco-meta", textContent: (obj.summary || "")}))]);
      } catch (e) {
        return domEl("pre", {className: "un-out-text", textContent: String(d)});
      }
    }});
  }});
}
function renderExtensionChrome() {
  const exts = getEnabledExtensions();
  const tbSlot = document.getElementById("extToolbarSlot");
  const tbSep = document.getElementById("extToolbarSep");
  if (tbSlot) {
    clearNode(tbSlot);
    let cnt = 0;
    for (let i = 0; (i < exts.length); (i++)) {
      const ex = exts[i];
      for (let a = 0; (a < ex.toolbarActions.length); (a++)) {
        const act = ex.toolbarActions[a];
        const eid = ex.id;
        const aIdx = a;
        tbSlot.appendChild(domEl("button", {type: "button", className: "icon-btn", title: (act.title || act.id), "aria-label": (act.title || act.id), onClick: () => window.upnoteRunExtToolbar(eid, aIdx)}, [iconEl((act.icon || "ri-puzzle-line"))]));
        cnt += 1;
      }
    }
    if (tbSep) {
      tbSep.style.display = ((cnt > 0) ? "inline-block" : "none");
    }
  }
  const menuSlot = document.getElementById("extMenuSlot");
  const menuSep = document.getElementById("extMenuSep");
  if (menuSlot) {
    clearNode(menuSlot);
    let cnt = 0;
    for (let i = 0; (i < exts.length); (i++)) {
      const ex = exts[i];
      for (let m = 0; (m < ex.menuItems.length); (m++)) {
        const item = ex.menuItems[m];
        const eid = ex.id;
        const mIdx = m;
        menuSlot.appendChild(domEl("button", {type: "button", className: "menu-item", role: "menuitem", onClick: () => window.upnoteRunExtMenu(eid, mIdx)}, [iconEl((item.icon || "ri-puzzle-line")), domEl("span", {textContent: item.label})]));
        cnt += 1;
      }
    }
    if (menuSep) {
      menuSep.style.display = ((cnt > 0) ? "block" : "none");
    }
  }
  const sideSlot = document.getElementById("extSidebarPanels");
  if (sideSlot) {
    clearNode(sideSlot);
    for (let i = 0; (i < exts.length); (i++)) {
      const ex = exts[i];
      for (let p = 0; (p < ex.sidebarPanels.length); (p++)) {
        const panel = ex.sidebarPanels[p];
        let content = "";
        try {
          content = panel.render(currentNotebook, getHostHelpers());
        } catch (e) {
        }
        const bodyEl = domEl("div", {className: "ext-side-body"});
        if ((content instanceof Node)) {
          bodyEl.appendChild(content);
        } else {
          bodyEl.appendChild(sanitizeHtmlToFragment(String((content || ""))));
        }
        sideSlot.appendChild(domEl("div", {className: "side-section"}, [domEl("div", {className: "side-hdr"}, [domEl("span", {className: "side-title"}, [iconEl((panel.icon || "ri-puzzle-line")), ` ${(panel.title || panel.id)}`])]), bodyEl]));
      }
    }
  }
  const sbSlot = document.getElementById("extStatusBar");
  if (sbSlot) {
    clearNode(sbSlot);
    for (let i = 0; (i < exts.length); (i++)) {
      const ex = exts[i];
      for (let s = 0; (s < ex.statusBarItems.length); (s++)) {
        let txt = "";
        try {
          txt = ex.statusBarItems[s].render(currentNotebook, getHostHelpers());
        } catch (e) {
        }
        if (txt) {
          sbSlot.appendChild(domEl("span", {className: "sb-ext-chip", textContent: String(txt)}));
        }
      }
    }
  }
}
function getDagNeighbors(cellId) {
  const upstream = new Set();
  const downstream = new Set();
  if (((!currentDag) || (!cellId))) {
    return {upstream, downstream};
  }
  const nodes = (currentDag.nodes || []);
  for (let i = 0; (i < nodes.length); (i++)) {
    const nd = nodes[i];
    const deps = (nd.deps || []);
    if ((nd.id === cellId)) {
      for (let d = 0; (d < deps.length); (d++)) {
        upstream.add(deps[d]);
      }
    }
    if (deps.includes(cellId)) {
      downstream.add(nd.id);
    }
  }
  return {upstream, downstream};
}
function syncDagHighlightClasses() {
  const nbNeighbors = getDagNeighbors(selectedCellId);
  document.querySelectorAll(".cell[data-id]").forEach((el) => {
    const cid = el.getAttribute("data-id");
    el.classList.toggle("selected", (cid === selectedCellId));
    el.classList.toggle("dag-upstream", nbNeighbors.upstream.has(cid));
    el.classList.toggle("dag-downstream", nbNeighbors.downstream.has(cid));
  });
}
function renderVariableInspector() {
  const listEl = document.getElementById("varInspectorList");
  const countEl = document.getElementById("varCountPill");
  if ((!listEl)) {
    return;
  }
  clearNode(listEl);
  const vars = ((currentVariables && currentVariables.variables) || []);
  if (countEl) {
    countEl.textContent = String(vars.length);
  }
  const q = String((varFilterQuery || "")).trim().toLowerCase();
  const filtered = vars.filter((v) => ((((!q) || String((v.name || "")).toLowerCase().includes(q)) || String((v.type || "")).toLowerCase().includes(q)) || String((v.cellId || "")).toLowerCase().includes(q)));
  if ((filtered.length === 0)) {
    listEl.appendChild(domEl("div", {className: "tree-empty", textContent: ((vars.length === 0) ? "No symbols defined" : "No matching symbols")}));
    return;
  }
  for (let i = 0; (i < filtered.length); (i++)) {
    const v = filtered[i];
    const row = domEl("button", {type: "button", role: "listitem", className: `var-row${(v.isMultiDef ? " var-multi" : "")}`, title: `Jump to ${v.cellId} (${v.kind}: ${v.type})`, onClick: () => window.upnoteFocusCell(v.cellId)}, [domEl("div", {className: "var-row-top"}, [domEl("span", {className: "var-name", textContent: v.name}), domEl("span", {className: "var-type", textContent: (v.type || v.kind)}), domEl("span", {className: "var-cell-tag", textContent: v.cellId})]), domEl("div", {className: "var-row-sub"}, [domEl("span", {className: "var-preview", textContent: (v.preview || "")}), (v.isMultiDef ? domEl("span", {className: "var-warn", textContent: "multi-def"}) : domEl("span", {className: "var-size", textContent: `${(v.size || 0)}B`}))])]);
    listEl.appendChild(row);
  }
}
function renderProfilePanel() {
  const el = document.getElementById("profilePanel");
  if (((!el) || (!currentProfile))) {
    return;
  }
  clearNode(el);
  const p = currentProfile;
  el.appendChild(domEl("div", {className: "prof-cards"}, [domEl("div", {className: "prof-card"}, [domEl("span", {textContent: "Wall Time"}), domEl("strong", {textContent: fmtUs((p.totalWallUs || 0))})]), domEl("div", {className: "prof-card"}, [domEl("span", {textContent: "Compile / Exec"}), domEl("strong", {textContent: `${fmtUs((p.totalCompileUs || 0))} / ${fmtUs((p.totalExecUs || 0))}`})]), domEl("div", {className: "prof-card"}, [domEl("span", {textContent: "Parallel Speedup"}), domEl("strong", {textContent: `${Number((p.parallelSpeedup || 1)).toFixed(2)}x`})]), domEl("div", {className: "prof-card"}, [domEl("span", {textContent: "Peak RSS"}), domEl("strong", {textContent: fmtBytes((p.peakRssBytes || 0))})])]));
  const maxWall = Math.max(1, (p.hotspotWallUs || 1));
  const listCard = domEl("div", {className: "panel-card"}, [domEl("div", {className: "panel-title", textContent: "Per-Cell Execution Timeline"})]);
  const cells = (p.cells || []);
  for (let i = 0; (i < cells.length); (i++)) {
    const c = cells[i];
    if ((c.kind === "markdown")) {
      continue;
    }
    const wPct = Math.max(2, Math.min(100, Math.round(((c.wallUs / maxWall) * 100))));
    const cmpPct = ((c.wallUs > 0) ? Math.round(((c.compileUs / c.wallUs) * 100)) : 0);
    listCard.appendChild(domEl("div", {className: "tl-row"}, [domEl("div", {className: "tl-id", textContent: `${c.id} w${c.wave}`}), domEl("div", {className: "tl-bar-bg"}, [(c.cacheHit ? domEl("div", {className: "tl-bar-cache"}) : domEl("div", {className: "tl-bar", style: {width: `${wPct}%`}}, [domEl("span", {className: "tl-cmp", style: {width: `${cmpPct}%`}}), domEl("span", {className: "tl-exe", style: {width: `${(100 - cmpPct)}%`}})]))]), domEl("div", {className: "tl-val", textContent: (c.cacheHit ? "CACHED" : `${fmtUs(c.wallUs)} (${fmtBytes(c.peakRssBytes)})`)})]));
  }
  el.appendChild(listCard);
}
function renderDagPanel() {
  const el = document.getElementById("dagPanel");
  if (((!el) || (!currentDag))) {
    return;
  }
  clearNode(el);
  const d = currentDag;
  const statusTxt = (d.hasCycle ? `CIRCULAR DEPENDENCY (${(d.cycleNodes || []).join(" -> ")})` : (d.hasMultiDef ? `Acyclic with ${(d.multiDefs || []).length} multi-definition conflict(s)` : `Acyclic (${(d.waveCount || 0)} parallel waves)`));
  const wrap = domEl("div", {className: "panel-card"}, [domEl("div", {className: "panel-title", textContent: `Reactive Dependency Graph: ${statusTxt}`})]);
  if ((d.hasMultiDef && Array.isArray(d.multiDefs))) {
    const warn = domEl("div", {className: "dag-warn-banner"}, [domEl("strong", {textContent: "Multiple Global Definitions: "}), domEl("span", {textContent: d.multiDefs.map((m) => `${m.symbol} in [${(m.cells || []).join(", ")}]`).join("; ")})]);
    wrap.appendChild(warn);
  }
  const grid = domEl("div", {className: "dag-grid"});
  const waves = (d.waves || []);
  const nodeMap = {};
  for (let i = 0; (i < (d.nodes || []).length); (i++)) {
    nodeMap[d.nodes[i].id] = d.nodes[i];
  }
  const cycSet = new Set((d.cycleNodes || []));
  for (let wi = 0; (wi < waves.length); (wi++)) {
    const col = domEl("div", {className: "dag-wave"}, [domEl("div", {className: "dag-wave-hdr", textContent: `Wave ${wi}`})]);
    for (let ci = 0; (ci < waves[wi].length); (ci++)) {
      const cid = waves[wi][ci];
      const nd = (nodeMap[cid] || {id: cid, kind: "code", defs: [], deps: []});
      col.appendChild(domEl("button", {type: "button", className: `dag-node${(cycSet.has(cid) ? " dag-node-cycle" : "")}`, onClick: () => window.upnoteFocusCell(cid)}, [domEl("strong", {textContent: `${nd.id} (${nd.kind})`}), domEl("span", {textContent: `defs: ${((nd.defs || []).join(", ") || "none")}`}), domEl("span", {textContent: `deps: ${((nd.deps || []).join(", ") || "root")}`})]));
    }
    grid.appendChild(col);
  }
  wrap.appendChild(grid);
  el.appendChild(wrap);
}
function renderExtensionsPanel() {
  const el = document.getElementById("extensionsPanel");
  if ((!el)) {
    return;
  }
  clearNode(el);
  const grid = domEl("div", {className: "ext-grid"});
  for (let i = 0; (i < extRegistry.length); (i++)) {
    const ex = extRegistry[i];
    const caps = [];
    if ((ex.highlighters.length > 0)) {
      caps.push(`Syntax: ${ex.highlighters.map((h) => h.id).join(", ")}`);
    }
    if ((ex.mimeRenderers.length > 0)) {
      caps.push(`MIME: ${ex.mimeRenderers.map((r) => r.mime).join(", ")}`);
    }
    const uiCount = ((((ex.menuItems.length + ex.toolbarActions.length) + ex.cellActions.length) + ex.sidebarPanels.length) + ex.statusBarItems.length);
    if ((uiCount > 0)) {
      caps.push(`UI Slots: ${uiCount}`);
    }
    grid.appendChild(domEl("div", {className: `ext-card${(ex.enabled ? "" : " disabled")}`}, [domEl("div", {className: "ext-card-top"}, [domEl("div", {}, [domEl("strong", {textContent: ex.name}), domEl("span", {className: "ext-ver", textContent: `${ex.id} v${ex.version}${(ex.builtin ? " (built-in)" : "")}`})]), domEl("button", {type: "button", className: "btn btn-sm", textContent: (ex.enabled ? "Disable" : "Enable"), onClick: () => window.upnoteToggleExtension(ex.id)})]), domEl("p", {className: "ext-desc", textContent: ex.description}), domEl("div", {className: "ext-caps", textContent: (caps.join("  /  ") || "No active contributions")})]));
  }
  el.appendChild(domEl("div", {className: "panel-card"}, [domEl("div", {className: "ext-hdr-row"}, [domEl("div", {className: "panel-title", textContent: "Installed Studio Extensions"}), domEl("button", {type: "button", className: "btn btn-sm", onClick: () => window.upnoteReloadExtensions()}, [iconEl("ri-refresh-line"), " Reload"])]), grid]));
}
function closeAllMenus() {
  openMenuName = "";
  document.querySelectorAll(".menu-drop.open").forEach((m) => m.classList.remove("open"));
  document.querySelectorAll(".menu-trigger.open").forEach((b) => {
    b.classList.remove("open");
    b.setAttribute("aria-expanded", "false");
  });
}
function switchTab(tab) {
  activeTab = tab;
  const tabs = ["cells", "profile", "dag", "history", "extensions"];
  const panels = {cells: "cellList", profile: "profilePanel", dag: "dagPanel", history: "historyPanel", extensions: "extensionsPanel"};
  for (let i = 0; (i < tabs.length); (i++)) {
    const t = tabs[i];
    const btn = document.getElementById(`tab-${t}`);
    const pane = document.getElementById(panels[t]);
    if (btn) {
      btn.classList.toggle("active", (t === tab));
      btn.setAttribute("aria-selected", ((t === tab) ? "true" : "false"));
    }
    if (pane) {
      pane.style.display = ((t === tab) ? "block" : "none");
    }
  }
  if ((tab === "profile")) {
    renderProfilePanel();
  }
  if ((tab === "dag")) {
    renderDagPanel();
  }
  if ((tab === "history")) {
    renderHistoryPanel();
  }
  if ((tab === "extensions")) {
    renderExtensionsPanel();
  }
}
function isMobileViewport() {
  return (window.innerWidth <= 768);
}
function syncSidebarAria() {
  const sh = document.getElementById("studioShell");
  const btn = document.getElementById("sidebarToggleBtn");
  if (((!sh) || (!btn))) {
    return;
  }
  const expanded = (isMobileViewport() ? sh.matches(".sidebar-open") : (!sh.matches(".sidebar-collapsed")));
  btn.setAttribute("aria-expanded", (expanded ? "true" : "false"));
}
window.upnoteToggleMenu = (name, ev) => {
  if (ev) {
    ev.stopPropagation();
  }
  const wasOpen = (openMenuName === name);
  closeAllMenus();
  if ((!wasOpen)) {
    openMenuName = name;
    const menuEl = document.getElementById(`menu-${name}`);
    if (menuEl) {
      menuEl.style.left = "";
      menuEl.style.right = "";
      menuEl.classList.add("open");
      const rect = menuEl.getBoundingClientRect();
      if ((rect.right > (window.innerWidth - 12))) {
        menuEl.style.left = "auto";
        menuEl.style.right = "0";
      }
    }
    if ((ev && ev.currentTarget)) {
      ev.currentTarget.classList.add("open");
      ev.currentTarget.setAttribute("aria-expanded", "true");
    }
  }
};
window.upnoteCloseSidebar = () => {
  const sh = document.getElementById("studioShell");
  if (sh) {
    sh.classList.remove("sidebar-open");
  }
  syncSidebarAria();
};
window.upnoteToggleSidebar = () => {
  closeAllMenus();
  const sh = document.getElementById("studioShell");
  if ((!sh)) {
    return;
  }
  if (isMobileViewport()) {
    sh.classList.toggle("sidebar-open");
  } else {
    sh.classList.remove("sidebar-open");
    sh.classList.toggle("sidebar-collapsed");
  }
  syncSidebarAria();
};
window.upnoteToggleConsole = () => {
  closeAllMenus();
  const cp = document.getElementById("consolePane");
  if (cp) {
    cp.classList.toggle("hidden");
  }
};
window.upnoteToggleExecMode = async () => {
  closeAllMenus();
  const cur = ((currentNotebook && currentNotebook.executionMode) || "auto");
  const next = ((cur === "lazy") ? "auto" : "lazy");
  try {
    (await api("/api/notebook/mode", {method: "POST", body: JSON.stringify({mode: next})}));
    if (currentNotebook) {
      currentNotebook.executionMode = next;
    }
    syncModeBadge();
    showToast(`Execution mode: ${((next === "lazy") ? "Lazy (manual run)" : "Auto Reactive")}`, {kind: "info"});
  } catch (e) {
    showToast(`Mode switch failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteFilterVariables = (q) => {
  varFilterQuery = String((q || ""));
  renderVariableInspector();
};
window.upnoteCaptureSnapshot = async () => {
  closeAllMenus();
  try {
    const res = (await api("/api/snapshots", {method: "POST", body: JSON.stringify({label: `Snapshot ${new Date().toLocaleTimeString()}`})}));
    currentSnapshots = (await api("/api/snapshots"));
    if ((activeTab === "history")) {
      renderHistoryPanel();
    }
    showToast(`Captured ${(res.id || "snapshot")}`, {kind: "success"});
  } catch (e) {
    showToast(`Snapshot failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteDiffSnapshot = async (sid) => {
  try {
    currentSnapshotDiff = (await api(`/api/snapshots/diff?id=${encodeURIComponent(sid)}`));
    renderHistoryPanel();
  } catch (e) {
    showToast(`Diff failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteRestoreSnapshot = (sid) => {
  openConfirmModal({title: "Restore Snapshot", message: `Restore notebook state from ${sid}? Unsaved changes in current cells will be replaced.`, confirmLabel: "Restore", danger: false, onConfirm: async () => {
    try {
      (await api("/api/snapshots/restore", {method: "POST", body: JSON.stringify({id: sid})}));
      currentSnapshotDiff = null;
      (await refreshAll());
      switchTab("cells");
      showToast(`Restored ${sid}`, {kind: "success"});
    } catch (e) {
      showToast(`Restore failed: ${(e.message || e)}`, {kind: "error"});
    }
  }});
};
window.upnoteRenameTitle = async (newTitle) => {
  const t = String((newTitle || "")).trim();
  if ((!t)) {
    return;
  }
  try {
    (await api("/api/notebook/meta", {method: "POST", body: JSON.stringify({title: t})}));
    if (currentNotebook) {
      currentNotebook.title = t;
    }
    document.title = `${t} | upnote`;
    showToast(`Renamed notebook to "${t}"`, {kind: "success"});
  } catch (e) {
    showToast(`Rename failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteSaveNotebook = async () => {
  closeAllMenus();
  try {
    const res = (await api("/api/notebook/save", {method: "POST", body: JSON.stringify({path: activePath, pretty: true})}));
    if (res.path) {
      activePath = res.path;
    }
    setStatus(`Saved ${activePath}`, "ready");
    showToast(`Saved ${activePath}`, {kind: "success"});
    (await refreshAll());
  } catch (e) {
    setStatus("Save failed", "err");
    showToast(`Save failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteClearOutputs = async () => {
  closeAllMenus();
  try {
    (await api("/api/notebook/clear", {method: "POST", body: "{}"}));
    (await refreshAll());
    showToast("Cleared all cell outputs", {kind: "info"});
  } catch (e) {
    showToast(`Clear failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteNotifyExport = (fmt) => {
  closeAllMenus();
  showToast(`Exporting ${fmt}...`, {kind: "info", durationMs: 2400});
};
window.upnoteCloseConfirm = (accepted) => {
  const modal = document.getElementById("confirmModal");
  if (modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
  const cb = confirmCallback;
  confirmCallback = null;
  if ((lastFocusedBeforeModal && ((typeof lastFocusedBeforeModal.focus) === "function"))) {
    try {
      lastFocusedBeforeModal.focus();
    } catch (e) {
    }
  }
  lastFocusedBeforeModal = null;
  if ((accepted && ((typeof cb) === "function"))) {
    cb();
  }
};
window.upnoteToggleShortcuts = (open) => {
  closeAllMenus();
  const modal = document.getElementById("shortcutsModal");
  if ((!modal)) {
    return;
  }
  const next = ((open == null) ? (!modal.matches(".open")) : (!(!open)));
  if (next) {
    lastFocusedBeforeModal = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  } else {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
};
window.upnoteBeginCreate = (mode, targetDir) => {
  closeAllMenus();
  if (isMobileViewport()) {
    const sh = document.getElementById("studioShell");
    if (sh) {
      sh.classList.add("sidebar-open");
    }
    syncSidebarAria();
  }
  createMode = mode;
  if (((typeof targetDir) === "string")) {
    selectedDir = targetDir;
  }
  const bar = document.getElementById("explorerCreateBar");
  const lbl = document.getElementById("explorerCreateLabel");
  const inp = document.getElementById("explorerCreateInput");
  const scope = (selectedDir ? `${selectedDir}/` : "");
  if (lbl) {
    lbl.textContent = ((mode === "folder") ? `New Folder in /${scope}` : `New Notebook in /${scope}`);
  }
  if (inp) {
    inp.value = "";
    inp.placeholder = ((mode === "folder") ? "experiments" : "analysis.upnb");
  }
  if (bar) {
    bar.style.display = "block";
  }
  if (inp) {
    inp.focus();
  }
};
window.upnoteCancelCreate = () => {
  createMode = "";
  const bar = document.getElementById("explorerCreateBar");
  if (bar) {
    bar.style.display = "none";
  }
};
window.upnoteCreateKey = (ev) => {
  if ((ev.isComposing || (ev.keyCode === 229))) {
    return;
  }
  if ((ev.key === "Enter")) {
    ev.preventDefault();
    window.upnoteCommitCreate();
  } else if ((ev.key === "Escape")) {
    window.upnoteCancelCreate();
  }
};
window.upnoteCommitCreate = async () => {
  const inp = document.getElementById("explorerCreateInput");
  const raw = (inp ? inp.value.trim() : "");
  if ((!raw)) {
    window.upnoteCancelCreate();
    return;
  }
  const fullRel = (selectedDir ? `${selectedDir}/${raw}` : raw);
  try {
    if ((createMode === "folder")) {
      (await api("/api/dirs/create", {method: "POST", body: JSON.stringify({path: fullRel})}));
      expandedDirs[fullRel] = true;
      showToast(`Created folder ${fullRel}`, {kind: "success"});
    } else {
      const res = (await api("/api/files/create", {method: "POST", body: JSON.stringify({path: fullRel, kind: "notebook", open: true})}));
      if (res.path) {
        activePath = res.path;
      }
      showToast(`Created notebook ${activePath}`, {kind: "success"});
    }
    window.upnoteCancelCreate();
    (await refreshAll());
  } catch (e) {
    showToast(`Create failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteToggleDir = async (relPath) => {
  selectedDir = relPath;
  expandedDirs[relPath] = (!expandedDirs[relPath]);
  if (expandedDirs[relPath]) {
    try {
      (await loadDirEntries(relPath));
    } catch (e) {
    }
  }
  renderExplorerTree();
};
window.upnoteSelectRootDir = () => {
  selectedDir = "";
  renderExplorerTree();
};
window.upnoteClickFile = async (relPath) => {
  if ((relPath.endsWith(".upnb") || relPath.endsWith(".ipynb"))) {
    if (isMobileViewport()) {
      window.upnoteCloseSidebar();
    }
    try {
      const res = (await api("/api/notebook/open", {method: "POST", body: JSON.stringify({path: relPath})}));
      if (res.ok) {
        activePath = (res.path || relPath);
        selectedCellId = "";
        deletedCellStack = [];
        (await refreshAll());
        switchTab("cells");
        showToast(`Opened ${activePath}`, {kind: "info", durationMs: 2400});
      }
    } catch (e) {
      showToast(`Failed to open ${relPath}: ${(e.message || e)}`, {kind: "error"});
    }
    return;
  }
  try {
    const res = (await api("/api/files/read", {method: "POST", body: JSON.stringify({path: relPath})}));
    const out = document.getElementById("consoleOut");
    if (out) {
      out.textContent += `
--- ${relPath} ---
${String((res.content || "")).slice(0, 800)}`;
      out.scrollTop = out.scrollHeight;
    }
  } catch (e) {
    showToast(`Could not read ${relPath}`, {kind: "error"});
  }
};
window.upnoteDeleteFile = (relPath) => {
  openConfirmModal({title: "Delete Workspace File", message: `Are you sure you want to permanently delete "${relPath}" from the workspace?`, confirmLabel: "Delete", danger: true, onConfirm: async () => {
    try {
      (await api("/api/files/delete", {method: "POST", body: JSON.stringify({path: relPath})}));
      (await refreshExplorer());
      showToast(`Deleted ${relPath}`, {kind: "info"});
    } catch (e) {
      showToast(`Delete failed: ${(e.message || e)}`, {kind: "error"});
    }
  }});
};
window.upnoteRefreshExplorer = () => {
  refreshExplorer();
  showToast("Refreshed workspace explorer", {kind: "info", durationMs: 2000});
};
window.upnoteSwitchTab = (tab) => {
  closeAllMenus();
  switchTab(tab);
};
window.upnoteSelectCell = (id) => {
  selectedCellId = id;
  syncDagHighlightClasses();
};
window.upnoteFocusCell = (id) => {
  switchTab("cells");
  window.upnoteSelectCell(id);
  const card = document.querySelector(`.cell[data-id="${id}"]`);
  if (card) {
    card.scrollIntoView({behavior: (prefersReducedMotion() ? "auto" : "smooth"), block: "center"});
  }
};
window.upnoteStartEdit = (id) => {
  selectedCellId = id;
  editingCells[id] = true;
  setMode("edit");
  renderCells();
  const ta = document.querySelector(`textarea[data-cell="${id}"]`);
  if (ta) {
    ta.focus();
  }
};
window.upnoteFinishEdit = async (id, source) => {
  (delete editingCells[id]);
  setMode("command");
  try {
    (await api("/api/cell/update", {method: "POST", body: JSON.stringify({id, source})}));
    scheduleAutosave();
    (await refreshAll());
  } catch (e) {
    showToast(`Failed to update cell ${id}: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteChangeCellLang = async (id, lang) => {
  const cell = (currentNotebook && (currentNotebook.cells || []).find((c) => (c.id === id)));
  if ((!cell)) {
    return;
  }
  const nextKind = ((lang === "sql") ? "sql" : ((cell.kind === "sql") ? "code" : cell.kind));
  try {
    (await api("/api/cell/update", {method: "POST", body: JSON.stringify({id, source: cell.source, language: lang, kind: nextKind})}));
    (await refreshAll());
  } catch (e) {
    showToast(`Language change failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteDownloadCsv = (cellId) => {
  const cell = (currentNotebook && (currentNotebook.cells || []).find((c) => (c.id === cellId)));
  const out = (cell && (cell.outputs || []).find((o) => ((o.mime === "application/vnd.up.table+json") || (o.mime === "application/vnd.up.data+json"))));
  if ((!out)) {
    return;
  }
  try {
    const obj = JSON.parse(out.data);
    const cols = (obj.columns || []);
    const lines = [cols.map((c) => c.name).join(",")].concat((obj.rows || []).map((r) => cols.map((c) => JSON.stringify(((r[c.name] == null) ? "" : r[c.name]))).join(",")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], {type: "text/csv;charset=utf-8"}));
    a.download = `${cellId}_data.csv`;
    a.click();
    showToast(`Downloaded ${cellId}_data.csv`, {kind: "success", durationMs: 2500});
  } catch (e) {
    showToast("CSV export failed", {kind: "error"});
  }
};
window.upnoteDownloadSvg = (cellId) => {
  const cell = (currentNotebook && (currentNotebook.cells || []).find((c) => (c.id === cellId)));
  const out = (cell && (cell.outputs || []).find((o) => ((o.mime === "application/vnd.up.plot+json") || (o.mime === "image/svg+xml"))));
  if ((!out)) {
    return;
  }
  try {
    const svg = ((out.mime === "image/svg+xml") ? out.data : (JSON.parse(out.data).svg || ""));
    if ((!svg)) {
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml;charset=utf-8"}));
    a.download = `${cellId}_plot.svg`;
    a.click();
    showToast(`Downloaded ${cellId}_plot.svg`, {kind: "success", durationMs: 2500});
  } catch (e) {
    showToast("SVG export failed", {kind: "error"});
  }
};
window.upnoteDoLogin = async () => {
  const pwEl = document.getElementById("pwInput");
  const r = (await fetch("/api/login", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({password: (pwEl ? pwEl.value : "")})}));
  if (r.ok) {
    try {
      const d = (await r.json());
      if ((d && d.csrfToken)) {
        csrfToken = d.csrfToken;
      }
    } catch (e) {
    }
    const gate = document.getElementById("authGate");
    if (gate) {
      gate.style.display = "none";
      gate.setAttribute("aria-hidden", "true");
    }
    (await loadWorkspaceExtensions());
    (await refreshAll());
    connectEventStream();
    showToast("Workspace unlocked", {kind: "success"});
  } else {
    const err = document.getElementById("authErr");
    if (err) {
      err.textContent = "Invalid password";
    }
  }
};
window.upnoteAddCell = async (kind, customSource, language, insertIdx) => {
  closeAllMenus();
  const defaultSrc = ((kind === "sql") ? "-- @into query_res\nCREATE TABLE items (name TEXT, score REAL);\nINSERT INTO items VALUES ('alpha', 92.5);\nSELECT * FROM items ORDER BY score DESC;" : ((kind === "code") ? "print(\"hello from upnote\")" : "## Section"));
  const payload = ((kind === "control") ? {kind: "control", source: "param = 5.0", widget: {varName: "param", kind: "slider", label: "Parameter", value: "5.0", min: 0.0, max: 10.0, step: 0.5, options: []}} : {kind, source: ((customSource != null) ? customSource : defaultSrc), language: (language || ((kind === "sql") ? "sql" : "up"))});
  if ((((typeof insertIdx) === "number") && (insertIdx >= 0))) {
    payload.index = insertIdx;
  }
  try {
    const res = (await api("/api/cell/add", {method: "POST", body: JSON.stringify(payload)}));
    if (res.id) {
      selectedCellId = res.id;
    }
    (await refreshAll());
    if (res.id) {
      window.upnoteFocusCell(res.id);
    }
    return (res.id || "");
  } catch (e) {
    showToast(`Add cell failed: ${(e.message || e)}`, {kind: "error"});
    return "";
  }
};
window.upnoteLoadStarter = async () => {
  try {
    (await api("/api/cell/add", {method: "POST", body: JSON.stringify({kind: "markdown", source: "# Reactive Signal Explorer\nAdjust the slider or run SQL queries. Inline math: $E = mc^2$."})}));
    (await api("/api/cell/add", {method: "POST", body: JSON.stringify({kind: "control", source: "gain = 2.5", widget: {varName: "gain", kind: "slider", label: "Signal Gain", value: "2.5", min: 0.5, max: 10.0, step: 0.5, options: []}})}));
    (await api("/api/cell/add", {method: "POST", body: JSON.stringify({kind: "code", source: "peak = gain * 12.0\nprint(\"Peak amplitude = \" + str(peak))"})}));
    (await refreshAll());
    showToast("Loaded reactive starter notebook", {kind: "success"});
  } catch (e) {
    showToast(`Failed to load starter: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteInsertAbove = async (idx) => {
  const id = (await window.upnoteAddCell("code", "", "up", Math.max(0, Number((idx || 0)))));
  if (id) {
    window.upnoteStartEdit(id);
  }
};
window.upnoteInsertBelow = async (idx) => {
  const id = (await window.upnoteAddCell("code", "", "up", Math.max(0, (Number((idx || 0)) + 1))));
  if (id) {
    window.upnoteStartEdit(id);
  }
};
window.upnoteInterruptKernel = async () => {
  closeAllMenus();
  try {
    (await api("/api/kernel/interrupt", {method: "POST", body: "{}"}));
  } catch (e) {
  }
  if (activeRunController) {
    try {
      activeRunController.abort();
    } catch (e) {
    }
    activeRunController = null;
  }
  clearCellsRunning(null);
  setStatus("Execution interrupted", "err");
  showToast("Kernel execution interrupted", {kind: "info"});
  (await refreshAll());
};
window.upnoteEditorKey = (ev, id, el) => {
  if ((ev.isComposing || (ev.keyCode === 229))) {
    return;
  }
  if (((ev.key === "Enter") && ((ev.shiftKey || ev.ctrlKey) || ev.metaKey))) {
    ev.preventDefault();
    (delete editingCells[id]);
    setMode("command");
    window.upnoteSaveAndRun(id, el.value, ev.shiftKey);
  } else if ((ev.key === "Escape")) {
    ev.preventDefault();
    (delete editingCells[id]);
    setMode("command");
    renderCells();
  }
};
async function runCellFlow(id, sourceOpt, advance) {
  selectedCellId = id;
  markCellsRunning([id]);
  renderCells();
  setStatus(`Running ${id}...`, "busy");
  const ctrl = new AbortController();
  activeRunController = ctrl;
  syncInterruptButton();
  try {
    if ((sourceOpt != null)) {
      (await api("/api/cell/update", {method: "POST", body: JSON.stringify({id, source: sourceOpt}), signal: ctrl.signal}));
    }
    const reactive = ((!currentNotebook) || (currentNotebook.executionMode !== "lazy"));
    const res = (await api("/api/cell/run", {method: "POST", body: JSON.stringify({id, reactive}), signal: ctrl.signal}));
    clearCellsRunning([id]);
    if ((activeRunController === ctrl)) {
      activeRunController = null;
      syncInterruptButton();
    }
    if (res.events) {
      res.events.forEach(appendEventLog);
    }
    (await refreshAll());
    if (((advance && currentNotebook) && currentNotebook.cells)) {
      const idx = currentNotebook.cells.findIndex((c) => (c.id === id));
      if (((idx >= 0) && ((idx + 1) < currentNotebook.cells.length))) {
        window.upnoteFocusCell(currentNotebook.cells[(idx + 1)].id);
      }
    }
    const msg = `Ran ${res.executed} cell(s) in ${fmtDuration((res.wallUs || (res.durationMs * 1000)))}`;
    setStatus(msg, ((res.failed > 0) ? "err" : "ready"));
    showToast(((res.failed > 0) ? `${msg} (${res.failed} failed)` : msg), {kind: ((res.failed > 0) ? "error" : "success"), durationMs: 3000});
  } catch (e) {
    clearCellsRunning([id]);
    if ((activeRunController === ctrl)) {
      activeRunController = null;
      syncInterruptButton();
    }
    if ((e && (e.name === "AbortError"))) {
      return;
    }
    setStatus("Run failed", "err");
    showToast(`Run failed: ${(e.message || e)}`, {kind: "error"});
    renderCells();
  }
}
window.upnoteSaveAndRun = (id, source, advance) => runCellFlow(id, source, advance);
window.upnoteRunCell = (id, advance) => runCellFlow(id, null, advance);
window.upnoteRunSelected = async () => {
  closeAllMenus();
  if (selectedCellId) {
    (await window.upnoteRunCell(selectedCellId, false));
  } else {
    (await window.upnoteRunAll(false));
  }
};
window.upnoteDeleteCell = async (id) => {
  const cells = ((currentNotebook && currentNotebook.cells) || []);
  const idx = cells.findIndex((c) => (c.id === id));
  if ((idx < 0)) {
    return;
  }
  const snapshot = JSON.parse(JSON.stringify(cells[idx]));
  try {
    (await api("/api/cell/delete", {method: "POST", body: JSON.stringify({id})}));
    deletedCellStack.push({index: idx, cell: snapshot});
    if ((deletedCellStack.length > 20)) {
      deletedCellStack.shift();
    }
    if ((selectedCellId === id)) {
      selectedCellId = (((cells[(idx + 1)] || cells[(idx - 1)]) || {}).id || "");
    }
    (await refreshAll());
    showToast(`Deleted cell ${id}`, {kind: "info", actionLabel: "Undo", durationMs: 7000, onAction: () => window.upnoteUndoDeleteCell()});
  } catch (e) {
    showToast(`Delete cell failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteUndoDeleteCell = async () => {
  closeAllMenus();
  if ((deletedCellStack.length === 0)) {
    showToast("Nothing to undo", {kind: "info", durationMs: 2000});
    return;
  }
  const item = deletedCellStack.pop();
  const c = item.cell;
  const payload = {id: c.id, kind: (c.kind || "code"), source: (c.source || ""), language: (c.language || "up"), index: item.index};
  if (((c.kind === "control") && c.widget)) {
    payload.widget = c.widget;
  }
  try {
    const res = (await api("/api/cell/add", {method: "POST", body: JSON.stringify(payload)}));
    if (res.id) {
      selectedCellId = res.id;
    }
    (await refreshAll());
    showToast(`Restored cell ${(res.id || c.id)}`, {kind: "success", durationMs: 2600});
  } catch (e) {
    showToast(`Undo failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteMoveCell = async (id, targetIdx) => {
  try {
    (await api("/api/cell/move", {method: "POST", body: JSON.stringify({id, targetIdx})}));
    (await refreshAll());
  } catch (e) {
    showToast(`Move failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteRunAll = async (force) => {
  closeAllMenus();
  const ids = ((currentNotebook && currentNotebook.cells) || []).filter((c) => ((c.kind === "code") || (c.kind === "sql"))).map((c) => c.id);
  markCellsRunning(ids);
  renderCells();
  setStatus((force ? "Re-running all waves..." : "Running DAG waves..."), "busy");
  const ctrl = new AbortController();
  activeRunController = ctrl;
  syncInterruptButton();
  try {
    const res = (await api("/api/run", {method: "POST", body: JSON.stringify({force: (!(!force))}), signal: ctrl.signal}));
    clearCellsRunning(null);
    if ((activeRunController === ctrl)) {
      activeRunController = null;
      syncInterruptButton();
    }
    if (res.events) {
      res.events.forEach(appendEventLog);
    }
    (await refreshAll());
    const msg = `Ran ${res.executed} (${(res.cached || 0)} cached) in ${fmtDuration((res.wallUs || (res.durationMs * 1000)))}`;
    setStatus(msg, ((res.failed > 0) ? "err" : "ready"));
    showToast(((res.failed > 0) ? `${msg} — ${res.failed} failed` : msg), {kind: ((res.failed > 0) ? "error" : "success"), durationMs: 3400});
  } catch (e) {
    clearCellsRunning(null);
    if ((activeRunController === ctrl)) {
      activeRunController = null;
      syncInterruptButton();
    }
    if ((e && (e.name === "AbortError"))) {
      return;
    }
    setStatus("Run failed", "err");
    showToast(`Run failed: ${(e.message || e)}`, {kind: "error"});
    renderCells();
  }
};
window.upnoteSetWidget = async (varName, value) => {
  setStatus(`Updating ${varName} = ${value}...`, "busy");
  try {
    const res = (await api("/api/widget", {method: "POST", body: JSON.stringify({varName, value: String(value)})}));
    if (res.events) {
      res.events.forEach(appendEventLog);
    }
    (await refreshAll());
    setStatus(`Updated ${varName} in ${fmtDuration((res.wallUs || (res.durationMs * 1000)))}`, "ready");
  } catch (e) {
    setStatus("Widget error", "err");
    showToast(`Widget update failed: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteWidgetInput = (varName, value, labelEl) => {
  if (labelEl) {
    labelEl.textContent = value;
  }
  if (widgetTimer) {
    clearTimeout(widgetTimer);
  }
  widgetTimer = setTimeout(() => {
    window.upnoteSetWidget(varName, value);
  }, 120);
};
window.upnoteRangeUpdate = (varName, lo, hi) => window.upnoteSetWidget(varName, `${lo}..${hi}`);
window.upnoteRunConsole = async () => {
  const inp = document.getElementById("consoleIn");
  if (((!inp) || (!inp.value.trim()))) {
    return;
  }
  const cmd = inp.value.trim();
  inp.value = "";
  try {
    const res = (await api("/api/console", {method: "POST", body: JSON.stringify({command: cmd})}));
    const out = document.getElementById("consoleOut");
    if (out) {
      out.textContent += `
upnote> ${cmd}
${(res.output || "")}`;
      out.scrollTop = out.scrollHeight;
    }
    (await refreshAll());
  } catch (e) {
    showToast(`Console error: ${(e.message || e)}`, {kind: "error"});
  }
};
window.upnoteToggleExtension = (extId) => {
  const ex = extMap[extId];
  if ((!ex)) {
    return;
  }
  window.UpNote.extensions.setEnabled(extId, (!ex.enabled));
  showToast(`${ex.name} ${(ex.enabled ? "enabled" : "disabled")}`, {kind: "info", durationMs: 2400});
};
window.upnoteReloadExtensions = async () => {
  closeAllMenus();
  loadedExtAssets = {};
  (await loadWorkspaceExtensions());
  renderExtensionChrome();
  renderExtensionsPanel();
  showToast("Reloaded workspace extensions", {kind: "success", durationMs: 2400});
};
window.upnoteRunExtMenu = (extId, idx) => {
  closeAllMenus();
  const ex = extMap[extId];
  if ((ex && ex.menuItems[idx])) {
    ex.menuItems[idx].run();
  }
};
window.upnoteRunExtToolbar = (extId, idx) => {
  const ex = extMap[extId];
  if ((ex && ex.toolbarActions[idx])) {
    ex.toolbarActions[idx].run();
  }
};
window.upnoteRunExtCellAction = (extId, idx, cellId) => {
  const ex = extMap[extId];
  const cell = (currentNotebook && (currentNotebook.cells || []).find((c) => (c.id === cellId)));
  if (((ex && ex.cellActions[idx]) && cell)) {
    ex.cellActions[idx].run(cell);
  }
};
window.upnoteToggleTheme = () => {
  closeAllMenus();
  const next = ((document.documentElement.dataset.theme === "dark") ? "light" : "dark");
  document.documentElement.dataset.theme = next;
  const ic = document.getElementById("themeIcon");
  if (ic) {
    ic.className = ((next === "dark") ? "ri-sun-line" : "ri-moon-line");
  }
  try {
    localStorage.setItem("upnote-live-theme", next);
  } catch (e) {
  }
  renderCells();
};
function isTypingElement(target) {
  if (((!target) || (!target.tagName))) {
    return false;
  }
  const tag = target.tagName.toLowerCase();
  return ((((tag === "input") || (tag === "textarea")) || (tag === "select")) || target.isContentEditable);
}
function handleGlobalKeydown(ev) {
  if ((ev.isComposing || (ev.keyCode === 229))) {
    return;
  }
  const confirmModal = document.getElementById("confirmModal");
  if ((confirmModal && confirmModal.matches(".open"))) {
    if ((ev.key === "Escape")) {
      ev.preventDefault();
      window.upnoteCloseConfirm(false);
    }
    return;
  }
  const scModal = document.getElementById("shortcutsModal");
  if ((scModal && scModal.matches(".open"))) {
    if ((ev.key === "Escape")) {
      ev.preventDefault();
      window.upnoteToggleShortcuts(false);
    }
    return;
  }
  if ((ev.key === "Escape")) {
    pendingDeleteKeyTime = 0;
    closeAllMenus();
    if (isMobileViewport()) {
      window.upnoteCloseSidebar();
    }
    if ((Object.keys(editingCells).length > 0)) {
      editingCells = {};
      setMode("command");
      renderCells();
    } else {
      setMode("command");
    }
    return;
  }
  if (((ev.ctrlKey || ev.metaKey) && (ev.key.toLowerCase() === "s"))) {
    ev.preventDefault();
    window.upnoteSaveNotebook();
    return;
  }
  if ((((ev.ctrlKey || ev.metaKey) && ev.altKey) && (ev.key.toLowerCase() === "n"))) {
    ev.preventDefault();
    window.upnoteBeginCreate("notebook");
    return;
  }
  if ((isTypingElement(ev.target) || (activeTab !== "cells"))) {
    return;
  }
  const cells = ((currentNotebook && currentNotebook.cells) || []);
  const curIdx = cells.findIndex((c) => (c.id === selectedCellId));
  if (((ev.key === "Enter") && ((ev.shiftKey || ev.ctrlKey) || ev.metaKey))) {
    if (selectedCellId) {
      ev.preventDefault();
      window.upnoteRunCell(selectedCellId, ev.shiftKey);
    }
    return;
  }
  if ((((((ev.key === "Enter") && (!ev.shiftKey)) && (!ev.ctrlKey)) && (!ev.metaKey)) && (!ev.altKey))) {
    if (((selectedCellId && cells[curIdx]) && (cells[curIdx].kind !== "control"))) {
      ev.preventDefault();
      window.upnoteStartEdit(selectedCellId);
    }
    return;
  }
  if (((ev.ctrlKey || ev.metaKey) || ev.altKey)) {
    return;
  }
  const low = ev.key.toLowerCase();
  if ((ev.key === "?")) {
    ev.preventDefault();
    window.upnoteToggleShortcuts(true);
    return;
  }
  if (((low === "j") || (ev.key === "ArrowDown"))) {
    if ((cells.length > 0)) {
      ev.preventDefault();
      window.upnoteFocusCell(cells[Math.min((cells.length - 1), ((curIdx < 0) ? 0 : (curIdx + 1)))].id);
    }
    return;
  }
  if (((low === "k") || (ev.key === "ArrowUp"))) {
    if ((cells.length > 0)) {
      ev.preventDefault();
      window.upnoteFocusCell(cells[Math.max(0, ((curIdx <= 0) ? 0 : (curIdx - 1)))].id);
    }
    return;
  }
  if ((low === "a")) {
    ev.preventDefault();
    window.upnoteInsertAbove(((curIdx < 0) ? 0 : curIdx));
    return;
  }
  if ((low === "b")) {
    ev.preventDefault();
    window.upnoteInsertBelow(((curIdx < 0) ? (cells.length - 1) : curIdx));
    return;
  }
  if ((low === "z")) {
    ev.preventDefault();
    window.upnoteUndoDeleteCell();
    return;
  }
  if ((low === "d")) {
    ev.preventDefault();
    const now = Date.now();
    if ((((pendingDeleteKeyTime > 0) && ((now - pendingDeleteKeyTime) < 700)) && selectedCellId)) {
      pendingDeleteKeyTime = 0;
      window.upnoteDeleteCell(selectedCellId);
    } else if (selectedCellId) {
      pendingDeleteKeyTime = now;
      setStatus("Press D again to delete selected cell", "ready");
    }
    return;
  }
  pendingDeleteKeyTime = 0;
}
document.addEventListener("click", (ev) => {
  closeAllMenus();
  const focusBtn = ((ev.target && ev.target.closest) ? ev.target.closest("[data-focus-cell]") : null);
  if ((focusBtn && focusBtn.getAttribute("data-focus-cell"))) {
    window.upnoteFocusCell(focusBtn.getAttribute("data-focus-cell"));
  }
  const confirmModal = document.getElementById("confirmModal");
  if ((confirmModal && (ev.target === confirmModal))) {
    window.upnoteCloseConfirm(false);
  }
  const scModal = document.getElementById("shortcutsModal");
  if ((scModal && (ev.target === scModal))) {
    window.upnoteToggleShortcuts(false);
  }
});
document.addEventListener("keydown", handleGlobalKeydown);
window.addEventListener("resize", () => {
  if ((!isMobileViewport())) {
    const sh = document.getElementById("studioShell");
    if (sh) {
      sh.classList.remove("sidebar-open");
    }
  }
  syncSidebarAria();
});
document.addEventListener("DOMContentLoaded", async () => {
  registerBuiltinExtensions();
  syncSidebarAria();
  setMode("command");
  syncInterruptButton();
  try {
    const params = new URLSearchParams(window.location.search);
    const qTheme = params.get("theme");
    const qTab = params.get("tab");
    const saved = localStorage.getItem("upnote-live-theme");
    const resolved = (((qTheme === "light") || (qTheme === "dark")) ? qTheme : (((saved === "light") || (saved === "dark")) ? saved : "light"));
    document.documentElement.dataset.theme = resolved;
    const ic = document.getElementById("themeIcon");
    if (ic) {
      ic.className = ((resolved === "dark") ? "ri-sun-line" : "ri-moon-line");
    }
    if (((((qTab === "profile") || (qTab === "dag")) || (qTab === "history")) || (qTab === "extensions"))) {
      activeTab = qTab;
    }
  } catch (e) {
  }
  switchTab(activeTab);
  (await loadWorkspaceExtensions());
  (await refreshAll());
  connectEventStream();
});
