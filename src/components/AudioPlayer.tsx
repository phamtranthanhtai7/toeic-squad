"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, Square } from "lucide-react";

interface AudioPlayerProps {
  audioUrl: string | null;
  transcript?: string;
}

export function AudioPlayer({ audioUrl, transcript }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [speakingTts, setSpeakingTts] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().catch(() => {});
      setPlaying(true);
    }
  }

  function skip(seconds: number) {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = Math.max(0, Math.min(el.duration || 0, el.currentTime + seconds));
  }

  function changeRate(nextRate: number) {
    setRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  }

  function formatTime(sec: number) {
    if (!Number.isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  function toggleTts() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingTts) {
      window.speechSynthesis.cancel();
      setSpeakingTts(false);
      return;
    }
    if (!transcript) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(transcript);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.onend = () => setSpeakingTts(false);
    utterance.onerror = () => setSpeakingTts(false);
    setSpeakingTts(true);
    window.speechSynthesis.speak(utterance);
  }

  if (!audioUrl) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
        <div className="flex items-center gap-2 text-sm text-indigo-900">
          <Volume2 className="h-4 w-4 text-indigo-600" />
          <span>
            No MP3 uploaded yet.{" "}
            {transcript
              ? "Use browser voice preview or attach an R2 MP3 in Admin."
              : "Attach an R2 MP3 in Admin."}
          </span>
        </div>
        {transcript && (
          <button
            type="button"
            onClick={toggleTts}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            {speakingTts ? (
              <>
                <Square className="h-3.5 w-3.5" /> Stop Voice
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" /> Play Sample Voice
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setPlaying(false)}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700"
          aria-label={playing ? "Pause audio" : "Play audio"}
        >
          {playing ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 pl-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => skip(-5)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          title="Rewind 5 seconds"
        >
          <RotateCcw className="h-3 w-3" /> 5s
        </button>

        <div className="flex min-w-[160px] flex-1 items-center gap-2">
          <span className="w-10 text-right font-mono text-xs text-slate-500">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (audioRef.current) audioRef.current.currentTime = t;
              setCurrentTime(t);
            }}
            className="h-1.5 flex-1 cursor-pointer accent-indigo-600"
          />
          <span className="w-10 font-mono text-xs text-slate-500">
            {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {[0.75, 1, 1.25].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => changeRate(r)}
              className={`rounded-md px-2 py-1 text-xs font-semibold ${
                rate === r
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
