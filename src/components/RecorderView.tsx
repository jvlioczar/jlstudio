import React, { useEffect, useRef, useState } from 'react';
import { Download, Mic, Square, Trash2 } from 'lucide-react';
import { RecordingMeta } from '../types/studio';
import { getAudioBlob } from '../lib/storage';
import { encodeBlobToMp3, encodeBlobToWav, triggerDownload } from '../lib/mp3Encoder';

interface RecorderViewProps {
  recordings: RecordingMeta[];
  onSaveRecording: (blob: Blob, durationSec: number, name: string) => Promise<void>;
  onDeleteRecording: (id: string) => Promise<void>;
  onRenameRecording: (id: string, name: string) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const RecorderView: React.FC<RecorderViewProps> = ({
  recordings,
  onSaveRecording,
  onDeleteRecording,
  onRenameRecording,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [takeName, setTakeName] = useState('');
  const [bitrate, setBitrate] = useState<128 | 192 | 320>(192);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const startRef = useRef<number>(0);

  // Build object URLs for playback of saved IndexedDB blobs
  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      const nextMap: Record<string, string> = {};
      for (const rec of recordings) {
        if (audioUrls[rec.id]) {
          nextMap[rec.id] = audioUrls[rec.id];
          continue;
        }
        try {
          const blob = await getAudioBlob(rec.id);
          if (blob && active) nextMap[rec.id] = URL.createObjectURL(blob);
        } catch {
          // ignore
        }
      }
      if (active) setAudioUrls(nextMap);
    };
    void loadAll();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordings]);

  const stopVisualization = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const g = canvas.getContext('2d');
      if (g) g.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const startRecording = async () => {
    setStatusMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      // Waveform visualizer
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const g = canvas.getContext('2d');
        if (!g) return;
        analyser.getByteTimeDomainData(data);
        g.clearRect(0, 0, canvas.width, canvas.height);
        g.lineWidth = 2;
        g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f59e0b';
        g.beginPath();
        const slice = canvas.width / data.length;
        let x = 0;
        for (let i = 0; i < data.length; i++) {
          const y = (data[i] / 128) * (canvas.height / 2);
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
          x += slice;
        }
        g.stroke();
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();

      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stopVisualization();
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const dur = Math.max(1, (Date.now() - startRef.current) / 1000);
        const label = takeName.trim() || `Solo #${recordings.length + 1}`;
        await onSaveRecording(blob, dur, label);
        setTakeName('');
        setStatusMsg(`Gravação "${label}" salva offline com sucesso.`);
      };

      mediaRecorderRef.current = mr;
      startRef.current = Date.now();
      setElapsed(0);
      mr.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
      }, 250);
    } catch {
      setStatusMsg('Não foi possível acessar o microfone. Libere a permissão no navegador.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      stopVisualization();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleExportMp3 = async (rec: RecordingMeta) => {
    setBusyId(rec.id + '-mp3');
    setStatusMsg('Convertendo solo para MP3...');
    try {
      const blob = await getAudioBlob(rec.id);
      if (!blob) throw new Error('Áudio não encontrado.');
      const mp3 = await encodeBlobToMp3(blob, bitrate);
      const safe = rec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      triggerDownload(mp3, `${safe}.mp3`);
      setStatusMsg(`MP3 (${bitrate} kbps) exportado com sucesso.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Erro ao exportar MP3.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportWav = async (rec: RecordingMeta) => {
    setBusyId(rec.id + '-wav');
    try {
      const blob = await getAudioBlob(rec.id);
      if (!blob) throw new Error('Áudio não encontrado.');
      const wav = await encodeBlobToWav(blob);
      const safe = rec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      triggerDownload(wav, `${safe}.wav`);
      setStatusMsg('Arquivo WAV exportado com sucesso.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Erro ao exportar WAV.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Recording Deck */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Gravador de Solos e Exportador MP3
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Grave suas ideias e solos offline pelo microfone ou interface de áudio e exporte em MP3 real ou WAV.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--text-secondary)]">Qualidade MP3</span>
            <select
              value={bitrate}
              onChange={(e) => setBitrate(Number(e.target.value) as 128 | 192 | 320)}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono-tab text-xs text-[var(--text-primary)]"
            >
              <option value={128}>128 kbps</option>
              <option value={192}>192 kbps</option>
              <option value={320}>320 kbps</option>
            </select>
          </div>
        </div>

        {/* Live Waveform */}
        <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
          <canvas ref={canvasRef} width={960} height={110} className="h-24 w-full" />
        </div>

        {/* Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            value={takeName}
            onChange={(e) => setTakeName(e.target.value)}
            placeholder="Nome do solo ou ideia (ex: Solo Blues em Lá)"
            className="min-w-[220px] flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          />

          <span className="font-mono-tab text-lg font-bold text-[var(--text-primary)] min-w-[64px] text-center">
            {formatDuration(elapsed)}
          </span>

          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isRecording
                ? 'border border-red-500 bg-red-500 text-white hover:bg-red-600'
                : ''
            }`}
            style={!isRecording ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' } : undefined}
          >
            {isRecording ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
            {isRecording ? 'Parar e Salvar' : 'Gravar Solo'}
          </button>
        </div>

        {statusMsg && (
          <div className="mt-3 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--accent-fg)]">
            {statusMsg}
          </div>
        )}
      </section>

      {/* Saved Recordings Library */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Solos Salvos Offline ({recordings.length})
        </h2>

        {recordings.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-[var(--border-hairline)] p-8 text-center text-sm text-[var(--text-secondary)]">
            Nenhuma gravação ainda. Clique em Gravar Solo acima ou em Gravar Performance dentro do Player de Tablatura.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[var(--border-hairline)]">
            {recordings.map((rec) => (
              <div key={rec.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <input
                    value={rec.name}
                    onChange={(e) => onRenameRecording(rec.id, e.target.value)}
                    className="w-full max-w-sm rounded bg-transparent text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] focus:bg-[var(--bg-canvas)] focus:px-2"
                  />
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span className="font-mono-tab">{formatDuration(rec.durationSec)}</span>
                    <span>·</span>
                    <span>{new Date(rec.createdAt).toLocaleDateString('pt-BR')}</span>
                    {rec.songTitle && (
                      <>
                        <span>·</span>
                        <span>{rec.songTitle}</span>
                      </>
                    )}
                    {rec.bpm && (
                      <>
                        <span>·</span>
                        <span className="font-mono-tab">{rec.bpm} BPM</span>
                      </>
                    )}
                  </div>
                  {audioUrls[rec.id] && (
                    <audio controls src={audioUrls[rec.id]} className="mt-2 h-8 w-full max-w-md" />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === rec.id + '-mp3'}
                    onClick={() => handleExportMp3(rec)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-60 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    {busyId === rec.id + '-mp3' ? 'Exportando...' : 'Exportar MP3'}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === rec.id + '-wav'}
                    onClick={() => handleExportWav(rec)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] whitespace-nowrap shrink-0"
                  >
                    WAV
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecording(rec.id)}
                    className="rounded-lg border border-[var(--border-hairline)] p-2 text-[var(--text-muted)] hover:border-red-500 hover:text-red-500"
                    title="Excluir gravação"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
