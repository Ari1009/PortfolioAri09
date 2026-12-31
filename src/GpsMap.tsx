const road = 'M6 62 H52 V22 H104 V50 H150 V14 H194';
// Readings are missing over the top of the second bend, so a guessed route fills the gap.
// It makes the whole trip 10.5% longer than the road, as in the real test.
const before = 'M6 62 H52 V34', guess = 'M52 34 V6.7 H104 V34', after = 'M104 34 V50 H150 V14 H194';
const kept = [[6, 62], [22, 62], [38, 62], [52, 50], [52, 34], [104, 34], [104, 50], [120, 50], [136, 50], [150, 38], [150, 22], [164, 14], [180, 14], [194, 14]];
const missing = [[52, 22], [70, 22], [88, 22], [104, 22]];

export default function GpsMap({ fixed, map, trace }: { fixed: boolean; map: string; trace: string }) {
  const teal = '#19d3b8', red = '#ff5a4d', line = { strokeWidth: 2.4, fill: 'none' };
  return (
    <svg className={map} viewBox="0 0 200 76" shapeRendering="crispEdges" role="img" aria-label={fixed ? 'With every reading saved, the route follows the road' : 'Four readings are missing, and the guessed route between them is longer than the road'}>
      <path d={road} stroke="#2a3470" strokeWidth="9" fill="none" />
      <g key={String(fixed)}>
        {fixed ? <path d={road} stroke={teal} {...line} /> : <>
          <path d={before} stroke={teal} {...line} /><path d={after} stroke={teal} {...line} />
          <path d={guess} stroke={red} strokeDasharray="5 3" className={trace} {...line} />
        </>}
      </g>
      {[...kept, ...(fixed ? missing : [])].map(([x, y]) => <rect key={`${x} ${y}`} x={x - 2.5} y={y - 2.5} width="5" height="5" fill={teal} />)}
    </svg>
  );
}
