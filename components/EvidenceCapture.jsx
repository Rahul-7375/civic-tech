import React, { useState, useRef, useEffect } from "react";

const EvidenceCapture = ({
  label,
  type,
  onCapture,
  previewUrl,
  required = false,
}) => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setIsCameraOpen(true);
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: type === "video",
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError("Could not access camera. Please check permissions.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
    setIsRecording(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `capture-${Date.now()}.jpg`, {
            type: "image/jpeg",
          });
          onCapture(file);
          stopCamera();
        }
      }, "image/jpeg");
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const options = { mimeType: "video/webm" };
    // Check support
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
      console.warn(`${options.mimeType} is not supported, trying default`);
      delete options.mimeType;
    }

    try {
      const recorder = new MediaRecorder(streamRef.current, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const file = new File([blob], `video-${Date.now()}.webm`, {
          type: "video/webm",
        });
        onCapture(file);
        stopCamera();
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      setCameraError("Failed to start recording: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      onCapture(e.target.files[0]);
    }
  };

  if (isCameraOpen) {
    return (
      <div className="relative w-full rounded-3xl overflow-hidden bg-black aspect-[3/4] shadow-2xl animate-fade-in">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Safe Area & Controls */}
        <div className="absolute inset-0 flex flex-col justify-between p-6 z-10">
          <div className="flex justify-between items-start">
            <span className="bg-black/50 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md border border-white/10">
              {type === "video" && isRecording ? (
                <span className="flex items-center gap-2 text-rose-500 animate-pulse">
                  <i className="fa-solid fa-circle text-[8px]"></i> Recording
                </span>
              ) : type === "photo" ? (
                "Photo Mode"
              ) : (
                "Video Mode"
              )}
            </span>
            <button
              onClick={stopCamera}
              className="w-10 h-10 rounded-full bg-black/50 text-white backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-black/80 transition-all"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="flex justify-center items-center pb-4">
            {type === "photo" ? (
              <button
                onClick={capturePhoto}
                className="w-20 h-20 rounded-full border-4 border-white bg-white/20 backdrop-blur-sm flex items-center justify-center active:scale-95 transition-all"
              >
                <div className="w-16 h-16 bg-white rounded-full"></div>
              </button>
            ) : (
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition-all ${isRecording ? "bg-rose-500/20" : "bg-white/20"}`}
              >
                <div
                  className={`transition-all duration-300 ${isRecording ? "w-8 h-8 bg-rose-500 rounded-lg" : "w-16 h-16 bg-rose-500 rounded-full"}`}
                ></div>
              </button>
            )}
          </div>
        </div>

        {cameraError && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-rose-100 text-rose-600 px-4 py-3 rounded-xl text-xs font-bold text-center max-w-[80%]">
            {cameraError}
            <button
              onClick={stopCamera}
              className="block w-full mt-2 text-rose-800 underline"
            >
              Close
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section>
      <div className="flex justify-between items-baseline mb-3">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
        {previewUrl && (
          <button
            onClick={() => {
              // Allow removing? Simple UI for now implies replacing
            }}
            className="text-[9px] font-bold text-slate-400 uppercase tracking-wider hover:text-indigo-600"
          >
            Replace
          </button>
        )}
      </div>

      <div className="relative w-full aspect-video rounded-3xl bg-white border-2 border-slate-100 overflow-hidden shadow-sm group hover:border-indigo-100 transition-all">
        {previewUrl ? (
          type === "photo" ? (
            <img
              src={previewUrl}
              alt="Evidence"
              className="w-full h-full object-cover"
            />
          ) : (
            <video
              src={previewUrl}
              controls
              className="w-full h-full object-cover bg-black"
            />
          )
        ) : (
          <div className="w-full h-full flex flex-col relative">
            <div className="flex-1 flex flex-col items-center justify-center gap-2 opacity-40">
              <i
                className={`fa-solid ${type === "photo" ? "fa-image" : "fa-film"} text-4xl text-slate-300`}
              ></i>
            </div>
          </div>
        )}

        {/* Overlay Buttons */}
        <div
          className={`absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-all flex items-center justify-center gap-4 ${!previewUrl ? "opacity-100" : "opacity-0 hover:opacity-100"}`}
        >
          <button
            type="button"
            onClick={startCamera}
            className="flex flex-col items-center justify-center w-24 h-24 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-2xl shadow-xl shadow-indigo-200 hover:scale-105 active:scale-95 transition-all"
          >
            <i className="fa-solid fa-camera text-2xl mb-1"></i>
            <span className="text-[9px] font-bold uppercase tracking-wider">
              Camera
            </span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center w-24 h-24 bg-white text-slate-600 rounded-2xl shadow-lg hover:text-indigo-600 hover:scale-105 active:scale-95 transition-all"
          >
            <i className="fa-solid fa-upload text-2xl mb-1"></i>
            <span className="text-[9px] font-bold uppercase tracking-wider">
              Upload
            </span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={type === "photo" ? "image/*" : "video/*"}
        onChange={handleFileUpload}
        className="hidden"
      />
    </section>
  );
};

export default EvidenceCapture;
