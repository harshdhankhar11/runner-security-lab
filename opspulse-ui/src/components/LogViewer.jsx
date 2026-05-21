import React, { useEffect, useRef } from 'react';
import { TerminalSquare, X } from 'lucide-react';

export default function LogViewer({ logs, activeDeploymentId, onClose }) {
  const logEndRef = useRef(null);

  // Auto-scroll to bottom when logs change
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  if (!activeDeploymentId) {
    return (
      <div className="h-full rounded-2xl border border-gray-800 bg-gray-900/50 flex flex-col items-center justify-center p-8 text-center shadow-lg">
        <div className="p-4 bg-gray-800/50 rounded-full mb-4 ring-1 ring-gray-700">
          <TerminalSquare className="w-8 h-8 text-gray-500" />
        </div>
        <h3 className="text-gray-300 font-medium mb-2">No active log session</h3>
        <p className="text-sm text-gray-500 leading-relaxed">Select a service to view its live deployment output and container logs.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#0d1117] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800">
        <div className="flex items-center space-x-2">
          <TerminalSquare className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-gray-200 tracking-wide">Terminal Output</h3>
          <span className="px-2 py-0.5 text-[10px] font-mono text-cyan-400 bg-cyan-400/10 rounded border border-cyan-400/20 ml-2 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
            ID: {activeDeploymentId.substring(0,6)}
          </span>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-red-500/10 rounded-md text-gray-400 hover:text-red-400 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Log Output Area */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-[13px] scrollbar-hide bg-gradient-to-b from-transparent to-[#05080f]">
        {(!logs || logs.length === 0) ? (
          <div className="flex space-x-2 text-gray-500 animate-pulse">
            <span className="text-indigo-400">$</span>
            <span>Connecting to log stream...</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {logs.map((log, index) => {
              // Add simple coloring based on log content keywords for that "hacker" feel
              let colorClass = "text-gray-300";
              if (log.toLowerCase().includes("error") || log.toLowerCase().includes("failed")) colorClass = "text-red-400 font-medium";
              else if (log.toLowerCase().includes("success") || log.toLowerCase().includes("passed")) colorClass = "text-green-400";
              else if (log.toLowerCase().includes("building") || log.toLowerCase().includes("running")) colorClass = "text-blue-300";
              else if (log.toLowerCase().includes("warning")) colorClass = "text-yellow-400";

              // Mock timestamp for realism based on index
              const d = new Date();
              d.setSeconds(d.getSeconds() - (logs.length - index) * 2);
              const timestamp = d.toISOString().substring(11, 19);

              return (
                <div key={index} className="flex space-x-3 hover:bg-white/5 px-2 py-0.5 rounded transition-colors group">
                  <span className="text-gray-600 select-none group-hover:text-gray-500">[{timestamp}]</span>
                  <span className={`${colorClass} break-all`}>{log}</span>
                </div>
              );
            })}
          </div>
        )}
        <div ref={logEndRef} className="h-4" />
      </div>
    </div>
  );
}
