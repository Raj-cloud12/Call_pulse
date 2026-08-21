import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { RoleSwitcherBanner } from './components/layout/RoleSwitcherBanner';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { SalespersonDashboardPage } from './pages/SalespersonDashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { SalesPipelinePage } from './pages/SalesPipelinePage';
import { CallHistoryPage } from './pages/CallHistoryPage';
import { FollowUpsPage } from './pages/FollowUpsPage';
import { PerformancePage } from './pages/PerformancePage';
import { AIInsightsPage } from './pages/AIInsightsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

// Modals
import { ActiveCallModal } from './components/dialer/ActiveCallModal';
import { CallOutcomeModal } from './components/dialer/CallOutcomeModal';
import { AIAnalysisModal } from './components/ai/AIAnalysisModal';
import { ScheduleFollowUpModal } from './components/followups/ScheduleFollowUpModal';
import { leadsApi } from './services/api';

export function AppContent() {
  const { isAuthenticated, isLoading, isManager } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Calling Flow State Machine
  const [activeCallingLead, setActiveCallingLead] = useState(null);
  const [isCallActive, setIsCallActive] = useState(false);
  const [endedCallData, setEndedCallData] = useState(null);
  const [isOutcomeOpen, setIsOutcomeOpen] = useState(false);
  const [currentAiAnalysis, setCurrentAiAnalysis] = useState(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [followUpModalData, setFollowUpModalData] = useState(null);
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold tracking-wide">Starting CallPulse AI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Handle Starting a Call from anywhere
  const handleStartCall = (lead) => {
    setActiveCallingLead(lead);
    setIsCallActive(true);
  };

  // Quick Dialer trigger when no specific lead is selected
  const handleQuickDialer = async () => {
    try {
      const res = await leadsApi.getLeads({ limit: 1 });
      if (res.data && res.data.length > 0) {
        handleStartCall(res.data[0]);
      } else {
        // Fallback default lead
        handleStartCall({
          id: 1,
          name: 'Kavita Nair',
          phone: '+1 415-555-0142',
          company: 'Apex Cloud Logistics',
        });
      }
    } catch (e) {
      handleStartCall({
        id: 1,
        name: 'Kavita Nair',
        phone: '+1 415-555-0142',
        company: 'Apex Cloud Logistics',
      });
    }
  };

  // Handle Call Ended
  const handleCallEnded = (data) => {
    setIsCallActive(false);
    setEndedCallData(data);
    setIsOutcomeOpen(true);
  };

  // Handle Analysis Ready
  const handleAnalysisReady = (data) => {
    setIsOutcomeOpen(false);
    setCurrentAiAnalysis(data);
    setIsAiModalOpen(true);
  };

  // Handle Opening Follow-up Scheduler from AI Recommendations
  const handleOpenScheduleFollowUp = (data) => {
    setFollowUpModalData(data);
    setIsFollowUpOpen(true);
  };

  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return isManager ? (
          <ManagerDashboardPage
            onStartCall={handleStartCall}
            setCurrentTab={setCurrentTab}
          />
        ) : (
          <SalespersonDashboardPage
            onStartCall={handleStartCall}
            setCurrentTab={setCurrentTab}
          />
        );
      case 'leads':
        return <LeadsPage onStartCall={handleStartCall} />;
      case 'pipeline':
        return <SalesPipelinePage onStartCall={handleStartCall} />;
      case 'calls':
        return (
          <CallHistoryPage
            onOpenScheduleFollowUp={handleOpenScheduleFollowUp}
          />
        );
      case 'followups':
        return <FollowUpsPage onStartCall={handleStartCall} />;
      case 'performance':
        return <PerformancePage />;
      case 'ai-insights':
        return <AIInsightsPage onStartCall={handleStartCall} />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <ManagerDashboardPage
            onStartCall={handleStartCall}
            setCurrentTab={setCurrentTab}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Sticky Role Switcher & Reset Banner */}
      <RoleSwitcherBanner />

      <div className="flex flex-1 relative">
        {/* Sidebar */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          isMobileOpen={isMobileOpen}
          setIsMobileOpen={setIsMobileOpen}
          onOpenQuickDialer={handleQuickDialer}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
          <Navbar
            currentTab={currentTab}
            setIsMobileOpen={setIsMobileOpen}
            onOpenQuickDialer={handleQuickDialer}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {renderTabContent()}
          </main>
        </div>
      </div>

      {/* Global Modals for Simulated Calling Workflow */}
      <ActiveCallModal
        lead={activeCallingLead}
        isOpen={isCallActive}
        onClose={() => setIsCallActive(false)}
        onCallEnded={handleCallEnded}
      />

      <CallOutcomeModal
        callData={endedCallData}
        isOpen={isOutcomeOpen}
        onClose={() => setIsOutcomeOpen(false)}
        onAnalysisReady={handleAnalysisReady}
      />

      <AIAnalysisModal
        analysisData={currentAiAnalysis}
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onOpenScheduleFollowUp={handleOpenScheduleFollowUp}
      />

      <ScheduleFollowUpModal
        initialData={followUpModalData}
        isOpen={isFollowUpOpen}
        onClose={() => setIsFollowUpOpen(false)}
        onScheduled={() => {
          // If on followups page or dashboard, it updates
        }}
      />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
