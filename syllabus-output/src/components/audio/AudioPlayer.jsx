function AudioPlayer({ audio }) {
  const { state, seek, setVolume, toggleMute } = audio;

  if (!state.activeLessonId || state.useSpeechFallback || state.unavailable) {
    return null;
  }

  return (
    <section className="glass panel" style={{ position: 'fixed', right: 12, bottom: 96, width: 'min(500px, calc(100vw - 24px))', zIndex: 30 }}>
      <h3 style={{ marginTop: 0 }}>Now playing</h3>
      <p style={{ marginTop: 0 }}>{state.title}</p>

      <label style={{ display: 'grid', gap: 4 }}>
        Seek
        <input
          type="range"
          min={0}
          max={state.duration || 0}
          value={Math.min(state.currentTime, state.duration || 0)}
          onChange={(event) => seek(Number(event.target.value))}
        />
      </label>

      <label style={{ display: 'grid', gap: 4 }}>
        Volume
        <input type="range" min={0} max={1} step={0.01} value={state.volume} onChange={(event) => setVolume(Number(event.target.value))} />
      </label>

      <button onClick={toggleMute}>{state.muted ? 'Unmute' : 'Mute'}</button>
    </section>
  );
}

export default AudioPlayer;
