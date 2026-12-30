/**
 * Leaf-green SVG donut ring displaying the transparent rule-based Listing Trust Score (0-100).
 */
export default function TrustScoreRing({ score = 0, reasons = [] }) {
  const clamped = Math.max(0, Math.min(100, Number(score || 0)));
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const strokeColor = clamped >= 70 ? '#22604A' : clamped >= 45 ? '#F2B21B' : '#A81F3D';

  return (
    <div className="trust-wrap" role="region" aria-label={`Trust score ${clamped} out of 100`}>
      <svg width="86" height="86" viewBox="0 0 86 86" className="trust-svg">
        <circle cx="43" cy="43" r={r} fill="none" stroke="rgba(31,42,92,0.12)" strokeWidth="9" />
        <circle
          cx="43"
          cy="43"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 43 43)"
        />
        <text
          x="43"
          y="49"
          textAnchor="middle"
          fontFamily="Yatra One, Georgia, serif"
          fontSize="22"
          fill="#1F2A5C"
        >
          {clamped}
        </text>
      </svg>

      <div>
        <div className="trust-title">Trust score out of 100</div>
        <ul className="trust-reasons">
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
