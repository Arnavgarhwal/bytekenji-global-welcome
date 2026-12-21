/** Static, deterministic stars preserve the visual atmosphere without a drawing loop. */
export const StarField = () => (
  <div aria-hidden="true" data-testid="star-field" className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
    {Array.from({ length: 45 }, (_, i) => (
      <span key={i} className="absolute rounded-full bg-primary" style={{
        left: `${(i * 37 + 11) % 100}%`, top: `${(i * 23 + 7) % 100}%`,
        width: i % 3 + 1, height: i % 3 + 1, opacity: 0.2 + (i % 5) * 0.12,
      }} />
    ))}
  </div>
);
