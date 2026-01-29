import React from "react";

const Profile = ({ user, onLogout }) => {
  const metadata = user.user_metadata || {};
  const name = metadata.full_name || "Citizen User";
  const email = user.email;
  const phone = metadata.phone_number || "No phone provided";
  const avatar =
    metadata.avatar_url ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`;

  return (
    <div className="flex flex-col">
      <div className="bg-gradient-to-b from-blue-600 to-blue-800 p-8 pb-12 flex flex-col items-center">
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full border-4 border-white/30 shadow-2xl bg-white/20 flex items-center justify-center text-white">
            <i className="fa-solid fa-user text-4xl"></i>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white">{name}</h2>
        <p className="text-blue-100 text-sm">{email}</p>
      </div>

      <div className="p-6 space-y-6">
        <section>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
            Contact Information
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                <i className="fa-solid fa-phone"></i>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone Number</p>
                <p className="text-sm font-bold text-slate-800">{phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                <i className="fa-solid fa-envelope"></i>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email Address</p>
                <p className="text-sm font-bold text-slate-800">{email}</p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
            System
          </h3>
          <div className="space-y-2">
            <button className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-gear text-slate-400"></i>
                <span className="text-sm font-semibold text-slate-700">
                  Settings
                </span>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
            </button>
            <button className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-shield-halved text-slate-400"></i>
                <span className="text-sm font-semibold text-slate-700">
                  Privacy Policy
                </span>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
            </button>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-rose-50 text-rose-600 transition-colors"
            >
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-right-from-bracket"></i>
                <span className="text-sm font-bold">Log Out</span>
              </div>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
