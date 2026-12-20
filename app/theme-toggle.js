"use client";

import { useEffect, useState } from "react";
import { createClient } from "../lib/supabase/client";

function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    setTheme(
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    );
    const supabase = createClient();

    async function loadSavedTheme() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from("profiles")
          .select("theme")
          .eq("id", user.id)
          .maybeSingle();
        if (data?.theme) {
          applyTheme(data.theme);
          setTheme(data.theme);
        }
      } catch {}
    }

    loadSavedTheme();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") setTimeout(loadSavedTheme, 0);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").update({ theme: next }).eq("id", user.id);
      }
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="fixed right-4 top-4 z-50 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
    >
      {theme === "dark" ? "☀️ Light" : theme === "light" ? "🌙 Dark" : "Theme"}
    </button>
  );
}