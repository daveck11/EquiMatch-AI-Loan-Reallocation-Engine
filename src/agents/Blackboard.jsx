import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const BlackboardContext = createContext(null);

export const BlackboardProvider = ({ children }) => {
    const [logs, setLogs] = useState([]);
    const [artifacts, setArtifacts] = useState({
        selectedCompany: null,
        portfolioAnalysis: null,
        reallocationCandidates: [],
        inclusionMetrics: null
    });

    // Helper to add an agent thought/action to the log
    const logAgentAction = useCallback((agentName, action, details, status = 'info') => {
        const timestamp = new Date().toLocaleTimeString();
        const newLog = {
            id: Date.now() + Math.random(),
            timestamp,
            agentName,
            action,
            details,
            status
        };

        setLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50
    }, []);

    // Use this to update shared state "blackboard"
    const updateArtifact = useCallback((key, value) => {
        setArtifacts(prev => ({ ...prev, [key]: value }));
    }, []);

    return (
        <BlackboardContext.Provider value={{ logs, artifacts, logAgentAction, updateArtifact }}>
            {children}
        </BlackboardContext.Provider>
    );
};

export const useBlackboard = () => {
    const context = useContext(BlackboardContext);
    if (!context) {
        throw new Error('useBlackboard must be used within a BlackboardProvider');
    }
    return context;
};
