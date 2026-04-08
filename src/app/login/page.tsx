// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Eye, EyeOff } from "lucide-react";

// export default function LoginPage() {
//   const router = useRouter();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(false);

//   const [emailError, setEmailError] = useState("");
//   const [passwordError, setPasswordError] = useState("");

//   const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

//   const handleLogin = async () => {
//     setEmailError("");
//     setPasswordError("");

//     let hasError = false;

//     if (!email) {
//       setEmailError("Email is required");
//       hasError = true;
//     } else if (!isValidEmail(email)) {
//       setEmailError("Enter a valid email address");
//       hasError = true;
//     }

//     if (!password) {
//       setPasswordError("Password is required");
//       hasError = true;
//     }

//     if (hasError) return;

//     try {
//       const res = await fetch("/api/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password, rememberMe }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         toast.error(data.error || "Invalid email or password");
//         return;
//       }

//       toast.success("Login successful");
//       router.push("/home");
//     } catch {
//       toast.error("Server error, please try again");
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#0f172a] px-4">
//       <div className="w-full max-w-md rounded-2xl bg-[#1e293b] p-8 shadow-xl border border-slate-700">
//         <h2 className="text-3xl font-bold text-center text-white">
//           Welcome Back
//         </h2>
//         <p className="text-center text-sm text-gray-400 mt-1">
//           Login to your dashboard
//         </p>

//         <div className="mt-6 space-y-5">
//           {/* Email */}
//           <div className="space-y-1">
//             <Label className="text-gray-300">Email</Label>
//             <Input
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => {
//                 setEmail(e.target.value);
//                 if (emailError) setEmailError("");
//               }}
//               className="bg-[#0f172a] border-gray-700 text-white placeholder:text-gray-500 focus:border-blue-500"
//             />
//             {emailError && <p className="text-xs text-red-400">{emailError}</p>}
//           </div>

//           {/* Password */}
//           <div className="space-y-1 relative">
//             <Label className="text-gray-300">Password</Label>
//             <div className="relative">
//               <Input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Enter your password"
//                 value={password}
//                 onChange={(e) => {
//                   setPassword(e.target.value);
//                   if (passwordError) setPasswordError("");
//                 }}
//                 className="bg-[#0f172a] border-gray-700 text-white placeholder:text-gray-500 focus:border-blue-500 pr-10"
//               />
//               {/* 👁 Only visible if password has value */}
//               {password && (
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
//                 >
//                   {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                 </button>
//               )}
//             </div>
//             {passwordError && <p className="text-xs text-red-400">{passwordError}</p>}
//           </div>

//           {/* Remember me & Forgot password */}
//           <div className="flex justify-between items-center text-sm text-gray-300">
//             <label className="flex items-center space-x-2">
//               <input
//                 type="checkbox"
//                 checked={rememberMe}
//                 onChange={(e) => setRememberMe(e.target.checked)}
//                 className="accent-blue-500"
//               />
//               <span>Remember me</span>
//             </label>
//             <a href="/forgot-password" className="text-blue-400 hover:underline">
//               Forgot password?
//             </a>
//           </div>

//           <Button
//             onClick={handleLogin}
//             className="w-full bg-blue-500 hover:bg-blue-600 transition cursor-pointer"
//           >
//             Login
//           </Button>
//         </div>

//         <p className="mt-6 text-center text-sm text-gray-400">
//           New user?{" "}
//           <a href="/signup" className="text-blue-400 hover:underline">
//             Create an account
//           </a>
//         </p>
//       </div>
//     </div>
//   );
// }


"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import {
  AUTH_USER_UPDATED_EVENT,
  getStoredToken,
  saveAuthSession,
} from "@/lib/authStorage";
import Galaxy from "@/components/Galaxy";
import { ThemeContext } from "@/app/providers/themeprovider";

interface LoggedInUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  createdAt?: string;
}

interface LoginResponse {
  message?: string;
  error?: string;
  token?: string;
  user?: LoggedInUser;
}

export default function LoginPage() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  // ✅ Redirect if already logged in
  useEffect(() => {
    const token = getStoredToken();
    if (token) router.replace("/home");
  }, [router]);

  const handleLogin = async () => {
    setEmailError("");
    setPasswordError("");

    let hasError = false;

    if (!email) {
      setEmailError("Email is required");
      hasError = true;
    } else if (!isValidEmail(email)) {
      setEmailError("Enter a valid email address");
      hasError = true;
    }

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    }

    if (hasError) return;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = (await res.json()) as LoginResponse;

      if (!res.ok) {
        toast.error(data.error || "Invalid email or password");
        return;
      }

      // ✅ Store token on login
      saveAuthSession(data.token, data.user, rememberMe);

      window.dispatchEvent(new CustomEvent(AUTH_USER_UPDATED_EVENT));

      toast.success("Login successful");
      router.push("/home"); // ✅ Redirect to home after login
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
          density={theme === "dark" ? 1.1 : 0.9}
          starSpeed={0.45}
          hueShift={theme === "dark" ? 215 : 205}
          glowIntensity={theme === "dark" ? 0.45 : 0.32}
          saturation={theme === "dark" ? 0.25 : 0.12}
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
        <h2 className="text-3xl font-bold text-center text-white">
          Welcome Back
        </h2>
        <p className="text-center text-sm text-gray-400 mt-1">
          Login to your dashboard
        </p>

        <div className="mt-6 space-y-5">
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
                placeholder="Enter your password"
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

          {/* Remember me */}
          <div className="flex justify-between items-center text-sm text-gray-300">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-blue-500"
              />
              <span>Remember me</span>
            </label>
            <a href="/forgot-password" className="text-blue-400 hover:underline">
              Forgot password?
            </a>
          </div>

          <Button
            onClick={handleLogin}
            className="w-full bg-blue-500 hover:bg-blue-600 transition cursor-pointer"
          >
            Login
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-gray-400">
          New user?{" "}
          <a href="/signup" className="text-blue-400 hover:underline">
            Create an account
          </a>
        </p>
      </div>
      </div>
    </div>
  );
}
