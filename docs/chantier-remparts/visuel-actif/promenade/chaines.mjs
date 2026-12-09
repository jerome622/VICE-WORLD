import fs from 'fs'
const M = JSON.parse(fs.readFileSync('F:/VICE-WORLD/public/data/boulogne/monuments.json', 'utf8'))
const W = M.walls.map((w, i) => ({ i, w })).filter(({ w }) => w[5] - w[4] > 4)
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.7
const used = new Set(), chains = []
for (const s of W) {
  if (used.has(s.i)) continue
  used.add(s.i)
  const seg = [{ ...s, rev: false }]
  for (let grow = true; grow;) {
    grow = false
    const end = seg.at(-1), e = end.rev ? [end.w[0], end.w[1]] : [end.w[2], end.w[3]]
    for (const t of W) if (!used.has(t.i)) {
      if (near(e, [t.w[0], t.w[1]])) { seg.push({ ...t, rev: false }); used.add(t.i); grow = true; break }
      if (near(e, [t.w[2], t.w[3]])) { seg.push({ ...t, rev: true }); used.add(t.i); grow = true; break }
    }
  }
  for (let grow = true; grow;) {
    grow = false
    const st = seg[0], e = st.rev ? [st.w[2], st.w[3]] : [st.w[0], st.w[1]]
    for (const t of W) if (!used.has(t.i)) {
      if (near(e, [t.w[2], t.w[3]])) { seg.unshift({ ...t, rev: false }); used.add(t.i); grow = true; break }
      if (near(e, [t.w[0], t.w[1]])) { seg.unshift({ ...t, rev: true }); used.add(t.i); grow = true; break }
    }
  }
  chains.push(seg)
}
export { chains, M }
if (process.argv[1].endsWith('chaines.mjs')) {
  console.log('chaînes', chains.length, 'segments', W.length)
  for (const c of chains.sort((a, b) => b.length - a.length).slice(0, 14)) {
    const p = c[0].rev ? [c[0].w[2], c[0].w[3]] : [c[0].w[0], c[0].w[1]], q = c.at(-1).rev ? [c.at(-1).w[0], c.at(-1).w[1]] : [c.at(-1).w[2], c.at(-1).w[3]]
    console.log(c.length, 'segments, de', p.map((v) => v.toFixed(0)).join(','), 'à', q.map((v) => v.toFixed(0)).join(','), 'tops', Math.min(...c.map((s) => s.w[5])).toFixed(1), '-', Math.max(...c.map((s) => s.w[5])).toFixed(1))
  }
}
