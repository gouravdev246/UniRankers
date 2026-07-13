"use client";

import React from "react";

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm text-center">
        <span className="text-4xl">⚙️</span>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mt-4">
          Settings
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
          Your account settings and platform configuration choices will be available here soon.
        </p>
        <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-center">
          <button 
            onClick={() => window.history.back()}
            className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
