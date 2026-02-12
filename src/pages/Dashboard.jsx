import { Link } from 'react-router-dom';
import { Store, LineChart, FileText, PieChart, ArrowRight, ShieldCheck, Zap, Globe } from 'lucide-react';

export default function Dashboard() {
    return (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            <div className="text-center py-10 space-y-4">
                <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                    EquiMatch
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Optimizing SME capital allocation through multi-agent risk modeling, sector benchmarking, and inclusion metrics.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard
                    to="/market"
                    icon={Store}
                    color="text-blue-500"
                    title="Market Terminal"
                    desc="Real-time SME scoring, risk bands, and sector benchmarks."
                />
                <DashboardCard
                    to="/portfolio"
                    icon={LineChart}
                    color="text-purple-500"
                    title="Portfolio Diagnostics"
                    desc="Concentration analysis, risk distribution, and misfit alerts."
                />
                <DashboardCard
                    to="/reallocate"
                    icon={FileText}
                    color="text-green-500"
                    title="Reallocation Sandbox"
                    desc="AI-driven suggestions to optimize risk-adjusted returns."
                />
                <DashboardCard
                    to="/inclusion"
                    icon={PieChart}
                    color="text-orange-500"
                    title="Inclusion Dashboard"
                    desc="Track RAAR, RASR, and underfunded regional opportunities."
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
                <FeatureHighlight
                    icon={ShieldCheck}
                    title="Governance First"
                    desc="Every AI decision is explained and logged in the Trace Panel for full auditability."
                />
                <FeatureHighlight
                    icon={Zap}
                    title="Instant Pre-processing"
                    desc="Raw Excel data is automatically cleaned, rationalized, and scored by data agents."
                />
                <FeatureHighlight
                    icon={Globe}
                    title="Regional Impact"
                    desc="Specific focus on identifying and funding high-potential businesses in under-served regions."
                />
            </div>
        </div>
    );
}

function DashboardCard({ to, icon: Icon, color, title, desc }) {
    return (
        <Link to={to} className="group bg-card hover:bg-muted/50 border border-border rounded-xl p-6 transition-all hover:shadow-lg flex flex-col h-full">
            <div className={`p-3 rounded-lg bg-background border border-border w-fit mb-4 group-hover:scale-110 transition-transform duration-300 ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{title}</h3>
            <p className="text-muted-foreground text-sm flex-1 mb-4">{desc}</p>
            <div className="flex items-center text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 duration-300">
                Launch Module <ArrowRight className="w-4 h-4 ml-1" />
            </div>
        </Link>
    );
}

function FeatureHighlight({ icon: Icon, title, desc }) {
    return (
        <div className="flex gap-4 items-start p-4">
            <div className="p-2 rounded bg-muted text-muted-foreground">
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <h4 className="font-semibold text-sm mb-1">{title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}
