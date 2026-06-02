function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  const secs = String(whole % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function AudioMiniPlayer({ audio }) {
  const { state, togglePlay, skip, setRate } = audio;

  if (!state.activeLessonId) {
    return null;
  }

  return (
    <div
      className="glass"
      style={{
        position: 'fixed',
        left: 12,
        right: 12,
        bottom: 12,
        borderRadius: 16,
        padding: 10,
        zIndex: 40
      }}
    >
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <strong>{state.title || 'Narration'}</strong>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button onClick={() => skip(-15)} disabled={state.useSpeechFallback || state.unavailable} aria-label="Rewind 15 seconds">-15s</button>
              <button onClick={togglePlay} disabled={state.unavailable} aria-label={state.isPlaying ? 'Pause narration' : 'Play narration'}>
              {state.isPlaying ? 'Pause' : 'Play'}
            </button>
              <button onClick={() => skip(15)} disabled={state.useSpeechFallback || state.unavailable} aria-label="Skip forward 15 seconds">+15s</button>
            <label>
              Speed
              <select value={state.rate} onChange={(event) => setRate(Number(event.target.value))}>
                {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <option key={rate} value={rate}>{rate}x</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {!state.useSpeechFallback && !state.unavailable && (
          <div>
              <div
                role="progressbar"
                aria-label="Narration progress"
                aria-valuemin={0}
                aria-valuemax={Math.max(1, Math.round(state.duration))}
                aria-valuenow={Math.round(state.currentTime)}
                style={{ height: 4, borderRadius: 999, background: 'rgba(17,24,39,0.2)' }}
              >
              <div
                style={{
                  width: `${state.duration > 0 ? (state.currentTime / state.duration) * 100 : 0}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, var(--primary), var(--accent))'
                }}
              />
            </div>
            <small style={{ color: 'var(--text-muted)' }}>
              {formatTime(state.currentTime)} / {formatTime(state.duration)}
            </small>
          </div>
        )}

        {state.useSpeechFallback && <small>Using speech fallback (no MP3 track found).</small>}
        {state.unavailable && <small style={{ color: 'var(--danger)' }}>Audio unavailable: no MP3 track and no speech API.</small>}
      </div>
    </div>
  );
}

export default AudioMiniPlayer;
