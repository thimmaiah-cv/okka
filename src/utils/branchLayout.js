// Rows come from Phase 5's calculateGenerations.
export function branchLayout(rows, admin = false) {
  const w = 200,
    h = admin ? 250 : 150,
    step = h + 112;
  const nodes = [],
    edges = [],
    byId = new Map(),
    groups = [],
    pairs = new Map();
  const parents = (p) => [...new Set([p.fatherId, p.motherId].filter(Boolean))];
  const key = (ids) => JSON.stringify([...ids].sort());
  const neighbors = new Map();
  for (const row of rows)
    for (const p of row.members) neighbors.set(p.id, new Set());
  function join(a, b, spouse) {
    if (a === b || !neighbors.has(a) || !neighbors.has(b)) return;
    neighbors.get(a).add(b);
    neighbors.get(b).add(a);
    if (spouse) pairs.set(key([a, b]), [a, b]);
  }
  for (const row of rows)
    for (const p of row.members) {
      for (const s of p.spouseIds || []) join(p.id, s, true);
      join(p.fatherId, p.motherId, false);
    }
  // Keep spouses and co-parents together. Assign each household a layout
  // anchor while retaining every actual parent link for drawing.
  rows.forEach(({ members }, level) => {
    const remaining = new Map(members.map((p) => [p.id, p]));
    for (const p of members) {
      if (!remaining.has(p.id)) continue;
      const group = { people: [], children: [], level };
      groups.push(group);
      const queue = [p.id];
      for (const id of queue) {
        if (!remaining.has(id)) continue;
        const person = remaining.get(id);
        remaining.delete(id);
        group.people.push(person);
        byId.set(id, group);
        queue.push(...neighbors.get(id));
      }
      group.cardWidth = group.people.length * (w + 48) - 48;
      const anchor = group.people
        .flatMap(parents)
        .map((id) => byId.get(id))
        .find((g) => g && g.level === level - 1);
      if (anchor) {
        anchor.children.push(group);
        group.anchor = anchor;
      }
    }
  });
  const span = (gs) => gs.reduce((sum, g) => sum + g.width + 40, 0) - 40;
  for (const g of [...groups].reverse()) {
    g.width = Math.max(g.cardWidth, span(g.children));
  }
  const roots = groups.filter((g) => !g.anchor);
  function place(gs, left) {
    for (const g of gs) {
      g.center = left + g.width / 2;
      left += g.width + 40;
    }
  }
  place(roots, 0);
  const positions = new Map();
  for (const g of groups) {
    place(g.children, g.center - span(g.children) / 2);
    g.people.forEach((person, i) => {
      const x = g.center - g.cardWidth / 2 + w / 2 + i * (w + 48);
      const y = 40 + g.level * step;
      const node = { person, x, y };
      nodes.push(node);
      positions.set(person.id, node);
    });
  }
  const path = (d, kind = "family") => edges.push({ d, kind });
  for (const [a, b] of pairs.values()) {
    const [l, r] = [positions.get(a), positions.get(b)].sort(
      (a, b) => a.x - b.x,
    );
    if (l.y !== r.y) continue;
    const y = l.y + h / 2;
    if (r.x - l.x === w + 48)
      path("M" + (l.x + w / 2) + " " + y + " H" + (r.x - w / 2), "spouse");
    else path("M" + l.x + " " + l.y + " v-18 H" + r.x + " V" + r.y, "spouse");
  }
  const families = new Map();
  for (const n of nodes) {
    const ids = parents(n.person).filter((id) => positions.has(id));
    if (!ids.length) continue;
    const k = key(ids);
    if (!families.has(k))
      families.set(k, { ps: ids.map((id) => positions.get(id)), kids: [] });
    families.get(k).kids.push(n);
  }
  const lanes = new Map();
  for (const { ps, kids } of families.values()) {
    const base = ps[0].y + h;
    const lane = lanes.get(base) || 0;
    lanes.set(base, lane + 1);
    const y = base + 16 + (lane % 3) * 9;
    const mid = ps.reduce((sum, p) => sum + p.x, 0) / ps.length;
    for (const p of ps)
      path("M" + p.x + " " + (p.y + h) + " V" + y + " H" + mid);
    const fork = base + 52 + (lane % 3) * 9;
    path("M" + mid + " " + y + " V" + fork);
    const xs = [mid, ...kids.map((c) => c.x)];
    path("M" + Math.min(...xs) + " " + fork + " H" + Math.max(...xs));
    for (const c of kids) path("M" + c.x + " " + fork + " V" + c.y);
  }
  return {
    nodes,
    edges,
    w,
    h,
    width: Math.max(w, span(roots)),
    height: Math.max(1, rows.length) * step - 40,
  };
}
