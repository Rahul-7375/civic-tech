import React, { useState } from "react";
import { supabase } from "../lib/supabase";

const Auth = ({ initialMode }) => {
  const [mode, setMode] = useState(initialMode);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "CITIZEN",
    department: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "SIGNUP") {
        if (
          !formData.name ||
          !formData.email ||
          !formData.phone ||
          !formData.password
        ) {
          throw new Error("All fields are required");
        }
        if (formData.role === "OFFICIAL" && !formData.department) {
          throw new Error("Please select a department");
        }
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords mismatch");
        }

        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.name,
              phone_number: formData.phone,
              avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.email}`,
              role: formData.role,
              department:
                formData.role === "OFFICIAL" ? formData.department : null,
            },
          },
        });
        if (error) throw error;

        // If email confirmation is disabled, we get a session immediately
        if (!data.session) {
          alert("Check your email for confirmation!");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (error) throw error;
      }
    } catch (err) {
      if (
        err.message &&
        err.message.includes("Error sending confirmation email")
      ) {
        setError(
          <span>
            <strong>SMTP Configuration Error:</strong> Supabase could not send
            the email.
            <br />
            <br />
            Please go to Supabase Dashboard &rarr; Authentication &rarr;
            Providers &rarr; Email and <strong>
              Disable "Confirm email"
            </strong>{" "}
            to bypass this.
          </span>,
        );
      } else if (
        err.message &&
        err.message.includes("Email signups are disabled")
      ) {
        setError(
          <span>
            <strong>Configuration Error:</strong> Email signups are turned off.
            <br />
            <br />
            Go to <strong>
              Authentication &rarr; Providers &rarr; Email
            </strong>{" "}
            and ensure <strong>Enable Email</strong> is turned ON.
          </span>,
        );
      } else if (err.message && err.message.includes("Signups not allowed")) {
        setError(
          <span>
            <strong>Configuration Error:</strong> Public signups are disabled.
            <br />
            <br />
            Go to <strong>Authentication &rarr; User Signups</strong> and ensure{" "}
            <strong>Allow new users to sign up</strong> is turned ON.
          </span>,
        );
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row w-full bg-slate-50 relative overflow-hidden">
      {/* Left Panel - Branding (Desktop) / Header (Mobile) */}
      <div className="lg:w-5/12 w-full lg:h-screen relative bg-gradient-to-br from-indigo-50 to-white overflow-hidden flex flex-col items-center justify-center p-8 lg:p-20 text-center lg:text-left shadow-2xl z-20">
        <div className="absolute top-[-10%] right-[-20%] w-64 h-64 bg-indigo-400/20 blur-[100px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-20%] w-64 h-64 bg-emerald-400/20 blur-[100px] rounded-full"></div>

        <div className="relative z-10 flex flex-col items-center lg:items-start w-full max-w-md">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl flex items-center justify-center text-white text-4xl mb-6 shadow-2xl shadow-indigo-200 rotate-12 transition-transform hover:rotate-0">
            <i className="fa-solid fa-bolt-lightning"></i>
          </div>
          <h1 className="text-4xl lg:text-6xl font-black text-slate-900 tracking-tighter mb-4">
            CIVIC <span className="text-indigo-600">TECH</span>
          </h1>
          <p className="text-slate-500 text-sm lg:text-base font-bold uppercase tracking-widest leading-relaxed">
            The Pulse of Your City
          </p>
          <p className="hidden lg:block text-slate-400 mt-8 text-lg leading-relaxed">
            Connect with your local government, report issues instantly, and
            make your community a better place to live.
          </p>
        </div>
      </div>

      {/* Right Panel - Form Area */}
      <div className="lg:w-7/12 w-full flex-1 flex flex-col items-center justify-center p-6 lg:p-24 relative bg-white lg:bg-transparent">
        <div className="w-full max-w-md">
          {/* Mode Switcher */}
          <div className="bg-slate-100 p-2 rounded-[2rem] border border-slate-200 mb-8 flex gap-2">
            <button
              onClick={() => setMode("LOGIN")}
              className={`flex-1 py-4 text-xs font-black uppercase tracking-widest rounded-3xl transition-all ${mode === "LOGIN" ? "bg-white text-indigo-600 shadow-md" : "text-slate-400 hover:text-slate-600"}`}
            >
              Login
            </button>
            <button
              onClick={() => setMode("SIGNUP")}
              className={`flex-1 py-4 text-xs font-black uppercase tracking-widest rounded-3xl transition-all ${mode === "SIGNUP" ? "bg-white text-indigo-600 shadow-md" : "text-slate-400 hover:text-slate-600"}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "SIGNUP" && (
              <div className="space-y-4">
                {/* Official Toggle */}
                <div className="flex items-center gap-3 bg-indigo-50 p-4 rounded-2xl border border-indigo-100 transition-colors hover:border-indigo-200">
                  <input
                    type="checkbox"
                    id="isOfficial"
                    checked={formData.role === "OFFICIAL"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.checked ? "OFFICIAL" : "CITIZEN",
                      })
                    }
                    className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                  />
                  <label
                    htmlFor="isOfficial"
                    className="text-xs font-bold uppercase tracking-wider text-indigo-800 cursor-pointer select-none flex-1"
                  >
                    Register as Department Official
                  </label>
                </div>

                {formData.role === "OFFICIAL" && (
                  <select
                    name="department"
                    value={formData.department || ""}
                    onChange={handleInputChange}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 outline-none font-bold text-sm text-slate-600 appearance-none transition-all focus:bg-white"
                    required
                  >
                    <option value="" disabled>
                      Select Department
                    </option>
                    <option value="ROADWAY">Roadway</option>
                    <option value="ELECTRICITY">Electricity</option>
                    <option value="MUNICIPALITY">Municipality</option>
                    <option value="ANIMAL_RESCUE">Animal Rescue</option>
                    <option value="OTHER">Other</option>
                  </select>
                )}

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-400 outline-none font-bold text-sm transition-all focus:bg-white placeholder:text-slate-400"
                  placeholder="Full Name"
                />
              </div>
            )}

            {mode === "SIGNUP" && (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-400 outline-none font-bold text-sm transition-all focus:bg-white placeholder:text-slate-400"
                placeholder="Phone Number"
              />
            )}

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-400 outline-none font-bold text-sm transition-all focus:bg-white placeholder:text-slate-400"
              placeholder="Email Address"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-400 outline-none font-bold text-sm transition-all focus:bg-white placeholder:text-slate-400"
                placeholder="Password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
              >
                <i
                  className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                ></i>
              </button>
            </div>

            {mode === "SIGNUP" && (
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-400 outline-none font-bold text-sm transition-all focus:bg-white placeholder:text-slate-400"
                  placeholder="Confirm Password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <i
                    className={`fa-solid ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}
                  ></i>
                </button>
              </div>
            )}

            {error && (
              <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl">
                <p className="text-rose-600 text-xs font-bold leading-relaxed text-center">
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 mt-6 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-black uppercase tracking-[0.2em] rounded-[2rem] shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? (
                <i className="fa-solid fa-spinner fa-spin mr-2"></i>
              ) : mode === "LOGIN" ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={async () => {
                setLoading(true);
                setError("");
                const { error } = await supabase.auth.signInAnonymously();
                if (error) {
                  if (
                    error.message.includes("Anonymous sign-ins are disabled")
                  ) {
                    setError(
                      <span>
                        <strong>Configuration Error:</strong> Anonymous login is
                        disabled.
                        <br />
                        <br />
                        Go to{" "}
                        <strong>
                          Authentication &rarr; Providers &rarr; Anonymous
                        </strong>{" "}
                        and turn it <strong>ON</strong>.
                      </span>,
                    );
                  } else {
                    setError(error.message);
                  }
                  setLoading(false);
                }
              }}
              className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <span>Skip for now</span>
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
