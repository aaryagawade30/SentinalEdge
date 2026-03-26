import React, { createContext, useContext, useState, ReactNode } from 'react';

export type CallRecord = {
  id: string;
  name: string;
  number: string;
  timestamp: number;
  duration: number;
  type: 'incoming' | 'outgoing' | 'missed';
  flagged: boolean;
  riskScore: number;
  riskReason?: string;
};

export type TrustedContact = {
  id: string;
  name: string;
  number: string;
  callCount: number;
  avgCallDuration: number;
  usualCallHours: number[];
  lastCalled: number;
};

export type BehaviorProfile = {
  totalCallsAnalyzed: number;
  avgCallDuration: number;
  peakHours: number[];
  trustedContacts: TrustedContact[];
  flaggedCallsCount: number;
  lastUpdated: number;
};

type AppContextType = {
  callLogs: CallRecord[];
  behaviorProfile: BehaviorProfile;
  isProtectionActive: boolean;
  toggleProtection: () => void;
  addCallLog: (call: CallRecord) => void;
  clearLogs: () => void;
  riskStats: { safe: number; suspicious: number; blocked: number };
};

const MOCK_CALLS: CallRecord[] = [
  {
    id: '1', name: 'Mom', number: '+91 98765 43210',
    timestamp: Date.now() - 3600000, duration: 342,
    type: 'incoming', flagged: false, riskScore: 5,
  },
  {
    id: '2', name: 'Bank HDFC', number: '+91 70009 88123',
    timestamp: Date.now() - 7200000, duration: 0,
    type: 'incoming', flagged: true, riskScore: 94,
    riskReason: 'Number spoofed — does not match known Bank HDFC pattern',
  },
  {
    id: '3', name: 'Rahul', number: '+91 93456 78901',
    timestamp: Date.now() - 86400000, duration: 125,
    type: 'outgoing', flagged: false, riskScore: 8,
  },
  {
    id: '4', name: 'Unknown', number: '+91 80123 45678',
    timestamp: Date.now() - 172800000, duration: 0,
    type: 'missed', flagged: true, riskScore: 74,
    riskReason: 'Unfamiliar number — no behavioral match found',
  },
  {
    id: '5', name: 'Office', number: '+91 20 2345 6789',
    timestamp: Date.now() - 259200000, duration: 560,
    type: 'incoming', flagged: false, riskScore: 12,
  },
  {
    id: '6', name: 'Mom', number: '+91 70000 99999',
    timestamp: Date.now() - 600000, duration: 0,
    type: 'incoming', flagged: true, riskScore: 97,
    riskReason: 'Contact name "Mom" spoofed — unrecognized number calling as trusted contact',
  },
  {
    id: '7', name: 'Priya', number: '+91 91234 56789',
    timestamp: Date.now() - 345600000, duration: 89,
    type: 'incoming', flagged: false, riskScore: 10,
  },
  {
    id: '8', name: 'Courier Service', number: '+91 88001 23456',
    timestamp: Date.now() - 432000000, duration: 45,
    type: 'incoming', flagged: true, riskScore: 61,
    riskReason: 'Unusual call time — outside normal interaction hours for this contact',
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [callLogs, setCallLogs] = useState<CallRecord[]>(MOCK_CALLS);
  const [isProtectionActive, setIsProtectionActive] = useState(true);

  const behaviorProfile: BehaviorProfile = {
    totalCallsAnalyzed: 147,
    avgCallDuration: 183,
    peakHours: [9, 10, 11, 14, 15, 16, 20, 21],
    flaggedCallsCount: 4,
    lastUpdated: Date.now(),
    trustedContacts: [
      { id: '1', name: 'Mom', number: '+91 98765 43210', callCount: 48, avgCallDuration: 320, usualCallHours: [8, 9, 20, 21], lastCalled: Date.now() - 3600000 },
      { id: '2', name: 'Rahul', number: '+91 93456 78901', callCount: 31, avgCallDuration: 140, usualCallHours: [10, 11, 15, 16], lastCalled: Date.now() - 86400000 },
      { id: '3', name: 'Office', number: '+91 20 2345 6789', callCount: 62, avgCallDuration: 200, usualCallHours: [9, 10, 11, 14, 15, 16], lastCalled: Date.now() - 259200000 },
    ],
  };

  const riskStats = {
    safe: callLogs.filter(c => !c.flagged).length,
    suspicious: callLogs.filter(c => c.flagged && c.riskScore < 85).length,
    blocked: callLogs.filter(c => c.flagged && c.riskScore >= 85).length,
  };

  const toggleProtection = () => setIsProtectionActive(p => !p);
  const addCallLog = (call: CallRecord) => setCallLogs(prev => [call, ...prev]);
  const clearLogs = () => setCallLogs([]);

  return (
    <AppContext.Provider value={{ callLogs, behaviorProfile, isProtectionActive, toggleProtection, addCallLog, clearLogs, riskStats }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
