import React, { createContext, useState, useEffect } from 'react';
import ServiceCard from './components/ServiceCard';
import LogViewer from './components/LogViewer';
import { fetchServices, triggerManualDeployment, triggerRollback, fetchDeploymentLogs } from './services/api';
import { Activity, Server } from 'lucide-react';

// State Management via Context API
export const DashboardContext = createContext();

export default function App() {
  const [services, setServices] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [activeDeploymentId, setActiveDeploymentId] = useState(null);
  const [logs, setLogs] = useState([]);

  // Fetch initial services and start polling
  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await fetchServices();
        
        // Group by serviceName, keeping only the latest deployment for each service
        const latestServicesMap = data.reduce((acc, current) => {
          if (!acc[current.serviceName] || new Date(current.completedAt) > new Date(acc[current.serviceName].completedAt)) {
            acc[current.serviceName] = current;
          }
          return acc;
        }, {});
        
        setServices(Object.values(latestServicesMap));
        setConnectionStatus('connected');
      } catch (error) {
        console.error("Failed to fetch services", error);
        setConnectionStatus('error');
      }
    };

    loadServices();
    const intervalId = setInterval(loadServices, 5000); // Poll every 5s

    return () => clearInterval(intervalId); // Cleanup
  }, []);

  // Poll for logs if a deployment is active
  useEffect(() => {
    let logInterval;
    if (activeDeploymentId) {
      const loadLogs = async () => {
        try {
          const deployment = await fetchDeploymentLogs(activeDeploymentId);
          if (deployment && deployment.logs) {
            setLogs(deployment.logs);
          }
        } catch (error) {
          console.error("Failed to fetch logs", error);
        }
      };

      loadLogs();
      logInterval = setInterval(loadLogs, 3000); // Poll logs every 3s
    } else {
      setLogs([]);
    }

    return () => clearInterval(logInterval);
  }, [activeDeploymentId]);

  const handleRedeploy = async (serviceName) => {
    try {
      const newDeploy = await triggerManualDeployment(serviceName);
      setActiveDeploymentId(newDeploy.id);
      setLogs(newDeploy.logs || []);
    } catch (error) {
      console.error("Redeploy failed", error);
    }
  };

  const handleRollback = async (serviceName, targetSha) => {
    try {
      const newDeploy = await triggerRollback(serviceName, targetSha);
      setActiveDeploymentId(newDeploy.id);
      setLogs(newDeploy.logs || []);
    } catch (error) {
      console.error("Rollback failed", error);
    }
  };

  const handleViewLogs = (id) => {
    setActiveDeploymentId(id);
  };

  return (
    <DashboardContext.Provider value={{ services, connectionStatus, handleRedeploy, handleRollback, handleViewLogs }}>
      <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
        {/* Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-500/20 rounded-lg">
                <Activity className="w-6 h-6 text-indigo-400" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                OpsPulse Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">System Status:</span>
              <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-gray-800 border border-gray-700">
                <div className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 
                  connectionStatus === 'connecting' ? 'bg-yellow-400' : 'bg-red-400'
                }`}></div>
                <span className="text-xs font-medium capitalize">{connectionStatus}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col lg:flex-row gap-8">
          
          {/* Services Grid */}
          <div className="flex-1 space-y-6">
            <div className="flex items-center space-x-2 mb-4">
              <Server className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-200">Active Services</h2>
            </div>
            
            {services.length === 0 && connectionStatus === 'connected' ? (
              <div className="p-12 text-center border border-dashed border-gray-800 rounded-2xl bg-gray-900/30 flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-gray-800 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                <p className="text-gray-400">Waiting for first deployment...</p>
              </div>
            ) : services.length === 0 && connectionStatus === 'error' ? (
              <div className="p-12 text-center border border-red-800/50 rounded-2xl bg-red-900/10">
                <p className="text-red-400">Failed to connect to backend API.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {services.map(service => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            )}
          </div>

          {/* Log Viewer Sidebar */}
          <div className="lg:w-[450px] flex flex-col h-[calc(100vh-8rem)] sticky top-24">
            <LogViewer 
              logs={logs} 
              activeDeploymentId={activeDeploymentId} 
              onClose={() => setActiveDeploymentId(null)}
            />
          </div>
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
