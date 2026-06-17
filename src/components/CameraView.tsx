import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, X, Image as ImageIcon, CheckCircle, AlertCircle } from "lucide-react";

interface CameraViewProps {
  onCapture: (base64Data: string) => void;
  onClose: () => void;
  isHindi: boolean;
  themeColor: { hex: string; tailwindClass: string };
}

export default function CameraView({ onCapture, onClose, isHindi, themeColor }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraPermission, setCameraPermission] = useState<"prompt" | "granted" | "denied">("prompt");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [activePresetGroup, setActivePresetGroup] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Creative preset snaps if no camera available or permission denied
  const presetSnaps = [
    {
      name: isHindi ? "प्यारा पिल्ला" : "Cute Puppy",
      url: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&auto=format&fit=crop&q=60"
    },
    {
      name: isHindi ? "सुंदर सूर्यास्त" : "Beautiful Sunset",
      url: "https://images.unsplash.com/photo-1472214222541-d510753a4907?w=400&auto=format&fit=crop&q=60"
    },
    {
      name: isHindi ? "प्रोग्रामर लाइफ" : "Developer Coffee",
      url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=400&auto=format&fit=crop&q=60"
    },
    {
      name: isHindi ? "साइबर-पंक नियॉन" : "Cyberpunk Neon",
      url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=400&auto=format&fit=crop&q=60"
    }
  ];

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setLoading(true);
    setCapturedImage(null);
    try {
      if (streamRef.current) {
        stopCamera();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraPermission("granted");
    } catch (err) {
      console.warn("Camera permission denied or camera device not found. Using preset mode.", err);
      setCameraPermission("denied");
      setActivePresetGroup(true);
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Flip horizontally for mirroring
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        
        ctx.setTransform(1, 0, 0, 1, 0, 0); // Restore configuration
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setCapturedImage(dataUrl);
      }
    }
  };

  const handlePresetSelect = async (url: string) => {
    setLoading(true);
    try {
      // Convert unsplash image to base64 so we can bypass CORS and feed to Gemini direct
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        setLoading(false);
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error(e);
      // Fallback direct URL if fetch fails due to CORS
      setCapturedImage(url);
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl">
        {/* Banner Headers */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5" style={{ color: themeColor.hex }} />
            <h3 className="font-display font-medium text-slate-100 text-base">
              {isHindi ? "स्नैप कैमरा" : "Swift Snapdragon Camera"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action Window */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
          {loading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/90 gap-3">
              <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
              <p className="font-sans text-xs text-slate-400">
                {isHindi ? "लोड हो रहा है..." : "Processing Snap engine..."}
              </p>
            </div>
          )}

          {cameraPermission === "granted" && !capturedImage && (
            <>
              <video
                ref={videoRef}
                playsInline
                className="h-full w-full object-cover scale-x-[-1]"
              />
              <button
                onClick={capturePhoto}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border-4 border-white/40 p-1 bg-white hover:scale-105 transition-transform"
                title={isHindi ? "फोटो खींचें" : "Click Snap"}
              >
                <div className="h-12 w-12 rounded-full bg-slate-100 shadow-inner flex items-center justify-center border border-slate-300">
                  <Camera className="h-6 w-6 text-slate-800" />
                </div>
              </button>
            </>
          )}

          {cameraPermission === "denied" && !capturedImage && (
            <div className="flex flex-col items-center justify-center text-center p-6 bg-slate-950/80 w-full h-full gap-4">
              <AlertCircle className="h-10 w-10 text-amber-500" />
              <div>
                <p className="font-sans text-sm text-slate-200 font-semibold mb-1">
                  {isHindi ? "कैमरा उपलब्ध नहीं है" : "Camera Access Restricted"}
                </p>
                <p className="font-sans text-xs text-slate-400 max-w-sm">
                  {isHindi 
                    ? "सिस्टम कैमरे तक नहीं पहुंच सका। कृपया कोई क्रिएटिव स्नैपशॉट प्रीसेट चुनें!" 
                    : "Hardware camera is unavailable. Feel free to use our creative simulated snaps below!"}
                </p>
              </div>
            </div>
          )}

          {capturedImage && (
            <div className="relative h-full w-full flex items-center justify-center bg-slate-950">
              <img
                src={capturedImage}
                alt="Captured Snapshot"
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
              {/* Reset snapshot button */}
              <button
                onClick={() => setCapturedImage(null)}
                className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-red-600/90 hover:bg-red-700 px-3 py-1.5 text-xs text-white transition-colors shadow-lg"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{isHindi ? "फ़िर लें" : "Retake"}</span>
              </button>
            </div>
          )}
        </div>

        {/* Preset Snaps Selection and Control Bar */}
        <div className="p-4 bg-slate-950/40 border-t border-slate-800">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs text-slate-400 flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md">
                <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
                {isHindi ? "क्रिएटिव प्रीसेट स्नैप्स" : "Aesthetic Photo Presets"}
              </span>
              {cameraPermission === "granted" && (
                <button
                  onClick={() => {
                    if (cameraPermission === "granted") {
                      // Switch manual override
                      setCameraPermission("denied");
                    } else {
                      startCamera();
                    }
                  }}
                  className="font-sans text-xs text-slate-400 hover:text-slate-100 transition-colors"
                >
                  {isHindi ? "स्विच मोड" : "Toggle Preset Mode"}
                </button>
              )}
            </div>

            {/* Grid of presets */}
            <div className="grid grid-cols-4 gap-2">
              {presetSnaps.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePresetSelect(item.url)}
                  className="group relative aspect-square overflow-hidden rounded-lg bg-slate-800 border boder-transparent hover:border-slate-600 focus:outline-none transition-all active:scale-95"
                >
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-1 text-center">
                    <span className="text-[10px] text-white leading-tight font-sans">
                      {item.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Bottom Final actions */}
            <div className="flex justify-end gap-3 mt-2 pt-3 border-t border-slate-900">
              <button
                onClick={onClose}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 font-sans text-xs font-medium text-slate-300 transition-colors"
              >
                {isHindi ? "रद्द करें" : "Cancel"}
              </button>

              <button
                onClick={handleSend}
                disabled={!capturedImage}
                style={{ backgroundColor: capturedImage ? themeColor.hex : "rgba(100, 116, 139, 0.2)" }}
                className={`flex items-center gap-1.5 rounded-lg px-5 py-2 font-sans text-xs font-semibold text-white transition-all shadow-lg ${
                  capturedImage ? "hover:brightness-110 cursor-pointer" : "opacity-50 cursor-not-allowed"
                }`}
              >
                <CheckCircle className="h-4 w-4" />
                <span>{isHindi ? "स्नैप जोड़ें" : "Attach Snap"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
