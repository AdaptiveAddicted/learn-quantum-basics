function pickTone(heading) {
  const lower = heading.toLowerCase();
  if (lower.includes('pitfall') || lower.includes('mistake') || lower.includes('caution')) {
    return { border: 'var(--danger)', background: 'rgba(185,28,28,0.08)' };
  }
  if (lower.includes('tip') || lower.includes('best') || lower.includes('verification')) {
    return { border: 'var(--success)', background: 'rgba(21,128,61,0.08)' };
  }
  return { border: 'var(--accent)', background: 'rgba(15,118,110,0.08)' };
}

function Callout({ heading, body }) {
  const tone = pickTone(heading);
  return (
    <section className="panel" style={{ borderLeft: `4px solid ${tone.border}`, background: tone.background }}>
      <h3 style={{ marginTop: 0 }}>{heading}</h3>
      <p style={{ marginBottom: 0, lineHeight: 1.7 }}>{body}</p>
    </section>
  );
}

export default Callout;
