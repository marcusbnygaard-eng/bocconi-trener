import type { ChartData, DataTable } from '../engine/types';

const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];

function niceMax(v: number) {
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

export function Chart({ c }: { c: ChartData }) {
  if (c.kind === 'pie') return <Pie c={c} />;
  const W = 360, H = 230, L = 36, B = 28, T = 16, R = 8;
  const max = niceMax(Math.max(...c.series.flatMap((s) => s.values)) * 1.08);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const slot = (W - L - R) / c.labels.length;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  return (
    <figure className="chart">
      <figcaption>{c.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c.title}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="grid" />
            <text x={L - 4} y={y(t) + 3} className="axis" textAnchor="end">{Math.round(t)}</text>
          </g>
        ))}
        {c.labels.map((l, i) => (
          <text key={l} x={L + slot * (i + 0.5)} y={H - 10} className="axis" textAnchor="middle">{l}</text>
        ))}
        {c.kind === 'bar' &&
          c.series.map((s, si) => {
            const bw = (slot * 0.76) / c.series.length;
            return s.values.map((v, i) => {
              const x = L + slot * i + slot * 0.12 + bw * si;
              return (
                <g key={`${si}-${i}`}>
                  <rect x={x} y={y(v)} width={bw - 1.5} height={y(0) - y(v)} fill={COLORS[si]} rx={1.5} />
                  <text x={x + bw / 2 - 0.75} y={y(v) - 3} className="val" textAnchor="middle">{v}</text>
                </g>
              );
            });
          })}
        {c.kind === 'line' &&
          c.series.map((s, si) => {
            const pts = s.values.map((v, i) => [L + slot * (i + 0.5), y(v)] as const);
            return (
              <g key={si}>
                <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={COLORS[si]} strokeWidth={2.5} />
                {pts.map(([px, py], i) => (
                  <g key={i}>
                    <circle cx={px} cy={py} r={3.5} fill={COLORS[si]} />
                    <text x={px} y={py - 7} className="val" textAnchor="middle">{s.values[i]}</text>
                  </g>
                ))}
              </g>
            );
          })}
      </svg>
      {c.series.length > 1 && (
        <div className="legend">
          {c.series.map((s, i) => (
            <span key={s.name}><i style={{ background: COLORS[i] }} />{s.name}</span>
          ))}
        </div>
      )}
    </figure>
  );
}

function Pie({ c }: { c: ChartData }) {
  const vals = c.series[0].values;
  const tot = vals.reduce((a, b) => a + b, 0);
  let acc = 0;
  const R = 80, cx = 90, cy = 90;
  return (
    <figure className="chart">
      <figcaption>{c.title}</figcaption>
      <div className="pie">
        <svg viewBox="0 0 180 180" width="170" height="170" role="img" aria-label={c.title}>
          {vals.map((v, i) => {
            const a0 = (acc / tot) * 2 * Math.PI - Math.PI / 2;
            acc += v;
            const a1 = (acc / tot) * 2 * Math.PI - Math.PI / 2;
            const large = a1 - a0 > Math.PI ? 1 : 0;
            const d = `M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`;
            const am = (a0 + a1) / 2;
            return (
              <g key={i}>
                <path d={d} fill={COLORS[i % COLORS.length]} stroke="var(--surface)" strokeWidth={1.5} />
                <text x={cx + R * 0.62 * Math.cos(am)} y={cy + R * 0.62 * Math.sin(am) + 4} className="pieval" textAnchor="middle">{v}%</text>
              </g>
            );
          })}
        </svg>
        <div className="legend col">
          {c.labels.map((l, i) => (
            <span key={l}><i style={{ background: COLORS[i % COLORS.length] }} />{l}: {vals[i]}%</span>
          ))}
        </div>
      </div>
    </figure>
  );
}

export function Table({ t }: { t: DataTable }) {
  return (
    <div className="tablewrap">
      {t.caption && <div className="caption">{t.caption}</div>}
      <table>
        <thead>
          <tr>{t.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {t.rows.map((row, i) => (
            <tr key={i}>{row.map((c, j) => (j === 0 ? <th key={j}>{c}</th> : <td key={j}>{typeof c === 'number' ? c.toLocaleString('en-US') : c}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
