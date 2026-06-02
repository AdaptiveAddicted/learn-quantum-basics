import { useEffect, useMemo, useRef, useState } from 'react';
import { getAudioManifest } from '../lib/dataLoader';

const STORAGE_KEY = 'syllabus-audio-state';

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { rate: 1, volume: 1, muted: false };
  } catch {
    return { rate: 1, volume: 1, muted: false };
  }
}

function findTrack(manifest, lessonId) {
  return (manifest.tracks || []).find((track) => track.lessonId === lessonId) || null;
}

function resolveTrackSrc(src) {
  if (!src) return src;
  if (/^https?:\/\//i.test(src)) return src;
  const base = import.meta.env.BASE_URL || '/';
  if (!src.startsWith('/')) return src;
  return `${base.replace(/\/$/, '')}/${src.replace(/^\//, '')}`;
}

function findManifestScript(manifest, lessonId) {
  return (manifest.lessons || []).find((item) => item.lessonId === lessonId)?.script || null;
}

export function useAudioPlayer() {
  const manifest = useMemo(() => getAudioManifest(), []);
  const audioRef = useRef(typeof Audio !== 'undefined' ? new Audio() : null);
  const utteranceRef = useRef(null);
  const [state, setState] = useState(() => ({
    activeLessonId: null,
    title: '',
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    rate: 1,
    volume: 1,
    muted: false,
    useSpeechFallback: false,
    unavailable: false,
    ...readState()
  }));

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTime = () => {
      setState((prev) => ({ ...prev, currentTime: audio.currentTime || 0 }));
    };
    const handleMeta = () => {
      setState((prev) => ({ ...prev, duration: Number.isFinite(audio.duration) ? audio.duration : 0 }));
    };
    const handlePlay = () => {
      setState((prev) => ({ ...prev, isPlaying: true }));
    };
    const handlePause = () => {
      setState((prev) => ({ ...prev, isPlaying: false }));
    };
    const handleEnded = () => {
      setState((prev) => ({ ...prev, isPlaying: false }));
    };

    audio.addEventListener('timeupdate', handleTime);
    audio.addEventListener('loadedmetadata', handleMeta);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTime);
      audio.removeEventListener('loadedmetadata', handleMeta);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ rate: state.rate, volume: state.volume, muted: state.muted })
    );
  }, [state.rate, state.volume, state.muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = state.rate;
  }, [state.rate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = state.volume;
    audio.muted = state.muted;
  }, [state.volume, state.muted]);

  const loadLessonTrack = (lessonId, lessonTitle, fallbackText) => {
    const audio = audioRef.current;
    if (!audio) return;

    const track = findTrack(manifest, lessonId);
    if (track?.src) {
      window.speechSynthesis?.cancel();
      audio.src = resolveTrackSrc(track.src);
      audio.load();
      setState((prev) => ({
        ...prev,
        activeLessonId: lessonId,
        title: lessonTitle,
        useSpeechFallback: false,
        unavailable: false,
        currentTime: 0,
        duration: 0
      }));
      return;
    }

    const speechApi = typeof window !== 'undefined' ? window.speechSynthesis : null;
    const scriptText = findManifestScript(manifest, lessonId) || fallbackText;
    if (speechApi && scriptText) {
      const utterance = new SpeechSynthesisUtterance(scriptText);
      utterance.rate = state.rate;
      utterance.onend = () => {
        setState((prev) => ({ ...prev, isPlaying: false }));
      };
      utteranceRef.current = utterance;
      setState((prev) => ({
        ...prev,
        activeLessonId: lessonId,
        title: lessonTitle,
        useSpeechFallback: true,
        unavailable: false,
        currentTime: 0,
        duration: 0
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      activeLessonId: lessonId,
      title: lessonTitle,
      useSpeechFallback: false,
      unavailable: true,
      isPlaying: false
    }));
  };

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (state.useSpeechFallback && utteranceRef.current) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utteranceRef.current);
      setState((prev) => ({ ...prev, isPlaying: true }));
      return;
    }

    audio.play().catch(() => {
      setState((prev) => ({ ...prev, isPlaying: false }));
    });
  };

  const pause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (state.useSpeechFallback) {
      window.speechSynthesis?.cancel();
      setState((prev) => ({ ...prev, isPlaying: false }));
      return;
    }

    audio.pause();
  };

  const seek = (seconds) => {
    const audio = audioRef.current;
    if (!audio || state.useSpeechFallback) return;
    const next = Math.max(0, Math.min(seconds, audio.duration || 0));
    audio.currentTime = next;
    setState((prev) => ({ ...prev, currentTime: next }));
  };

  const skip = (delta) => {
    seek(state.currentTime + delta);
  };

  const setRate = (rate) => {
    setState((prev) => ({ ...prev, rate }));
  };

  const setVolume = (volume) => {
    setState((prev) => ({ ...prev, volume }));
  };

  const toggleMute = () => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const togglePlay = () => {
    if (state.isPlaying) {
      pause();
    } else {
      play();
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!state.activeLessonId) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.code === 'Space') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowLeft') {
        skip(-15);
      } else if (event.key === 'ArrowRight') {
        skip(15);
      } else if (event.key === '[') {
        setRate(Math.max(0.75, Number((state.rate - 0.25).toFixed(2))));
      } else if (event.key === ']') {
        setRate(Math.min(2, Number((state.rate + 0.25).toFixed(2))));
      } else if (event.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.activeLessonId, state.rate, toggleMute]);

  return {
    state,
    manifest,
    loadLessonTrack,
    play,
    pause,
    togglePlay,
    seek,
    skip,
    setRate,
    setVolume,
    toggleMute
  };
}
