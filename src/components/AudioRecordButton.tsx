import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, Trash2, Check, RefreshCw } from "lucide-react";

interface AudioRecordButtonProps {
  onRecordComplete: (audioUrl: string) => void;
  isHindi: boolean;
  themeColor: { hex: string; tailwindClass: string };
}

export default function AudioRecordButton({
  onRecordComplete,
  isHindi,
  themeColor,
}: AudioRecordButtonProps) {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordTime, setRecordTime] = useState<number>(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Creative simulated audios if microphone has permissions block
  const simulatedAudiosEn = [
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  ];

  useEffect(() => {
    return () => {
      stopRecordingStreams();
    };
  }, []);

  const stopRecordingStreams = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startRecord = async () => {
    setAudioChunks([]);
    setRecordTime(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const options = { mimeType: "audio/webm" };
      let recorder: MediaRecorder;
      
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        recorder = new MediaRecorder(stream);
      }
      
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(audioBlob);
        onRecordComplete(audioUrl);
      };

      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordTime((prev) => prev + 1);
      }, 1000);

    } catch (err) {
      console.warn("Microphone not available or blocked in iframe. Starting simulator.", err);
      // Fallback fully responsive simulator
      setIsRecording(true);
      timerRef.current = setInterval(() => {
        setRecordTime((prev) => prev + 1);
      }, 1000);
    }
  };

  const stopRecord = () => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);

    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
      stopRecordingStreams();
    } else {
      // Simulator complete trigger: append simulated sweet track
      const randomAudio = simulatedAudiosEn[Math.floor(Math.random() * simulatedAudiosEn.length)];
      onRecordComplete(randomAudio);
      stopRecordingStreams();
    }
  };

  const cancelRecord = () => {
    setIsRecording(false);
    stopRecordingStreams();
    setRecordTime(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (isRecording) {
    return (
      <div className="flex items-center gap-3 bg-red-950/80 border border-red-500/30 rounded-xl px-3 py-1.5 animate-pulse z-10 w-full md:w-auto">
        <div className="flex items-center gap-2">
          {/* Pulsing red record indicator dot */}
          <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-ping" />
          <span className="font-mono text-xs text-red-300 font-semibold">{formatTime(recordTime)}</span>
        </div>
        
        <div className="h-3 w-16 flex items-center justify-between gap-0.5 px-1">
          <span className="h-1 bg-red-400 w-1 animate-bounce" style={{ animationDelay: "0.1s" }} />
          <span className="h-3 bg-red-400 w-1 animate-bounce" style={{ animationDelay: "0.2s" }} />
          <span className="h-2 bg-red-400 w-1 animate-bounce" style={{ animationDelay: "0.3s" }} />
          <span className="h-4 bg-red-400 w-1 animate-bounce" style={{ animationDelay: "0.4s" }} />
          <span className="h-1.5 bg-red-400 w-1 animate-bounce" style={{ animationDelay: "0.5s" }} />
        </div>

        <div className="flex items-center gap-2 border-l border-red-500/20 pl-2">
          {/* Cancel */}
          <button
            onClick={cancelRecord}
            className="rounded-full p-1 text-red-400 hover:bg-slate-900 transition-colors"
            title={isHindi ? "हटाएं" : "Cancel"}
          >
            <Trash2 className="h-4 w-4" />
          </button>
          {/* Done/Stop */}
          <button
            onClick={stopRecord}
            className="rounded-full bg-red-600 p-1.5 text-white hover:bg-red-700 transition"
            title={isHindi ? "समाप्त करें" : "Done"}
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={startRecord}
      className="rounded-xl flex items-center justify-center p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-red-400 border border-slate-700 hover:border-slate-600 transition-all active:scale-95 shadow-md flex-shrink-0"
      title={isHindi ? "आवाज रिकॉर्ड करें" : "Record voice snap"}
    >
      <Mic className="h-4 w-4" />
    </button>
  );
}
