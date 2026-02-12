import { useState, useEffect } from 'react';
import { useBlackboard } from '../agents/Blackboard';
import { PortfolioDiagnosticsAgent } from '../agents/PortfolioDiagnosticsAgent';
import { ScoringBenchmarkAgent } from '../agents/ScoringBenchmarkAgent';
import { Upload, FileText, AlertTriangle, PieChart as PieIcon, BarChart3, Activity } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { cn } from '../lib/utils';

export default function PortfolioDiagnostics() {
    const { logAgentAction, updateArtifact, artifacts } = useBlackboard();
    const [analysis, setAnalysis] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const loadSample = async () => {
        setIsLoading(true);
        // 1. Ensure we have company data (Knowledge Base)
        let kb = await ScoringBenchmarkAgent.init(logAgentAction);
        if (!kb) {
            console.error("Failed to load KB");
            setIsLoading(false);
            return;
        }

        // 2. Load CSV
        try {
            logAgentAction("System", "Fetching sample portfolio", "Loading /data/portfolio_sample.csv");
            const res = await fetch('/data/portfolio_sample.csv');
            const text = await res.text();

            // 3. Delegate to Agent
            const rawData = PortfolioDiagnosticsAgent.parseCSV(text, logAgentAction);
            const result = PortfolioDiagnosticsAgent.analyzePortfolio(rawData, kb.companies, logAgentAction);

            setAnalysis(result);
            updateArtifact('portfolioAnalysis', result);
        } catch (e) {
            logAgentAction("System", "Error loading portfolio", e.message, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex justify-between items-center border-b border-border pb-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Portfolio Diagnostics</h1>
                    <p className="text-muted-foreground mt-1">
                        Analyze concentration risk and identify allocation inefficiencies.
                    </p>
                </div>
                <div>
                    {!analysis && (
                        <button
                            onClick={loadSample}
                            disabled={isLoading}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-all"
                        >
                            {isLoading ? <Activity className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                            Load Sample Portfolio
                        </button>
                    )}
                </div>
            </div>

            {!analysis ? (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed border-border rounded-xl bg-muted/5">
                    <FileText className="w-16 h-16 mb-4 opacity-20" />
                    <h3 className="text-lg font-medium text-foreground">No Portfolio Loaded</h3>
                    <p className="max-w-md text-center mt-2">Upload a CSV or load the sample dataset to begin the AI diagnostic process.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Top KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
                            <div className="text-sm text-muted-foreground">Total Exposure</div>
                            <div className="text-2xl font-bold">£{(analysis.totalExposure / 1_000_000).toFixed(1)}M</div>
                        </div>
                        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
                            <div className="text-sm text-muted-foreground">Loans Analyzed</div>
                            <div className="text-2xl font-bold">{analysis.enriched.length}</div>
                        </div>
                        <div className={`bg-card border p-4 rounded-xl shadow-sm ${analysis.misfits.length > 0 ? 'border-red-200 bg-red-50' : 'border-border'}`}>
                            <div className={`text-sm ${analysis.misfits.length > 0 ? 'text-red-600' : 'text-muted-foreground'}`}>Misfit Allocations</div>
                            <div className={`text-2xl font-bold ${analysis.misfits.length > 0 ? 'text-red-700' : ''}`}>{analysis.misfits.length}</div>
                        </div>
                        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
                            <div className="text-sm text-muted-foreground">Top Concentration</div>
                            <div className="text-2xl font-bold">{analysis.concentration[0]?.name}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Sector Concentration */}
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                            <h3 className="font-semibold mb-6 flex items-center gap-2">
                                <PieIcon className="w-4 h-4 text-primary" /> Sector Concentration
                            </h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={analysis.concentration}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {analysis.concentration.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => `£${(value / 1000000).toFixed(1)}M`} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Risk Distribution */}
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                            <h3 className="font-semibold mb-6 flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-primary" /> Risk Band Distribution
                            </h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={analysis.riskDistribution}>
                                        <XAxis dataKey="name" />
                                        <YAxis tickFormatter={(val) => `£${val / 1000000}M`} />
                                        <Tooltip formatter={(value) => [`£${(value / 1000000).toFixed(1)}M`, "Exposure"]} cursor={{ fill: 'transparent' }} />
                                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                            {analysis.riskDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={
                                                    entry.name === 'Strong' ? '#22c55e' :
                                                        entry.name === 'Stable' ? '#3b82f6' :
                                                            entry.name === 'Watch' ? '#eab308' : '#ef4444'
                                                } />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Misfit Table */}
                    {analysis.misfits.length > 0 && (
                        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-border bg-red-50/50 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                                <h3 className="font-semibold text-red-900">Attention Required: Pricing Mismatches</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-muted/50 text-muted-foreground uppercase text-xs font-semibold">
                                        <tr>
                                            <th className="px-4 py-3">Company</th>
                                            <th className="px-4 py-3">Sector</th>
                                            <th className="px-4 py-3">Risk Band</th>
                                            <th className="px-4 py-3">Spread</th>
                                            <th className="px-4 py-3">Issue</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {analysis.misfits.map((loan, i) => (
                                            <tr key={i} className="border-b border-border hover:bg-muted/30">
                                                <td className="px-4 py-3 font-medium">{loan.company_name}</td>
                                                <td className="px-4 py-3">{loan.sector}</td>
                                                <td className="px-4 py-3">
                                                    <span className={cn(
                                                        "px-2 py-1 rounded text-xs font-bold",
                                                        loan.risk_band === 'High' ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                                                    )}>
                                                        {loan.risk_band}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 font-mono">{loan.spread.toFixed(2)}%</td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {loan.risk_band === 'High' ? 'Underpriced for Risk' : 'Overpriced for Quality'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
