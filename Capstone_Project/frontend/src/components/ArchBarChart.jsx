export default function ArchBarChart({ title, data = [] }) {
  const max = Math.max(1, ...data.map((d) => Number(d.value || 0)));

  return (
    <div className="arch-chart-box">
      {title && <h3 className="section-heading">{title}</h3>}
      <div className="arch-bars">
        {data.map((item, idx) => {
          const pct = Math.max(16, Math.round((Number(item.value || 0) / max) * 100));
          const tone = item.tone || (idx === data.length - 2 ? 'kumkum' : idx === data.length - 1 ? 'turmeric' : 'indigo');
          return (
            <div className="arch-bar-col" key={item.label}>
              <div className="arch-bar-track">
                <div
                  className={`arch-bar-fill bar-${tone}`}
                  style={{ height: `${pct}%` }}
                  title={`${item.label}: ${item.value}`}
                >
                  <span className="arch-bar-val">{item.value}</span>
                </div>
              </div>
              <span className="arch-bar-label">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
