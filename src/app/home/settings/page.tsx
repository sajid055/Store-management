"use client";

import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ThemeContext } from "@/app/providers/themeprovider";

type AppPreferences = {
  notifications?: boolean;
  darkMode?: boolean;
  emailAlerts?: boolean;
};

export default function SettingsPage() {
  const { theme, setTheme } = useContext(ThemeContext);

  // ✅ hydration / refresh flash fix
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔹 Profile state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // 🔹 Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // 🔹 App Preferences (persist)
  const [notifications, setNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  // load preferences
  useEffect(() => {
    const saved = localStorage.getItem("app-preferences");
    if (saved) {
      try {
        const prefs = JSON.parse(saved) as AppPreferences;
        setNotifications(prefs.notifications ?? false);
        if (typeof prefs.darkMode === "boolean") {
          setDarkMode(prefs.darkMode);
          const nextTheme = prefs.darkMode ? "dark" : "light";
          if (nextTheme !== theme) {
            setTheme(nextTheme);
          }
        } else {
          setDarkMode(theme === "dark");
        }
        setEmailAlerts(prefs.emailAlerts ?? false);
      } catch {
        setDarkMode(theme === "dark");
      }
    } else {
      setDarkMode(theme === "dark");
    }

    setPreferencesLoaded(true);
  }, [setTheme, theme]);

  useEffect(() => {
    setDarkMode(theme === "dark");
  }, [theme]);

  // save preferences
  useEffect(() => {
    if (!preferencesLoaded) return;

    localStorage.setItem(
      "app-preferences",
      JSON.stringify({ notifications, darkMode, emailAlerts })
    );
  }, [darkMode, emailAlerts, notifications, preferencesLoaded]);

  const handleDarkModeChange = (checked: boolean) => {
    setDarkMode(checked);
    setTheme(checked ? "dark" : "light");
  };

  if (!mounted) return null;

  // 🔹 handlers
  const handleProfileUpdate = async () => {
    if (!name || !email) {
      toast.error("Name and email are required");
      return;
    }

    try {
      setProfileLoading(true);
      const res = await fetch("/api/settings/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Profile updated successfully");
      setName("");
      setEmail("");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Something went wrong";
      toast.error(message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword) {
      toast.error("All fields are required");
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await fetch("/api/settings/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Password update failed";
      toast.error(message);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="themed-scrollbar h-full min-h-0 overflow-auto bg-[#0f172a] text-white p-3 sm:p-4 md:p-6">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <h1 className="text-xl font-semibold text-white md:text-2xl">Settings</h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile */}
        <Card className="bg-[#1e293b] border-none text-white">
          <CardHeader>
            <CardTitle className="text-white">Profile Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white">Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="bg-[#0f172a] border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="bg-[#0f172a] border-gray-700 text-white"
              />
            </div>

            <Button
              onClick={handleProfileUpdate}
              disabled={profileLoading}
              className="w-full bg-blue-500 cursor-pointer"
            >
              {profileLoading ? "Updating..." : "Update Profile"}
            </Button>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="bg-[#1e293b] border-none text-white">
          <CardHeader>
            <CardTitle className="text-white">Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white">Current Password</Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-[#0f172a] border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-[#0f172a] border-gray-700 text-white"
              />
            </div>

            <Button
              onClick={handlePasswordChange}
              disabled={passwordLoading}
              className="w-full bg-blue-500 cursor-pointer"
            >
              {passwordLoading ? "Updating..." : "Change Password"}
            </Button>
          </CardContent>
        </Card>

        {/* App Preferences */}
          <Card className="bg-[#1e293b] border-none text-white">
            <CardHeader>
              <CardTitle className="text-white">App Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 text-white">
                <span className="pr-2">Enable Notifications</span>
                <Switch
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>

              <Separator className="bg-gray-700" />

              <div className="flex flex-wrap items-center justify-between gap-3 text-white">
                <span className="pr-2">Dark Mode</span>
                <Switch
                  checked={darkMode}
                  onCheckedChange={handleDarkModeChange}
                />
              </div>

              <Separator className="bg-gray-700" />

              <div className="flex flex-wrap items-center justify-between gap-3 text-white">
                <span className="pr-2">Email Alerts</span>
                <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
              </div>
            </CardContent>
          </Card>

        {/* System Info */}
        <Card className="bg-[#1e293b] border-none text-white">
          <CardHeader>
            <CardTitle className="text-white">System Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-300">
            <div className="flex flex-wrap justify-between gap-2">
              <span>App Version</span>
              <span>v1.0.0</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span>Environment</span>
              <span>Production</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <span>Last Update</span>
              <span>Feb 2026</span>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}
