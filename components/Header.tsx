"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, Home, Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/lib/useTheme";

const navItems = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/quiz", label: "Экзамен", icon: GraduationCap },
  { href: "/topics", label: "Темы", icon: BookOpen },
];

export function Header() {
  const pathname = usePathname();
  const { theme, setTheme, isLoaded } = useTheme();

  const cycleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  const themeTitle = theme === "light" ? "Светлая тема" : theme === "dark" ? "Тёмная тема" : "Системная тема";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-xl text-slate-900 dark:text-slate-50"
        >
          <GraduationCap className="w-6 h-6 text-blue-600" />
          <span>ExamPrep</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-50"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}

          {/* Theme Toggle */}
          {isLoaded && (
            <button
              onClick={cycleTheme}
              className="ml-2 p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={themeTitle}
              aria-label={themeTitle}
            >
              <ThemeIcon className="w-5 h-5" />
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
