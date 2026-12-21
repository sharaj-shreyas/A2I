/**
 * Independent re-solve of every generated level (run with ?verify).
 * Uses the same simulations the boards use, so a level passes only if what
 * the player sees has exactly one answer and it is the stored one.
 */
import { GEN, LET, X, Y, C, applyT, countShapes, innerAt, isSym, shiftFor, simulateAnt, simulateSwitches, slideApply, tiltMove, traceBeam, traceRail, twistApply, TWIST_KEYS, mirrorCell, rotCell } from './sim';
import type { AntD, BalanceD, CardsD, CipherD, CodeD, MemoryD, MirrorsD, NumPathD, RailwayD, RouteD, SeesawD, SlidingD, SquaresD, SumsD, SwitchesD, SymmetryD, TiltD, TwistD } from './sim';

const L = (cells: number[]) => cells.map((c) => LET[c]).join('');

function permsOf(vals: number[], k: number): number[][] {
  const out: number[][] = [];
  const rec = (cur: number[], used: number) => {
    if (cur.length === k) return void out.push(cur.slice());
    vals.forEach((v, i) => {
      if (!(used & (1 << i))) rec([...cur, v], used | (1 << i));
    });
  };
  rec([], 0);
  return out;
}

const check: Record<string, (d: never) => string | null> = {
  seesaw: (d: SeesawD) => {
    const names = [...d.letters];
    const orders = new Set<string>();
    for (const w of permsOf([1, 2, 3, 4, 5, 6, 7, 8, 9], names.length)) {
      const wt = (ch: string) => w[names.indexOf(ch)];
      if (!d.cons.every((c) => Math.sign(c.l.reduce((s, x) => s + wt(x), 0) - c.r.reduce((s, x) => s + wt(x), 0)) === c.rel)) continue;
      orders.add([...names].sort((a, b) => wt(b) - wt(a)).join(''));
      if (orders.size > 1) return null;
    }
    return orders.size === 1 ? [...orders][0] : null;
  },
  cipher: (d: CipherD) => {
    const r = d.examples.map((e) => shiftFor(d.rev, e.outer, e.inner));
    return d.msg
      .map((m) => {
        const p = LET.indexOf(m.c);
        if (d.mode === 'dec') return LET[innerAt(d.rev, p, r[m.k])];
        return LET[[...Array(9).keys()].find((q) => innerAt(d.rev, q, r[m.k]) === p)!];
      })
      .join('');
  },
  symmetry: (d: SymmetryD) =>
    d.grids
      .map((g) => {
        const fix = [...Array(9).keys()].filter((c) => !g.cells.includes(c) && isSym(new Set([...g.cells, c]), g.types));
        return fix.length === 1 ? LET[fix[0]] : '?';
      })
      .join(''),
  memory: (d: MemoryD) => {
    let s = d.flashes.filter((f) => f.s).map((f) => f.c);
    if (d.twists.includes('mir')) s = s.map(mirrorCell);
    if (d.twists.includes('rot')) s = s.map(rotCell);
    if (d.twists.includes('rev')) s = s.reverse();
    return L(s);
  },
  ant: (d: AntD) => {
    const p = simulateAnt(d.tiles, d.start, d.dir, d.langton);
    return p ? L(p) : null;
  },
  sliding: (d: SlidingD) => {
    const end = slideApply(d.start, [...d.answer].map((ch) => LET.indexOf(ch)));
    return end.every((t, c) => (c === d.gap ? t === -1 : t === c)) ? d.answer : null;
  },
  cards: (d: CardsD) => {
    const ov = (a: CardsD['cards'][0], b: CardsD['cards'][0]) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    return d.cards.every((c, i) => i === 0 || ov(d.cards[i - 1], c)) ? d.cards.map((c) => c.ch).join('') : null;
  },
  route: (d: RouteD) => {
    const nbr: { to: number; w: number }[][] = Array.from({ length: 9 }, () => []);
    for (const e of d.edges) {
      nbr[e.a].push({ to: e.b, w: e.w });
      if (!e.dir) nbr[e.b].push({ to: e.a, w: e.w });
    }
    const paths: { cost: number; p: number[] }[] = [];
    const dfs = (c: number, seen: Set<number>, cost: number, p: number[]) => {
      if (c === d.goal) return void paths.push({ cost, p: [...p] });
      for (const { to, w } of nbr[c]) {
        if (seen.has(to)) continue;
        seen.add(to);
        dfs(to, seen, cost + w + (d.tolls && to !== d.goal ? d.tolls[to] : 0), [...p, to]);
        seen.delete(to);
      }
    };
    dfs(d.start, new Set([d.start]), 0, [d.start]);
    const min = Math.min(...paths.map((p) => p.cost));
    const best = paths.filter((p) => p.cost === min);
    return best.length === 1 ? L(best[0].p) : null;
  },
  squares: (d: SquaresD) =>
    [1, 2, 3]
      .map((o) => {
        const f = d.figs.find((g) => g.ord === o)!;
        return countShapes(f) === f.n ? LET[f.n - 1] : '?';
      })
      .join(''),
  balance: (d: BalanceD) => {
    const sols: number[][] = [];
    const rec = (w: number[]) => {
      if (w.length === d.k) {
        if (d.eqs.every((e) => e.l.reduce((s, n, i) => s + n * w[i], 0) === e.r.reduce((s, n, i) => s + n * w[i], 0) + e.c)) sols.push(w);
        return;
      }
      for (let v = 1; v <= 9; v++) rec([...w, v]);
    };
    rec([]);
    return sols.length === 1 ? sols[0].map((v) => LET[v - 1]).join('') : null;
  },
  tilt: (d: TiltD) => {
    // shortest number of tilts by BFS; the stored stops must replay to a sink in that many tilts
    const key = (s: { b: number; g: number | null }) => `${s.b},${s.g}`;
    const q = [{ s: { b: d.start, g: d.gray }, n: 0 }];
    const seen = new Set([key(q[0].s)]);
    let best = -1;
    for (let i = 0; i < q.length && best < 0; i++)
      for (const dir of ['L', 'R', 'U', 'D'] as const) {
        const t = tiltMove(q[i].s, dir, d.h, d.v, d.hole);
        if (t.sunk) {
          best = q[i].n + 1;
          break;
        }
        if (!seen.has(key(t))) {
          seen.add(key(t));
          q.push({ s: { b: t.b, g: t.g }, n: q[i].n + 1 });
        }
      }
    let st = { b: d.start, g: d.gray };
    for (const ch of d.answer) {
      const want = LET.indexOf(ch);
      const nxt = (['L', 'R', 'U', 'D'] as const).map((dir) => tiltMove(st, dir, d.h, d.v, d.hole)).find((t) => t.b === want);
      if (!nxt) return null;
      st = { b: nxt.b, g: nxt.g };
    }
    return st.b === d.hole && d.answer.length === best ? d.answer : null;
  },
  code: (d: CodeD) => {
    const ok = permsOf([0, 1, 2, 3, 4, 5, 6, 7, 8], d.L)
      .map((p) => L(p))
      .filter((c) =>
        d.guesses.every((g) => {
          let b = 0;
          let w = 0;
          [...g.g].forEach((ch, i) => (ch === c[i] ? b++ : c.includes(ch) && w++));
          return b === g.b && w === g.w;
        }),
      );
    return ok.length === 1 ? ok[0] : null;
  },
  mirrors: (d: MirrorsD) => {
    const cells = Object.keys(d.init);
    const sols: string[] = [];
    for (let mask = 0; mask < 1 << cells.length; mask++) {
      const m: Record<string, '/' | '\\'> = {};
      cells.forEach((c, j) => (m[c] = (mask >> j) & 1 ? '/' : '\\'));
      const t = traceBeam(m, d.blocks, d.entry);
      if (t.exit && t.exit.side === d.exit.side && t.exit.i === d.exit.i) sols.push(L(t.hits));
    }
    return sols.length === 1 ? sols[0] : null;
  },
  twist: (d: TwistD) => {
    let s = [...d.start];
    for (const k of d.answer) s = twistApply(s, TWIST_KEYS[k]);
    return s.every((t, c) => t === c) ? d.answer : null;
  },
  railway: (d: RailwayD) => {
    const live = d.tiles.map((t, c) => (t ? c : -1)).filter((c) => c >= 0);
    const routes = new Set<string>();
    const rots = Array(9).fill(0);
    const rec = (i: number) => {
      if (i === live.length) {
        const r = traceRail(d.tiles, rots, d.entry, d.exit);
        if (r) routes.add(L(r));
        return;
      }
      for (let r = 0; r < (d.tiles[live[i]]!.type === 'straight' ? 2 : 4); r++) {
        rots[live[i]] = r;
        rec(i + 1);
      }
    };
    rec(0);
    if (routes.size !== 1) return null;
    return [...[...routes][0]].filter((ch) => d.stations.includes(LET.indexOf(ch))).join('');
  },
  switches: (d: SwitchesD) => simulateSwitches(d.depth, d.states, d.fixed, d.balls).map((c) => d.cups[c]).join(''),
  numpath: (d: NumPathD) => {
    const ok = (a: number, b: number) => {
      const dx = Math.abs(X(a) - X(b));
      const dy = Math.abs(Y(a) - Y(b));
      return d.mode === 'king' ? dx <= 1 && dy <= 1 && dx + dy > 0 : dx + dy === 1;
    };
    const given = new Map(Object.entries(d.givens).map(([c, n]) => [n, Number(c)]));
    const sols: number[][] = [];
    const rec = (p: number[]) => {
      if (p.length === 9) return void sols.push(p);
      const n = p.length + 1;
      for (let c = 0; c < 9; c++) {
        if (p.includes(c) || (p.length && !ok(p[p.length - 1], c))) continue;
        if (given.has(n) && given.get(n) !== c) continue;
        if (!given.has(n) && [...given.values()].includes(c)) continue;
        rec([...p, c]);
      }
    };
    rec([]);
    if (sols.length !== 1) return null;
    return L([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !given.has(n)).map((n) => sols[0][n - 1]));
  },
  sums: (d: SumsD) => {
    const sols = permsOf([1, 2, 3, 4, 5, 6, 7, 8, 9], 9).filter(
      (p) =>
        [0, 1, 2].every((r) => p[r * 3] + p[r * 3 + 1] + p[r * 3 + 2] === d.rows[r] && p[r] + p[r + 3] + p[r + 6] === d.cols[r]) &&
        (!d.diag || (p[0] + p[4] + p[8] === d.diag[0] && p[2] + p[4] + p[6] === d.diag[1])) &&
        Object.entries(d.givens).every(([c, v]) => p[Number(c)] === v),
    );
    return sols.length === 1 ? d.marks.map((c) => LET[sols[0][c] - 1]).join('') : null;
  },
};

/** Returns a list of problems (empty when every level checks out). */
export function verifyGenerated(): string[] {
  const problems: string[] = [];
  const families = Object.keys(GEN) as (keyof typeof GEN)[];
  families.forEach((fam) => {
    GEN[fam].forEach((d, lv) => {
      if (fam === 'nextFrame') return; // answer is defined by the rule itself
      if (fam === 'master') {
        const m = GEN.master[lv];
        const stageOk = check[m.fam](m.data as never);
        let s = m.data.answer;
        for (const t of m.ts) {
          if (t.kind === 'wheel') {
            const r = shiftFor(t.rev, t.example.outer, t.example.inner);
            const map = [...Array(9).keys()].map((p) => LET[innerAt(t.rev, p, r)]).join('');
            if (map !== t.map) problems.push(`master ${lv}: wheel map mismatch`);
          }
          s = applyT(s, t);
        }
        if (stageOk !== m.data.answer || s !== m.answer) problems.push(`master ${lv}: ${stageOk} → ${s} vs ${m.answer}`);
        return;
      }
      const got = check[fam](d as never);
      if (got !== d.answer) problems.push(`${fam} ${lv}: solver says ${got}, stored ${d.answer}`);
    });
  });
  return problems;
}

export { C };
