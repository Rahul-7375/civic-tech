import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import Feed from "./pages/Feed";
import ReportPage from "./pages/Report";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import Navigation from "./components/Navigation";
import DepartmentDashboard from "./pages/DepartmentDashboard";

const App = () => {
  const [currentPage, setCurrentPage] = useState("LOGIN");
  const [session, setSession] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        if (session) setCurrentPage("FEED");
        setLoading(false);
      })
      .catch((err) => {
        console.error("Supabase session check failed:", err);
        // Even if it fails, stop loading so user sees something (e.g. login)
        setLoading(false);
      });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        setCurrentPage("FEED");
      } else {
        setCurrentPage("LOGIN");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchReports();
    }
  }, [session]);

  const fetchReports = async () => {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error("Error fetching reports:", error);
    else setReports(data || []);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleDeleteReport = async (id) => {
    // Confirmation is handled in ReportCard component
    const { error } = await supabase.from("reports").delete().eq("id", id);
    if (!error) {
      setReports((prev) => prev.filter((r) => r.id !== id));
    } else {
      console.error("Error deleting report:", error);
      alert("Could not delete report.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <i className="fa-solid fa-spinner fa-spin text-4xl text-indigo-600"></i>
      </div>
    );
  }

  const renderPage = () => {
    if (!session) {
      return (
        <Auth initialMode={currentPage === "LOGIN" ? "LOGIN" : "SIGNUP"} />
      );
    }

    const { user } = session;
    const isOfficial = user.user_metadata.role === "OFFICIAL";

    // If Official, default to their dashboard unless they are on Profile
    if (isOfficial) {
      if (currentPage === "PROFILE")
        return <Profile user={user} onLogout={handleLogout} />;
      // Officials see their dashboard instead of the feed
      return (
        <DepartmentDashboard
          reports={reports}
          user={user}
          onLogout={handleLogout}
          onDeleteReport={handleDeleteReport}
          onReportUpdated={fetchReports}
        />
      );
    }

    switch (currentPage) {
      case "FEED":
        return (
          <Feed
            reports={reports.filter((r) => r.status !== "RESOLVED")}
            currentUserId={user.id}
            onDeleteReport={handleDeleteReport}
          />
        );
      case "REPORT":
        return (
          <ReportPage
            onReportAdded={fetchReports}
            onNavigate={setCurrentPage}
          />
        );
      case "PROFILE":
        return <Profile user={user} onLogout={handleLogout} />;
      default:
        return (
          <Feed
            reports={reports.filter((r) => r.status !== "RESOLVED")}
            currentUserId={user.id}
            onDeleteReport={handleDeleteReport}
          />
        );
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-white/60 backdrop-blur-xl relative overflow-hidden">
      {session && (
        <header className="fixed top-0 left-0 w-full z-50 glass border-b border-white/30 px-5 py-4 flex justify-between items-center transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 rotate-3">
              <i className="fa-solid fa-bolt-lightning text-lg"></i>
            </div>
            <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-700 via-blue-600 to-violet-600 bg-clip-text text-transparent">
              CIVIC TECH
            </h1>
          </div>
          <button
            onClick={() => setCurrentPage("REPORT")}
            className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-400 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-200 active:scale-90 transition-all hover:rotate-90"
          >
            <i className="fa-solid fa-plus text-lg"></i>
          </button>
        </header>
      )}

      <main
        className={`flex-1 overflow-y-auto ${!session ? "flex items-center" : "pt-24 pb-24"}`}
      >
        {renderPage()}
      </main>

      {session && (
        <Navigation activePage={currentPage} onNavigate={setCurrentPage} />
      )}
    </div>
  );
};

export default App;
