import React, { useContext } from 'react';
import { DashboardContext } from '../App';
import { Play, RotateCcw, Terminal, GitCommit, HardDrive, Clock } from 'lucide-react';

export default function ServiceCard({ service }) {
  const { handleRedeploy, handleRollback, handleViewLogs } = useContext(DashboardContext);

  const getStatusColor = (status) => {
    switch (status) {
      case 'SUCCESS': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'BUILDING': return 'text-blue-400 bg-blue-400/10 border-blue-400/20 animate-pulse shadow-[0_0_15px_rgba(96,165,250,0.5)]';
      case 'FAILED':
      case 'OFFLINE': return 'text-red-400 bg-red-400/10 border-red-400/20 shadow-[0_0_15px_rgba(248,113,113,0.3)]';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  const getProgressColor = (status) => {
    switch (status) {
      case 'SUCCESS': return 'bg-green-500';
      case 'BUILDING': return 'bg-blue-500 animate-pulse';
      case 'FAILED': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Mock progress percentage based on status
  const progressPercent = service.buildStatus === 'SUCCESS' ? 100 : (service.buildStatus === 'BUILDING' ? 65 : 100);

  return (
    <div className="group relative bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-black/20 overflow-hidden flex flex-col h-full">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      
      <div className="relative flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-100 truncate w-48" title={service.serviceName}>
            {service.serviceName}
          </h3>
          <div className="flex items-center space-x-2 mt-1.5 text-xs text-gray-400">
            <GitCommit className="w-3.5 h-3.5" />
            <span className="font-mono">{service.gitSha?.substring(0, 7) || 'unknown'}</span>
            <span>•</span>
            <Clock className="w-3.5 h-3.5" />
            <span>{service.completedAt ? new Date(service.completedAt).toLocaleTimeString() : 'N/A'}</span>
          </div>
        </div>
        <div className={`px-2.5 py-1 rounded-full border text-xs font-semibold tracking-wide flex-shrink-0 ${getStatusColor(service.buildStatus)}`}>
          {service.buildStatus}
        </div>
      </div>

      <div className="flex-1"></div>

      {/* Progress / Stats */}
      <div className="mb-6 space-y-2 relative">
        <div className="flex justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-1">
            <HardDrive className="w-3.5 h-3.5" />
            <span>{service.imageSizeMb ? `${service.imageSizeMb} MB` : 'Size Unknown'}</span>
          </div>
          <span>Coverage: {service.testCoverage || 0}%</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out ${getProgressColor(service.buildStatus)}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2 pt-4 border-t border-gray-800/60 relative">
        <button 
          onClick={() => handleRedeploy(service.serviceName)}
          disabled={service.buildStatus === 'BUILDING'}
          className="flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-300 hover:text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Play className="w-4 h-4" />
          <span>Redeploy</span>
        </button>
        <button 
          onClick={() => handleRollback(service.serviceName, service.gitSha)}
          disabled={service.buildStatus === 'BUILDING'}
          title="Rollback to this SHA"
          className="p-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-400 hover:text-white rounded-lg transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button 
          onClick={() => handleViewLogs(service.id)}
          title="View Logs"
          className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 rounded-lg transition-colors"
        >
          <Terminal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
