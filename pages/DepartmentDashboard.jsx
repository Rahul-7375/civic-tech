import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import ReportCard from "../components/ReportCard";
import EvidenceCapture from "../components/EvidenceCapture";

const DepartmentDashboard = ({
  reports,
  user,
  onLogout,
  onDeleteReport,
  onReportUpdated,
}) => {
  const [resolvingReport, setResolvingReport] = useState(null);
  const [resolutionImage, setResolutionImage] = useState(null);
  const [resolutionPreview, setResolutionPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Local state to track optimistically resolved reports to ensure instant UI update
  const [resolvedIds, setResolvedIds] = useState([]);

  const departmentReports = reports.filter(
    (r) =>
      (r.department === user.user_metadata.department ||
        r.department === "OTHER") &&
      r.status !== "RESOLVED" &&
      !resolvedIds.includes(r.id),
  );

  const activeCount = departmentReports.length;
  const resolvedCount = reports.filter(
    (r) =>
      (r.department === user.user_metadata.department ||
        r.department === "OTHER") &&
      (r.status === "RESOLVED" || resolvedIds.includes(r.id)),
  ).length;

  const handleCapture = (file) => {
    setResolutionImage(file);
    setResolutionPreview(URL.createObjectURL(file));
  };

  const submitResolution = async () => {
    if (!resolvingReport || !resolutionImage) return;

    setIsSubmitting(true);
    try {
      // 1. Upload Resolution Image
      const fileExt = resolutionImage.name.split(".").pop();
      const fileName = `resolution-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      let imageUrl = null;

      // Try uploading to 'reports' bucket (using fallback logic similar to Report.jsx)
      const { error: uploadError } = await supabase.storage
        .from("reports")
        .upload(filePath, resolutionImage);

      if (uploadError) {
        console.warn("Upload failed, falling back to base64", uploadError);
        // Fallback to base64 if upload fails (resilience)
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(resolutionImage);
        });
      } else {
        const {
          data: { publicUrl },
        } = supabase.storage.from("reports").getPublicUrl(filePath);
        imageUrl = publicUrl;
      }

      // 2. Update Report Status
      const { error: dbError } = await supabase
        .from("reports")
        .update({
          status: "RESOLVED",
          resolved_at: new Date(),
          resolution_image_url: imageUrl,
        })
        .eq("id", resolvingReport.id);

      if (dbError) throw dbError;

      // 3. Cleanup and Update Local State Optimistically
      setResolvedIds((prev) => [...prev, resolvingReport.id]);
      setIsSubmitting(false);
      setResolvingReport(null);
      setResolutionImage(null);
      setResolutionPreview(null);

      alert("Report marked as resolved!");

      // Refresh global data in background
      setTimeout(() => {
        if (onReportUpdated) onReportUpdated();
      }, 500);
    } catch (err) {
      console.error("Resolution failed:", err);
      setIsSubmitting(false);

      if (err.code === "42703" || err.message?.includes("schema cache")) {
        alert(
          "Database Error: The 'reports' table is missing required columns. Please run the migration script and then reload the schema cache from the Supabase dashboard (Settings -> API -> Reload Schema Cache).",
        );
      } else {
        alert(`Failed to resolve report: ${err.message}`);
      }
    }
  };

  return (
    <div className="flex flex-col bg-slate-50 min-h-screen pb-24">
      {/* Header */}
      <div className="bg-white px-6 py-6 border-b border-slate-200 sticky top-0 z-40 shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Official Dashboard
          </h2>
          <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mt-1">
            {user.user_metadata.department} Department
          </p>
        </div>
        <button
          onClick={onLogout}
          className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
        >
          <i className="fa-solid fa-power-off"></i>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 p-6 bg-white border-b border-slate-200">
        <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
          <span className="block text-2xl font-black text-indigo-600">
            {activeCount}
          </span>
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
            Active Cases
          </span>
        </div>
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
          <span className="block text-2xl font-black text-emerald-600">
            {resolvedCount}
          </span>
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
            Resolved
          </span>
        </div>
      </div>

      {/* Reports List */}
      <div className="flex-1 p-0 md:p-6">
        <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 max-w-7xl mx-auto">
          {departmentReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-10 text-center text-slate-400 col-span-full">
              <i className="fa-solid fa-clipboard-check text-4xl mb-4 opacity-50"></i>
              <p className="font-bold text-sm">All caught up!</p>
              <p className="text-xs opacity-75 mt-1">
                No pending reports for your department.
              </p>
            </div>
          ) : (
            departmentReports.map((report) => (
              <div key={report.id} className="h-full">
                <ReportCard
                  report={report}
                  currentUserId={user.id}
                  onDeleteReport={onDeleteReport}
                  isOfficial={true}
                  onResolve={setResolvingReport}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Resolution Modal */}
      {resolvingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-black text-slate-800">
                Mark Issue as Solved
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Upload a photo proof to close this ticket permanently.
              </p>
            </div>

            <EvidenceCapture
              label="Resolution Proof (Required)"
              type="photo"
              required
              onCapture={handleCapture}
              previewUrl={resolutionPreview}
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={isSubmitting}
                onClick={() => setResolvingReport(null)}
                className="py-4 bg-slate-100 text-slate-500 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                disabled={!resolutionImage || isSubmitting}
                onClick={submitResolution}
                className="py-4 bg-emerald-100 text-emerald-700 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-emerald-200 shadow-lg shadow-emerald-100 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <i className="fa-solid fa-circle-notch fa-spin"></i>
                ) : (
                  <>
                    <i className="fa-solid fa-check"></i> Confirm
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentDashboard;
