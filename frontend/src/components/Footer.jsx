import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-primary-600 flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="font-semibold text-slate-600 dark:text-slate-300">ResilientAI</span>
          <span>•</span>
          <span>Smart Logistics & Supply Chain Optimizer</span>
        </div>
        <div className="flex items-center gap-4">
          <span>🤖 Powered by RandomForest ML</span>
          <span>•</span>
          <span>🛣️ Dijkstra Route Engine</span>
          <span>•</span>
          <span>© 2026 ResilientAI</span>
        </div>
      </div>
    </footer>
  );
}
