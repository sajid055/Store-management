"use client";

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import Galaxy from "@/components/Galaxy";
import { ThemeContext } from "@/app/providers/themeprovider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ForgotPasswordResponse {
  message?: string;
  error?: string;
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const validate = () => {
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");

    let hasError = false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;

    if (!email.trim()) {
      setEmailError("Email is required");
      hasError = true;
    } else if (!emailRegex.test(email)) {
      setEmailError("Enter a valid email address");
      hasError = true;
    }

    if (!password) {
      setPasswordError("New password is required");
      hasError = true;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      hasError = true;
    } else if (!specialCharRegex.test(password)) {
      setPasswordError("Password must contain a special character");
      hasError = true;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Confirm your new password");
      hasError = true;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      hasError = true;
    }

    return !hasError;
  };

  const handleResetPassword = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = (await res.json()) as ForgotPasswordResponse;

      if (!res.ok) {
        toast.error(data.error || "Failed to reset password");
        return;
      }

      toast.success("Password reset successful. Please login.");
      router.push("/login");
    } catch {
      toast.error("Server error, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-screen overflow-hidden px-4 ${
        theme === "dark" ? "bg-[#0a1330]" : "bg-[#f1f6ff]"
      }`}
    >
      <div className="absolute inset-0">
        <Galaxy
          className="h-full w-full"
          density={theme === "dark" ? 1.1 : 0.9}
          starSpeed={0.45}
          hueShift={theme === "dark" ? 205 : 200}
          glowIntensity={theme === "dark" ? 0.45 : 0.32}
          saturation={theme === "dark" ? 0.24 : 0.12}
          twinkleIntensity={theme === "dark" ? 0.45 : 0.28}
          rotationSpeed={theme === "dark" ? 0.07 : 0.05}
          mouseRepulsion
          repulsionStrength={theme === "dark" ? 2.4 : 1.8}
          transparent
        />
      </div>
      <div
        className={`absolute inset-0 ${
          theme === "dark"
            ? "bg-[radial-gradient(circle_at_top,rgba(20,54,130,0.35),rgba(10,19,48,0.88)_55%,rgba(7,12,30,0.96))]"
            : "bg-[radial-gradient(circle_at_top,rgba(90,140,255,0.22),rgba(241,246,255,0.8)_55%,rgba(233,241,255,0.95))]"
        }`}
      />

      <div className="relative z-10 flex min-h-screen items-center justify-center">
        <div
          className={`w-full max-w-md rounded-2xl p-8 shadow-xl backdrop-blur-[2px] ${
            theme === "dark"
              ? "border border-slate-700/80 bg-[#1e293b]/90"
              : "border border-slate-200 bg-white/90"
          }`}
        >
          <h2 className="text-center text-3xl font-bold text-white">Reset Password</h2>
          <p className="mt-1 text-center text-sm text-gray-400">
            Enter your email and set a new password
          </p>

          <div className="mt-6 space-y-5">
            <div className="space-y-1">
              <Label className="text-gray-300">Email</Label>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                }}
                className={`focus:border-blue-500 ${
                  theme === "dark"
                    ? "border-gray-700 bg-[#0f172a] text-white placeholder:text-gray-500"
                    : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                }`}
              />
              {emailError && <p className="text-xs text-red-400">{emailError}</p>}
            </div>

            <div className="relative space-y-1">
              <Label className="text-gray-300">New Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 8 chars & 1 special character"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  className={`pr-10 focus:border-blue-500 ${
                    theme === "dark"
                      ? "border-gray-700 bg-[#0f172a] text-white placeholder:text-gray-500"
                      : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                {password && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                )}
              </div>
              {passwordError && <p className="text-xs text-red-400">{passwordError}</p>}
            </div>

            <div className="relative space-y-1">
              <Label className="text-gray-300">Confirm Password</Label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (confirmPasswordError) setConfirmPasswordError("");
                  }}
                  className={`pr-10 focus:border-blue-500 ${
                    theme === "dark"
                      ? "border-gray-700 bg-[#0f172a] text-white placeholder:text-gray-500"
                      : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                  }`}
                />
                {confirmPassword && (
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                )}
              </div>
              {confirmPasswordError && (
                <p className="text-xs text-red-400">{confirmPasswordError}</p>
              )}
            </div>

            <Button
              onClick={handleResetPassword}
              disabled={loading}
              className="w-full cursor-pointer bg-blue-500 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Updating..." : "Reset Password"}
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-gray-400">
            Back to{" "}
            <a href="/login" className="text-blue-400 hover:underline">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
