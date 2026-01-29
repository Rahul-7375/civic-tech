import React, { useState } from "react";
import { DEPARTMENTS } from "../constants";

const ReportCard = ({
  report,
  currentUserId,
  onDeleteReport,
  isOfficial = false,
  onResolve,
}) => {
  const [upvoted, setUpvoted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const dept = DEPARTMENTS.find((d) => d.key === report.department);

  const handleShare = async () => {
    const shareData = {
      title: `Civic Tech Report: ${report.department}`,
      text: report.description,
      url: window.location.href, // Or specific report URL if routing exists
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      user: "You",
      text: newComment,
      timestamp: new Date(),
    };

    setComments([...comments, comment]);
    setNewComment("");
  };

  const formatTime = (ts) => {
    const time = new Date(ts).getTime();
    const diff = Date.now() - time;
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(time).toLocaleDateString();
  };

  return (
    <div className="mx-4 md:mx-0 my-6 md:my-0 bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200/50 border border-white transition-all hover:shadow-indigo-100/50 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-5 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-0.5 rounded-full bg-gradient-to-tr ${dept?.gradient || "from-slate-400 to-slate-500"}`}
          >
            <div className="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center bg-slate-100 text-slate-400">
              <i className="fa-solid fa-user"></i>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-black text-sm text-slate-800">
                {report.user_name}
              </p>
              {currentUserId === report.user_id && (
                <span className="text-[8px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 uppercase tracking-widest border border-indigo-100">
                  YOU
                </span>
              )}
            </div>
            <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-wider">
              <i className="fa-solid fa-location-dot text-rose-500"></i>{" "}
              {report.location?.address || "Unknown Area"}
            </p>
          </div>
        </div>
        {currentUserId === report.user_id && (
          <button
            onClick={() => {
              if (window.confirm("Delete this report?"))
                onDeleteReport(report.id);
            }}
            className="w-10 h-10 flex items-center justify-center text-rose-400 hover:text-white hover:bg-rose-500 rounded-full transition-all"
          >
            <i className="fa-solid fa-trash"></i>
          </button>
        )}
      </div>

      {/* Media Content */}
      <div className="relative group">
        {report.video_url ? (
          <video
            src={report.video_url}
            className="w-full aspect-video object-cover"
            controls
            poster={report.photo_url}
          />
        ) : (
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={report.photo_url}
              alt="Evidence"
              className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-[2s]"
            />
          </div>
        )}

        {/* Department Badge */}
        <div className="absolute top-4 right-4 px-4 py-2 rounded-2xl glass border border-white/40 flex items-center gap-2 shadow-2xl">
          <i className={`${dept?.icon} ${dept?.color} text-lg`}></i>
          <span
            className={`text-[10px] font-black uppercase tracking-widest ${dept?.color}`}
          >
            {dept?.label}
          </span>
        </div>

        {/* AI Severity Indicator */}
        {report.ai_severity && (
          <div className="absolute top-4 left-4 px-3 py-2 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/20 flex items-center gap-2 shadow-xl">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <div
                  key={s}
                  className={`w-1.5 h-3 rounded-full ${s <= report.ai_severity ? "bg-amber-400" : "bg-slate-700"}`}
                ></div>
              ))}
            </div>
            <span className="text-[8px] font-black text-white uppercase tracking-tighter">
              AI SEVERITY
            </span>
          </div>
        )}
      </div>

      {/* Feed Content */}
      <div className="p-6">
        <div className="flex items-center gap-8 mb-6">
          <button
            onClick={() => setUpvoted(!upvoted)}
            className={`flex items-center gap-2.5 transition-all ${upvoted ? "text-rose-500 scale-110" : "text-slate-400 hover:text-rose-500"}`}
          >
            <i
              className={`fa-${upvoted ? "solid" : "regular"} fa-heart text-2xl`}
            ></i>
            <span className="font-black text-base">
              {(report.upvotes || 0) + (upvoted ? 1 : 0)}
            </span>
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-2.5 transition-all ${showComments ? "text-indigo-500 scale-110" : "text-slate-400 hover:text-indigo-500 hover:rotate-12"}`}
          >
            <i className="fa-regular fa-comment text-2xl"></i>
            <span className="font-black text-base">{comments.length}</span>
          </button>
          <button
            onClick={handleShare}
            className="text-slate-400 hover:text-emerald-500 transition-all ml-auto hover:scale-110 active:scale-95"
          >
            <i className="fa-solid fa-share-nodes text-2xl"></i>
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-slate-700 leading-relaxed">
            <span className="font-black text-slate-900 mr-2">
              {report.user_name}
            </span>
            {report.description}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50">
            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
              {formatTime(report.created_at)} • {report.status}
            </p>
            {report.ai_priority && (
              <span
                className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                  report.ai_priority === "Critical"
                    ? "bg-rose-100 text-rose-600"
                    : report.ai_priority === "High"
                      ? "bg-orange-100 text-orange-600"
                      : "bg-slate-100 text-slate-500"
                }`}
              >
                {report.ai_priority}
              </span>
            )}
          </div>

          {/* Official View: Contact & Location Details */}
          {isOfficial && (
            <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-phone text-indigo-500"></i>
                  <span className="text-xs font-bold text-slate-700">
                    {report.user_phone || "No Phone Provided"}
                  </span>
                </div>
                <a
                  href={`tel:${report.user_phone}`}
                  className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-wider text-indigo-600 hover:bg-indigo-50"
                >
                  Call
                </a>
              </div>
              {report.location && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                  <i className="fa-solid fa-map-pin text-rose-500"></i>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Exact Coordinates
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-700">
                      {report.location.latitude?.toFixed(6)},{" "}
                      {report.location.longitude?.toFixed(6)}
                    </span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${report.location.latitude},${report.location.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-wider text-rose-500 hover:bg-rose-50"
                  ></a>
                </div>
              )}
              {report.status !== "RESOLVED" && onResolve && (
                <button
                  onClick={() => onResolve(report)}
                  className="w-full mt-2 py-3 bg-emerald-100 hover:bg-emerald-200 active:bg-emerald-300 text-emerald-700 rounded-xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-check-circle"></i>
                  Mark as Solved
                </button>
              )}
            </div>
          )}

          {/* Comments Section */}
          {showComments && (
            <div className="mt-6 pt-6 border-t border-slate-100 animate-in fade-in slide-in-from-top-4 duration-300">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">
                Discussion
              </h4>

              {/* Comment List */}
              <div className="space-y-4 mb-6">
                {comments.length === 0 ? (
                  <p className="text-sm text-slate-400 italic text-center py-4">
                    No comments yet. Start the conversation!
                  </p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-white shadow-sm flex-shrink-0">
                        <i className="fa-solid fa-user text-xs"></i>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-2xl rounded-tl-none border border-slate-100 flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black text-slate-700">
                            {c.user}
                          </span>
                          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">
                            Just now
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium">
                          {c.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="relative">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add to the discussion..."
                  className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-indigo-500 focus:bg-white transition-all placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg disabled:opacity-50 disabled:bg-slate-300 transition-all hover:scale-105 active:scale-95"
                >
                  <i className="fa-solid fa-paper-plane text-xs"></i>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
