"use client";

import { useState, useContext } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import Galaxy from "@/components/Galaxy";
import { ThemeContext } from "@/app/providers/themeprovider";

export default function SignupPage() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // field-level UI errors
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const handleSignup = async () => {
    setNameError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");

    let hasError = false;

    // Name validation
    if (!name) {
      setNameError("Name is required");
      hasError = true;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required");
      hasError = true;
    } else if (!emailRegex.test(email)) {
      setEmailError("Enter a valid email address");
      hasError = true;
    }

    // Password validation
    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      hasError = true;
    } else if (!specialCharRegex.test(password)) {
      setPasswordError("Password must contain a special character");
      hasError = true;
    }

    // Confirm password
    if (!confirmPassword) {
      setConfirmPasswordError("Confirm your password");
      hasError = true;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      hasError = true;
    }

    if (hasError) return;

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Signup failed");
        return;
      }

      toast.success("Account created successfully");
      router.push("/login");
    } catch {
      toast.error("Server error, please try again");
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
          density={theme === "dark" ? 1.15 : 0.95}
          starSpeed={0.45}
          hueShift={theme === "dark" ? 190 : 200}
          glowIntensity={theme === "dark" ? 0.45 : 0.32}
          saturation={theme === "dark" ? 0.3 : 0.12}
          twinkleIntensity={theme === "dark" ? 0.5 : 0.3}
          rotationSpeed={theme === "dark" ? 0.075 : 0.055}
          mouseRepulsion
          repulsionStrength={theme === "dark" ? 2.4 : 1.8}
          transparent
        />
      </div>
      <div
        className={`absolute inset-0 ${
          theme === "dark"
            ? "bg-[radial-gradient(circle_at_top,rgba(24,64,148,0.32),rgba(10,19,48,0.88)_55%,rgba(7,12,30,0.96))]"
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
        <h2 className="text-3xl font-bold text-center text-white">
          Create Account
        </h2>
        <p className="text-center text-sm text-gray-400 mt-1">
          Sign up to get started
        </p>

        <div className="mt-6 space-y-5">
          {/* Name */}
          <div className="space-y-1">
            <Label className="text-gray-300">Name</Label>
            <Input
              placeholder="Enter your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError("");
              }}
              className={`focus:border-blue-500 ${
                theme === "dark"
                  ? "border-gray-700 bg-[#0f172a] text-white placeholder:text-gray-500"
                  : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
              }`}
            />
            {nameError && <p className="text-xs text-red-400">{nameError}</p>}
          </div>

          {/* Email */}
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

          {/* Password */}
          <div className="space-y-1 relative">
            <Label className="text-gray-300">Password</Label>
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

          {/* Confirm Password */}
          <div className="space-y-1 relative">
            <Label className="text-gray-300">Confirm Password</Label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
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
            onClick={handleSignup}
            className="w-full bg-blue-500 hover:bg-blue-600 transition cursor-pointer"
          >
            Signup
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <a href="/login" className="text-blue-400 hover:underline">
            Login
          </a>
        </p>
      </div>
      </div>
    </div>
  );
}
