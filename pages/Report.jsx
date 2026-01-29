import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { DEPARTMENTS } from "../constants";
import { analyzeReport } from "../services/geminiService";
import EvidenceCapture from "../components/EvidenceCapture";

const ReportPage = ({ onReportAdded, onNavigate }) => {
  const [selectedDept, setSelectedDept] = useState(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          address: "Current Location",
        }),
      (err) => setError(`Location access denied: ${err.message}`),
    );
  };

  const handleCapture = (file, type) => {
    // Create a local preview URL
    const url = URL.createObjectURL(file);
    if (type === "photo") {
      setPhotoFile(file);
      setPhotoPreview(url);
    } else {
      setVideoFile(file);
      setVideoPreview(url);
    }
  };

  /**
   * Resilient file upload helper.
   * Attempts to upload to Supabase Storage. If the bucket is missing or an error occurs,
   * it falls back to a Data URL (Base64) so the app remains functional.
   */
  const uploadFile = async (file) => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("reports")
        .upload(filePath, file);

      if (uploadError) {
        console.warn(
          "Supabase Storage error (Falling back to Base64):",
          uploadError.message,
        );
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        });
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("reports").getPublicUrl(filePath);

      return publicUrl;
    } catch (err) {
      console.warn("Unexpected storage error, falling back to Base64:", err);
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDept || !description || !location || !photoFile) {
      setError(
        "Missing required fields: Department, Description, Location, and Photo Evidence.",
      );
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Execute AI Analysis and File Uploads in parallel to speed up submission
      const [aiAnalysis, photoUrl, videoUrl] = await Promise.all([
        analyzeReport(description, selectedDept),
        uploadFile(photoFile),
        videoFile ? uploadFile(videoFile) : Promise.resolve(null),
      ]);

      // 4. Save report data to Database
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { error: dbError } = await supabase.from("reports").insert({
        user_id: user.id,
        user_name: user.user_metadata.full_name,
        user_phone: user.user_metadata.phone_number,
        user_avatar: user.user_metadata.avatar_url,
        department: selectedDept,
        description,
        location,
        photo_url: photoUrl,
        video_url: videoUrl,
        ai_summary: aiAnalysis.summary,
        ai_severity: aiAnalysis.severity,
        ai_priority: aiAnalysis.priority,
        status: "PENDING",
        upvotes: 0,
      });

      if (dbError) {
        // Postgres error code 42P01 means "relation does not exist" (table missing)
        if (dbError.code === "42P01") {
          throw new Error(
            'Database Error: The "reports" table does not exist in your Supabase project. Please ensure your database schema is set up.',
          );
        }
        throw dbError;
      }

      onReportAdded();
      onNavigate("FEED");
    } catch (err) {
      console.error("Submission failed:", err);
      setError(
        err.message || "An unexpected error occurred during submission.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-slate-50 min-h-full pb-32">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-slate-800">Report Issue</h2>
        <p className="text-slate-500 font-medium">
          Your report will be shared with the community.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Department Grid */}
        <section>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 block">
            Category
          </label>
          <div className="grid grid-cols-2 gap-3 md:gap-6">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.key}
                type="button"
                onClick={() => setSelectedDept(dept.key)}
                className={`p-4 md:py-8 md:px-6 rounded-2xl border-2 flex flex-col items-center transition-all ${selectedDept === dept.key ? `border-transparent ${dept.bgColor} ${dept.color} shadow-lg shadow-indigo-100` : "bg-white text-slate-400 border-white"}`}
              >
                <i
                  className={`${dept.icon} text-lg md:text-3xl mb-1 md:mb-3`}
                ></i>
                <span className="text-[9px] md:text-xs font-black uppercase">
                  {dept.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Description */}
        <section>
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 block">
            Problem Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-5 rounded-2xl bg-white border-2 border-transparent focus:border-indigo-500 outline-none font-medium min-h-[120px] shadow-sm transition-all"
            placeholder="Tell us what's happening..."
          />
        </section>

        {/* Media & Location */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <EvidenceCapture
              label="Photo Evidence"
              type="photo"
              required
              onCapture={(f) => handleCapture(f, "photo")}
              previewUrl={photoPreview}
            />
            <EvidenceCapture
              label="Video Evidence"
              type="video"
              onCapture={(f) => handleCapture(f, "video")}
              previewUrl={videoPreview}
            />
          </div>
        </div>

        <section className="flex justify-center">
          <button
            type="button"
            onClick={handleGetLocation}
            className={`w-full md:w-auto md:min-w-[200px] md:px-10 p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 ${location ? "bg-emerald-100 text-emerald-700 border-emerald-200 shadow-lg shadow-emerald-100" : "bg-white border-white text-slate-500 shadow-sm"}`}
          >
            <i
              className={`fa-solid ${location ? "fa-circle-check" : "fa-location-crosshairs"} text-lg`}
            ></i>
            <span className="font-bold text-sm uppercase tracking-wider">
              {location ? "Location Captured" : "Tag Location"}
            </span>
          </button>
        </section>

        {error && (
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl text-amber-700 text-xs font-bold leading-relaxed shadow-inner">
            <div className="flex items-center gap-2 mb-1">
              <i className="fa-solid fa-circle-info text-lg"></i>
              <span className="uppercase tracking-widest">
                Configuration Note
              </span>
            </div>
            {error}
            <p className="mt-2 text-[10px] font-medium opacity-80">
              Note: We've enabled a fallback mode to keep you moving. For best
              performance and permanent storage, please create a public bucket
              named <code className="bg-amber-100 px-1 rounded">reports</code>{" "}
              in your Supabase project.
            </p>
          </div>
        )}

        <div className="flex justify-center mt-6">
          <button
            disabled={submitting}
            type="submit"
            className="w-full md:w-auto md:min-w-[300px] md:px-12 py-5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 disabled:opacity-50 active:scale-[0.98] transition-all"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-3">
                <i className="fa-solid fa-circle-notch fa-spin text-xl"></i>
                Broadcasting Report...
              </span>
            ) : (
              "Submit Community Report"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportPage;
