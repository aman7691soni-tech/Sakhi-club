import { useState, useEffect, useRef } from "react";
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, User, ShieldAlert, Sparkles, Image, Check, Users } from "lucide-react";

interface CallDialogProps {
  callerName: string;
  callerAvatar: string;
  isHindi: boolean;
  themeColor: { hex: string; tailwindClass: string };
  onClose: () => void;
  onReceiveMessage: (msg: string) => void;
  isGroupCall?: boolean;
}

type CallState = "calling" | "connected" | "ended";

const CALL_BACKGROUNDS = [
  { id: "royal", name: "Palace Chamber 🏰", css: "bg-radial from-amber-950/70 via-slate-900 to-slate-950" },
  { id: "velvet", name: "Velvet Garden 🌹", css: "bg-radial from-fuchsia-950/75 via-slate-900 to-slate-950" },
  { id: "emerald", name: "Imperial Vault 💎", css: "bg-radial from-emerald-950/70 via-slate-900 to-slate-950" },
  { id: "cosmic", name: "Starry Sky 🌌", css: "bg-radial from-blue-950/70 via-slate-950 to-black" }
];

export default function CallDialog({
  callerName,
  callerAvatar,
  isHindi,
  themeColor,
  onClose,
  onReceiveMessage,
  isGroupCall = false,
}: CallDialogProps) {
  const [callState, setCallState] = useState<CallState>("calling");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState<boolean>(true);
  const [seconds, setSeconds] = useState<number>(0);
  const [subtitles, setSubtitles] = useState<string>("");
  const [activeBackground, setActiveBackground] = useState(CALL_BACKGROUNDS[0]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const beepIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sound generator to simulate dialing beeps
  const playDialingBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;
      
      let count = 0;
      const ring = () => {
        if (callState !== "calling" || !isSpeakerOn) return;
        
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime + 1.2);
        gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.4);
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start();
        osc.stop(ctx.currentTime + 1.5);
      };

      ring(); 
      beepIntervalRef.current = setInterval(ring, 3000);
    } catch (e) {
      console.warn("AudioContext block or unsupported browser:", e);
    }
  };

  useEffect(() => {
    playDialingBeep();
    
    // Simulate connection after 3.5 seconds
    const connectionTimeout = setTimeout(() => {
      setCallState("connected");
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current);
      }
      fetchCallResponse();
    }, 3500);

    return () => {
      clearTimeout(connectionTimeout);
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Timer counter when connected
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (callState === "connected") {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [callState]);

  const fetchCallResponse = async () => {
    setSubtitles(isHindi ? "शाही गेटवे कनेक्ट हो रहा है..." : "Establishing digital gateway...");
    try {
      let responseText = "";
      if (isGroupCall) {
        responseText = isHindi
          ? "प्रिया: अरे सहेली! अमन: हम सब यहाँ सखी क्लब लाउंज में हाज़िर हैं! एआई क्वीन: हमारा ग्रुप कॉल बिल्कुल ऑनलाइन और शाही है! 👑✨"
          : "Priya: Hello ladies! Aman: We are all present in the royal lobby! AI Queen: Our group hot-line is fully secure and streaming live! 👑✨";
      } else {
        const res = await fetch("/api/call-response", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isHindi, callerName })
        });
        const data = await res.json();
        responseText = data.response;
      }
      
      setTimeout(() => {
        setSubtitles(responseText);
        
        // Speak using TTS
        if (isSpeakerOn && 'speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(responseText);
          utterance.lang = isHindi ? 'hi-IN' : 'en-US';
          utterance.pitch = 1.05;
          utterance.rate = 1.0;
          window.speechSynthesis.speak(utterance);
        }

        onReceiveMessage(responseText);
      }, 1000);

    } catch (error) {
      console.error("Failed to query voice response:", error);
      const errFallback = isHindi 
        ? "[कॉल संदेश] नमस्ते! सखी ग्रुप कॉल आवाज सेवा एकदम उत्कृष्ट चल रही है!" 
        : "[Voicemail] Greetings from the luxury call line! Let's communicate on our screen!";
      setSubtitles(errFallback);
      onReceiveMessage(errFallback);
    }
  };

  const endCall = () => {
    setCallState("ended");
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Multiple simulated group call participants
  const groupParticipants = [
    { name: "Sakhi AI Queen 👑", avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60", role: "AI Leader" },
    { name: "Princess Priya ✨", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60", role: "Organizer" },
    { name: "Aman Soni 💎", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60", role: "Host" }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/98 p-4 backdrop-blur-2xl">
      <div className={`w-full max-w-xl overflow-hidden rounded-3xl border border-amber-500/30 shadow-2xl p-6 text-center flex flex-col items-center justify-between min-h-[560px] relative transition-all ${activeBackground.css}`}>
        
        {/* Beautiful luxury flare background */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-amber-500/10 via-transparent to-transparent pointer-events-none" />

        {/* Top Header Badge */}
        <div className="w-full flex items-center justify-between z-10">
          <div className="flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3.5 py-1.5 font-mono text-[10px] text-amber-300 border border-amber-500/20 uppercase tracking-wider">
            <Sparkles className="h-3 w-3 animate-spin text-amber-400" />
            <span>
              {isGroupCall 
                ? (isHindi ? "शाही समूह कॉल • ग्रुप" : "Royal Group Call • 3 Active Users") 
                : (isHindi ? "शाही व्यक्तिगत सुरक्षित कॉल" : "Regal Elite Safe Call")}
            </span>
          </div>
          
          <span className="text-xs font-mono text-slate-400 bg-slate-950/60 px-2.5 py-1 rounded-full border border-slate-800">
            {callState === "connected" ? formatTime(seconds) : (isHindi ? "घंटी बज रही है..." : "Dialing...")}
          </span>
        </div>

        {/* Caller Grid / Individual Portrait View */}
        <div className="my-6 w-full flex-1 flex flex-col justify-center items-center">
          {isGroupCall ? (
            /* Multi-User elegant Split Grid for Group Calling */
            <div className="grid grid-cols-3 gap-4 w-full max-w-md my-4">
              {groupParticipants.map((part, i) => (
                <div key={i} className="flex flex-col items-center bg-slate-950/40 p-3 rounded-2xl border border-slate-800 backdrop-blur shadow relative group">
                  <div className="relative">
                    <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 animate-pulse opacity-50" />
                    <img
                      src={part.avatar}
                      alt={part.name}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-full object-cover border-2 border-slate-950 relative z-10"
                    />
                  </div>
                  <span className="text-[10px] font-sans font-bold text-yellow-100 mt-2 truncate max-w-full text-center">
                    {part.name.split(" ")[0]}
                  </span>
                  <span className="text-[8px] font-mono text-amber-500 mt-0.5">
                    {part.role}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            /* Single Caller Layout with beautiful halo ring effect */
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-amber-500/20 to-yellow-400/20 animate-ping opacity-60" />
                <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-amber-500/40 shadow-2xl bg-slate-950 flex items-center justify-center">
                  {callerAvatar ? (
                    <img src={callerAvatar} alt={callerName} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User className="h-12 w-12 text-slate-400" />
                  )}
                </div>
                <div className="absolute bottom-1 right-1 h-5 w-5 rounded-full border-3 border-slate-950 bg-emerald-500 animate-pulse" />
              </div>

              <h2 className="mt-4 font-display text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5 justify-center">
                <span>{callerName}</span>
                <Sparkles className="h-4.5 w-4.5 text-amber-400" />
              </h2>
            </div>
          )}

          <p className="mt-2 text-xs font-mono text-slate-400">
            {callState === "calling" && (isHindi ? "शाही हॉटलाइन कनेक्ट की जा रही है..." : "Syncing Palace Satellite Link...")}
            {callState === "connected" && `${isHindi ? "सुरक्षित कनेक्शन सक्रिय" : "Secure Line Crystal-Clear Audio Mode"}`}
            {callState === "ended" && (isHindi ? "कॉल विच्छेदित" : "Call Palace Line Disconnected")}
          </p>
        </div>

        {/* Dynamic Changeable Call Background Selector directly inside modal */}
        <div className="w-full bg-slate-950/70 rounded-2xl border border-slate-800/80 p-3 mb-4 text-left">
          <label className="text-[9px] font-mono font-bold text-amber-400 block mb-2 uppercase tracking-wider flex items-center gap-1">
            <Image className="h-3 w-3" />
            <span>{isHindi ? "शाही कॉल बैकग्राउंड बदलें" : "Switch Lounge Call Wallpaper"}</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {CALL_BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                onClick={() => setActiveBackground(bg)}
                className={`px-2 py-1.5 rounded-lg text-[9px] font-sans font-medium transition text-center truncate border ${
                  activeBackground.id === bg.id 
                    ? "bg-amber-500 text-slate-950 border-amber-400 font-bold" 
                    : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {bg.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Voice Subtitles Transcript Output Area */}
        <div className="min-h-[75px] w-full bg-slate-950/90 rounded-2xl border border-amber-500/10 p-3.5 flex flex-col justify-center items-center backdrop-blur shadow-inner relative overflow-hidden">
          <div className="absolute top-1.5 right-2 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-[8px] font-mono text-amber-400">{isHindi ? "लाइव" : "LIVE"}</span>
          </div>
          <p className="font-mono text-[9px] text-slate-500 mb-1 flex items-center gap-1">
            <Volume2 className="h-3 w-3 text-amber-400" />
            <span>{isHindi ? "शाही आवाज प्रतिलेख" : "Bilingual Lounge Subtitles"}</span>
          </p>
          <p className="font-sans text-xs text-yellow-100 italic max-w-sm leading-relaxed text-center font-medium">
            {subtitles ? `${subtitles}` : (isHindi ? "घंटी जा रही है..." : "Simulating voice waves...")}
          </p>
        </div>

        {/* Call Action controls bar */}
        <div className="w-full flex flex-col gap-4 mt-4 z-10 pt-2 border-t border-slate-800/40">
          <div className="flex items-center justify-center gap-5">
            {/* Mic Toggle Button */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`rounded-xl p-3 border transition-all shadow-md active:scale-95 ${
                isMuted 
                  ? "bg-red-950/50 border-red-500/40 text-red-400" 
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              }`}
              title={isHindi ? "म्यूट करें" : "Mute audio"}
            >
              {isMuted ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
            </button>

            {/* Speaker Toggle Button */}
            <button
              onClick={() => setIsSpeakerOn(!isSpeakerOn)}
              className={`rounded-xl p-3 border transition-all shadow-md active:scale-95 ${
                !isSpeakerOn 
                  ? "bg-amber-950/50 border-yellow-500/40 text-yellow-500" 
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              }`}
              title={isHindi ? "स्पीकर" : "Toggle Voice Audio"}
            >
              {isSpeakerOn ? <Volume2 className="h-4.5 w-4.5" /> : <VolumeX className="h-4.5 w-4.5" />}
            </button>

            {/* Call Toggle Action */}
            <button
              onClick={endCall}
              className="rounded-2xl bg-red-500 hover:bg-red-600 hover:scale-105 active:scale-95 text-white py-3 px-6 flex items-center gap-2 shadow-xl transition-all font-sans font-bold text-xs"
              title={isHindi ? "कॉल काटें" : "Hangup call"}
            >
              <PhoneOff className="h-4.5 w-4.5" />
              <span>{isHindi ? "काटें" : "Hang Up"}</span>
            </button>
          </div>

          <div className="flex justify-center gap-1.5 text-[8.5px] text-slate-500 font-mono tracking-wider">
            <ShieldAlert className="h-3 w-3 text-amber-500" />
            <span>{isHindi ? "सखीक्लब एंड-टू-एंड एनक्रिप्टेड शाही प्रणाली" : "SAKHICLUB SECURE PRIVATE LINE"}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
