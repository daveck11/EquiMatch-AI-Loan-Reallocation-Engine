import { useState, useEffect } from 'react';
import { useBlackboard } from '../agents/Blackboard';
import { ReallocationAgent } from '../agents/ReallocationAgent';
import { ScoringBenchmarkAgent } from '../agents/ScoringBenchmarkAgent';
import { PortfolioDiagnosticsAgent } from '../agents/PortfolioDiagnosticsAgent';
import { Shuffle, ArrowRight, TrendingUp, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function ReallocationSandbox() {
    const { logAgentAction, artifacts, updateArtifact } = useBlackboard();
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);

    // Auto-run if portfolio exists
    useEffect(() => {
        const run = async () => {
            // If we have existing analysis, use it. If not, try to load KB + Sample if needed, 
            // but simpler to ask user to load data first for flow correctness.
            if (artifacts.portfolioAnalysis?.enriched) {
                setLoading(true);
                // Ensure KB companies are loaded for the "Buy" side search
                const kb = await ScoringBenchmarkAgent.init(logAgentAction);

                // Artificial delay for effect
                setTimeout(() => {
                    const results = ReallocationAgent.generateSuggestions(
                        artifacts.portfolioAnalysis.enriched,
                        kb.companies,
                        logAgentAction
                    );
                    setSuggestions(results);
                    updateArtifact('reallocationCandidates', results);
                    setLoading(false);
                }, 800);
            }
        };
        run();
    }, [artifacts.portfolioAnalysis, logAgentAction, updateArtifact]);

    if (!artifacts.portfolioAnalysis) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed border-border rounded-xl bg-muted/5">
                <Shuffle className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-lg font-medium text-foreground">No Portfolio Context</h3>
                <p className="max-w-md text-center mt-2 mb-6">
                    The Agents need a portfolio baseline to generate reallocation strategies.
                </p>
                <Link
                    to="/portfolio"
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium"
                >
                    Go to Portfolio Diagnostics
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-b border-border pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Reallocation Sandbox</h1>
                <p className="text-muted-foreground mt-1">
                    AI-generated asset transfers to optimize Risk-Adjusted Return (RAAR).
                </p>
            </div>

            {loading ? (
                <div className="text-center py-20 space-y-4">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-muted-foreground">Running market simulation...</p>
                </div>
            ) : suggestions.length === 0 ? (
                <div className="p-8 text-center bg-muted/20 rounded-xl border border-border">
                    <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                    <h3 className="font-semibold text-lg">Portfolio Optimized</h3>
                    <p className="text-muted-foreground">No obvious reallocation opportunities found based on current constraints.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {suggestions.map((item, idx) => (
                        <div key={idx} className="bg-card border border-border rounded-xl p-0 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                            <div className="bg-muted/30 px-6 py-2 border-b border-border flex justify-between items-center">
                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Suggestion #{idx + 1}</span>
                                <div className="flex items-center gap-4 text-xs font-mono">
                                    <span className="text-green-600 flex items-center gap-1">
                                        <ShieldCheck className="w-3 h-3" /> Risk Score +{Math.round(item.impact.score_delta)}
                                    </span>
                                    <span className="text-blue-600 flex items-center gap-1">
                                        <TrendingUp className="w-3 h-3" /> Spread Impact {item.impact.spread_delta > 0 ? '+' : ''}{item.impact.spread_delta}%
                                    </span>
                                </div>
                            </div>

                            <div className="p-6 grid grid-cols-[1fr,auto,1fr] gap-8 items-center">
                                {/* SELLER */}
                                <div className="space-y-2 opacity-70 group hover:opacity-100 transition-opacity">
                                    <div className="flex items-center gap-2 text-red-600 text-sm font-bold uppercase mb-1">
                                        <AlertCircle className="w-4 h-4" /> Selling
                                    </div>
                                    <div className="text-xl font-bold">{item.sell_loan.company_name}</div>
                                    <div className="text-sm text-foreground/80">
                                        {item.sell_loan.sector} • <span className="bg-red-100 text-red-700 px-1 rounded text-xs">{item.sell_loan.risk_band}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Exp: £{(item.sell_loan.exposure / 1000).toFixed(0)}k @ {item.sell_loan.spread.toFixed(2)}%
                                    </div>
                                </div>

                                {/* ARROW */}
                                <div className="flex flex-col items-center text-muted-foreground">
                                    <ArrowRight className="w-6 h-6" />
                                </div>

                                {/* BUYER */}
                                <div className="space-y-2 text-right">
                                    <div className="flex items-center gap-2 text-green-600 text-sm font-bold uppercase mb-1 justify-end">
                                        Buying <CheckCircle2 className="w-4 h-4" />
                                    </div>
                                    <div className="text-xl font-bold">{item.buy_company.company_name}</div>
                                    <div className="text-sm text-foreground/80">
                                        <span className="bg-green-100 text-green-700 px-1 rounded text-xs">{item.buy_company.risk_band}</span> • {item.buy_company.sector}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Target Score: {item.buy_company.score}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-50/50 p-3 text-sm text-center text-blue-900 border-t border-border">
                                <span className="font-semibold">Rationale:</span> {item.rationale}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
