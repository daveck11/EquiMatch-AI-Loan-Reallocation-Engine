import { useState, useEffect } from 'react';
import { useBlackboard } from '../agents/Blackboard';
import { ScoringBenchmarkAgent } from '../agents/ScoringBenchmarkAgent';
import { Search, TrendingUp, AlertOctagon, CheckCircle, Smartphone, Building2, Factory } from 'lucide-react';
import { cn } from '../lib/utils';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine } from 'recharts';

export default function MarketTerminal() {
    const { logAgentAction, updateArtifact, artifacts } = useBlackboard();
    const [data, setData] = useState({ companies: [], benchmarks: {} });
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [selected, setSelected] = useState(null);
    const [isHovering, setIsHovering] = useState(false);

    // Initialize Agent
    useEffect(() => {
        const initAgent = async () => {
            const kb = await ScoringBenchmarkAgent.init(logAgentAction);
            if (kb) setData(kb);
        };
        initAgent();
    }, [logAgentAction]);

    // Handle Search
    useEffect(() => {
        if (query.length > 1) {
            const matches = ScoringBenchmarkAgent.searchCompany(query, data.companies, logAgentAction);
            setResults(matches);
        } else if (isHovering && query.length === 0 && data.companies.length > 0) {
            setResults(data.companies.slice(0, 5));
        } else {
            setResults([]);
        }
    }, [query, data.companies, logAgentAction, isHovering]);

    // Handle Selection
    const handleSelect = (company) => {
        setSelected(company);
        updateArtifact('selectedCompany', company);
        ScoringBenchmarkAgent.analyzeCompany(company, data.benchmarks, logAgentAction);
        setResults([]);
        setQuery('');
    };

    const getScoreColor = (score) => {
        if (score >= 700) return "text-green-500";
        if (score >= 500) return "text-blue-500";
        if (score >= 350) return "text-yellow-500";
        return "text-red-500";
    };

    const getBandColor = (band) => {
        switch (band) {
            case 'Strong': return 'bg-green-100 text-green-700 border-green-200';
            case 'Stable': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Watch': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            default: return 'bg-red-100 text-red-700 border-red-200';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end border-b border-border pb-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Market Terminal</h1>
                    <p className="text-muted-foreground mt-1">
                        Real-time SME risk scoring and sector benchmarking.
                    </p>
                </div>
                <div
                    className="relative w-96"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search company or ID (e.g. EQM-MAN-1001)..."
                        className="w-full pl-9 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-background"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {results.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg z-10 overflow-hidden">
                            {results.map(c => (
                                <button
                                    key={c.company_number}
                                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex justify-between items-center"
                                    onClick={() => handleSelect(c)}
                                >
                                    <div>
                                        <div className="font-medium">{c.company_name}</div>
                                        <div className="text-xs text-muted-foreground">{c.company_number} • {c.sector}</div>
                                    </div>
                                    <div className={cn("text-xs font-bold px-2 py-1 rounded", getBandColor(c.risk_band))}>
                                        {c.score}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {selected ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Main Scorecard */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold">{selected.company_name}</h2>
                                    <div className="flex items-center gap-2 mt-2 text-muted-foreground text-sm">
                                        <Building2 className="w-4 h-4" /> {selected.company_number}
                                        <span className="mx-1">•</span>
                                        <Factory className="w-4 h-4" /> {selected.sector}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={cn("text-5xl font-black tracking-tighter", getScoreColor(selected.score))}>
                                        {selected.score}
                                    </div>
                                    <div className={cn("inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border", getBandColor(selected.risk_band))}>
                                        {selected.risk_band}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <div className="p-4 bg-muted/20 rounded-lg border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Revenue</div>
                                    <div className="text-xl font-semibold">£{(selected.revenue / 1000000).toFixed(1)}M</div>
                                </div>
                                <div className="p-4 bg-muted/20 rounded-lg border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">EBITDA</div>
                                    <div className="text-xl font-semibold">£{(selected.ebitda / 1000000).toFixed(1)}M</div>
                                </div>
                                <div className="p-4 bg-muted/20 rounded-lg border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Net Assets</div>
                                    <div className="text-xl font-semibold">£{(selected.net_assets / 1000000).toFixed(1)}M</div>
                                </div>
                            </div>

                            {/* Ratios */}
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Key Ratios</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: "EBITDA Margin", value: `${(selected.ebitda_margin * 100).toFixed(1)}%` },
                                    { label: "Current Ratio", value: selected.current_ratio.toFixed(2) },
                                    { label: "Debt/Assets", value: selected.debt_to_assets.toFixed(2) },
                                    { label: "Bank Debt/EBITDA", value: selected.bank_debt_to_ebitda.toFixed(2) }
                                ].map((stat) => (
                                    <div key={stat.label} className="border border-border rounded-lg p-3">
                                        <div className="text-xs text-muted-foreground">{stat.label}</div>
                                        <div className="font-medium text-lg">{stat.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Benchmarks Chart */}
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                            <h3 className="font-semibold mb-4">Sector Benchmark Positioning</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={[
                                            { name: 'Margin', value: selected.ebitda_margin * 100, benchmark: data.benchmarks[selected.sector]?.ebitda_margin.p50 * 100 },
                                            { name: 'Liquidity', value: selected.current_ratio, benchmark: data.benchmarks[selected.sector]?.current_ratio.p50 },
                                            { name: 'Leverage', value: selected.debt_to_assets, benchmark: data.benchmarks[selected.sector]?.debt_to_assets.p50 },
                                        ]}
                                        layout="vertical"
                                    >
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={80} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                                            cursor={{ fill: 'transparent' }}
                                        />
                                        <ReferenceLine x={0} stroke="#333" />
                                        <Bar dataKey="benchmark" fill="hsl(var(--muted-foreground))" radius={[0, 4, 4, 0]} barSize={20} name="Sector Avg" />
                                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={10} name="Company" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Side Panel: Flags & AI Insight */}
                    <div className="space-y-6">
                        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                                <AlertOctagon className="w-4 h-4 text-red-500" />
                                Red Flags
                            </h3>
                            {selected.red_flags.length > 0 ? (
                                <ul className="space-y-2">
                                    {selected.red_flags.map((flag, i) => (
                                        <li key={i} className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100">
                                            <TrendingUp className="w-3 h-3" />
                                            {flag}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground border border-dashed rounded-lg">
                                    <CheckCircle className="w-8 h-8 text-green-400 mb-2" />
                                    <span className="text-sm">No critical flags detected</span>
                                </div>
                            )}
                        </div>

                        <div className="bg-gradient-to-br from-primary/5 to-blue-400/10 border border-primary/20 rounded-xl p-6 shadow-sm">
                            <h3 className="font-semibold mb-2 text-primary text-sm uppercase tracking-wide">AI Recommendation</h3>
                            <p className="text-sm leading-relaxed">
                                {selected.risk_band === 'Strong' && "Excellent candidate for loan expansion. High profitability and strong liquidity metrics suggest capacity for additional leverage."}
                                {selected.risk_band === 'Stable' && "Suitable for standard lending products. Watch liquidity ratios if sector headwinds increase. Pricing should reflect stable but non-prime status."}
                                {selected.risk_band === 'Watch' && "Monitor closely. High leverage or liquidity strain detected. Consider asking for additional collateral or reducing exposure."}
                                {selected.risk_band === 'High' && "Action Required: Immediate review of exposure. Metrics indicate significant distress risk versus sector peers."}
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground border-2 border-dashed border-border rounded-xl bg-muted/5">
                    <Search className="w-12 h-12 mb-4 opacity-20" />
                    <h3 className="text-lg font-medium text-foreground">No Company Selected</h3>
                    <p>Search for a company above to view the full analysis.</p>
                    <div className="mt-6 flex gap-2">
                        <span className="text-xs bg-muted px-2 py-1 rounded">Try: "Manufacturing"</span>
                        <span className="text-xs bg-muted px-2 py-1 rounded">Try: "Retail"</span>
                    </div>
                </div>
            )}
        </div>
    );
}
