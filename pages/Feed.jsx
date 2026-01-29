import React from "react";
import ReportCard from "../components/ReportCard";

const Feed = ({ reports, currentUserId, onDeleteReport }) => {
  return (
    <div className="bg-slate-50 min-h-full p-0 md:p-6">
      <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 max-w-7xl mx-auto">
        {reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-10 text-center col-span-full">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
              <i className="fa-solid fa-inbox text-4xl"></i>
            </div>
            <h3 className="text-xl font-bold text-slate-700">No Reports Yet</h3>
            <p className="text-slate-500 mt-2">
              Be the first one to report an issue in your community!
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="h-full">
              <ReportCard
                report={report}
                currentUserId={currentUserId}
                onDeleteReport={onDeleteReport}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;
