import { useState, useEffect } from 'react';
import { useBlackboard } from '../agents/Blackboard';
import { InclusionAgent } from '../agents/InclusionAgent';
import { Gauge, TrendingDown, MapPin, Target, ArrowUpRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine } from 'recharts';

export default function InclusionDashboard() {
    const { logAgentAction, artifacts, updateArtifact } = useBlackboard();
    const [metrics, setMetrics] = useState(null);

    useEffect(() => {
        if (artifacts.portfolioAnalysis?.enriched) {
            const result = InclusionAgent.computeMetrics(artifacts.portfolioAnalysis.enriched, logAgentAction);
            setMetrics(result);
            updateArtifact('inclusionMetrics', result);
        }
    }, [artifacts.portfolioAnalysis, logAgentAction, updateArtifact]);

    if (!artifacts.portfolioAnalysis) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed border-border rounded-xl bg-muted/5">
                <Target className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-lg font-medium text-foreground">Data Required</h3>
                <p className="max-w-md text-center mt-2 mb-6">
                    Inclusion metrics require a portfolio baseline to compute RAAR and RASR.
                </p>
                <Link to="/portfolio" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium">
                    Load Portfolio
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-b border-border pb-4">
                <h1 className="text-3xl font-bold tracking-tight">Inclusion Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                    Measuring the real-world impact of capital allocation decisions.
                </p>
            </div>

            {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Metric Cards */}
                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Gauge className="w-24 h-24" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">RAAR</h3>
                            <p className="text-xs text-muted-foreground mb-4">Risk-Adjusted Allocation Ratio</p>
                            <div className="text-5xl font-black text-foreground">{metrics.raar.toFixed(2)}</div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-border">
                            <div className="flex items-center gap-2 text-sm">
                                <span className={cn("inline-block w-2 h-2 rounded-full", metrics.raar >= 1.0 ? "bg-green-500" : "bg-red-500")}></span>
                                {metrics.raar >= 1.0 ? "Portfolio is efficiently allocating to quality risk." : "Portfolio is under-allocating to quality risk."}
                            </div>
                        </div>
                    </div>

                    <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <TrendingDown className="w-24 h-24" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">RASR</h3>
                            <p className="text-xs text-muted-foreground mb-4">Risk-Adjusted Spread Residual</p>
                            <div className="text-5xl font-black text-foreground">{metrics.rasr > 0 ? '+' : ''}{metrics.rasr.toFixed(2)}%</div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-border">
                            <div className="flex items-center gap-2 text-sm">
                                <span className={cn("inline-block w-2 h-2 rounded-full", metrics.rasr > 0 ? "bg-green-500" : "bg-yellow-500")}></span>
                                {metrics.rasr > 0 ? "Capturing excess spread relative to risk." : "Spread compression detected."}
                            </div>
                        </div>
                    </div>

                    {/* Regional Opportunities */}
                    <div className="md:col-span-2 bg-card border border-border rounded-xl p-6 shadow-sm">
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-primary" /> Regional Opportunities & Gaps
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-muted/50 text-muted-foreground uppercase text-xs font-semibold">
                                    <tr>
                                        <th className="px-4 py-3">Region</th>
                                        <th className="px-4 py-3">Existing Exposure</th>
                                        <th className="px-4 py-3">Avg Spread</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {metrics.regionalOpportunities.map((region, i) => (
                                        <tr key={i} className="border-b border-border hover:bg-muted/30">
                                            <td className="px-4 py-3 font-medium">{region.region}</td>
                                            <td className="px-4 py-3">£{(region.current_exposure / 1000).toFixed(0)}k</td>
                                            <td className="px-4 py-3">{region.avg_spread.toFixed(2)}%</td>
                                            <td className="px-4 py-3">
                                                <span className={cn(
                                                    "px-2 py-1 rounded text-xs font-bold",
                                                    region.status === 'Underfunded' ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"
                                                )}>
                                                    {region.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {region.status === 'Underfunded' && (
                                                    <button className="text-primary hover:underline text-xs flex items-center gap-1">
                                                        Target Growth <ArrowUpRight className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
