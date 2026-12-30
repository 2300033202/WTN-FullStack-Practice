export default function DoorstepStrip({ dots = 11 }) {
  return (
    <div className="doorstep-strip" aria-hidden="true">
      {Array.from({ length: dots }).map((_, idx) => (
        <span className="doorstep-dot" key={idx} />
      ))}
    </div>
  );
}
