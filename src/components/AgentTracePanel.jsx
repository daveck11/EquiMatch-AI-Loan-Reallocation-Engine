import { useBlackboard } from '../agents/Blackboard';
import { ScrollText, Activity, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { useEffect, useRef } from 'react';

export default function AgentTracePanel() {
    const { logs } = useBlackboard();
    const scrollRef = useRef(null);

    // Auto-scroll to top of list (newest first)
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }
    }, [logs]);

    const getIcon = (status) => {
        switch (status) {
            case 'success': return <CheckCircle className="w-4 h-4 text-green-400" />;
            case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
            case 'error': return <AlertTriangle className="w-4 h-4 text-red-400" />;
            default: return <Info className="w-4 h-4 text-blue-400" />;
        }
    };

    return (
        <div className="w-80 border-l border-border bg-card flex flex-col h-full shadow-xl z-20">
            <div className="p-4 border-b border-border bg-muted/30 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-sm uppercase tracking-wider">Agent Trace</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {logs.length === 0 && (
                    <div className="text-center text-muted-foreground text-sm py-10">
                        Waiting for agent activity...
                    </div>
                )}

                {logs.map((log) => (
                    <div key={log.id} className="text-sm border border-border rounded-lg p-3 bg-background/50 animate-in slide-in-from-right-2 fade-in duration-300">
                        <div className="flex items-start justify-between mb-1">
                            <span className="font-mono text-xs text-muted-foreground">{log.timestamp}</span>
                            {getIcon(log.status)}
                        </div>
                        <div className="font-medium text-primary mb-1 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-primary/50 animate-pulse inline-block" />
                            {log.agentName}
                        </div>
                        <div className="text-foreground font-medium mb-1">{log.action}</div>
                        {log.details && (
                            <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mt-2 font-mono break-all">
                                {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
