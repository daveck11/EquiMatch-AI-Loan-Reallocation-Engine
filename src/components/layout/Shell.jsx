import { Outlet, useLocation, Link } from 'react-router-dom';
import AgentTracePanel from '../AgentTracePanel';
import { LayoutDashboard, Store, LineChart, FileText, PieChart, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useState, useEffect } from 'react';

const NavItem = ({ to, icon: Icon, label }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            className={cn(
                "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors rounded-md",
                isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
        >
            <Icon className="w-4 h-4" />
            {label}
        </Link>
    );
};

export default function Shell() {
    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') || 'light';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground font-sans transition-colors duration-300">
            {/* Top Navigation */}
            <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-card z-10 sticky top-0">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2 font-bold text-lg tracking-tight text-primary">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-blue-400 flex items-center justify-center text-white shadow-lg shadow-primary/20">
                            EM
                        </div>
                        EquiMatch
                    </div>

                    <nav className="flex items-center gap-1">
                        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
                        <NavItem to="/market" icon={Store} label="Market Terminal" />
                        <NavItem to="/portfolio" icon={LineChart} label="Portfolio" />
                        <NavItem to="/reallocate" icon={FileText} label="Reallocation" />
                        <NavItem to="/inclusion" icon={PieChart} label="Inclusion" />
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                    <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        Demo Mode: <span className="text-green-500 font-semibold">Active</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center">
                        <span className="text-xs font-medium">U</span>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <div className="flex flex-1 overflow-hidden">
                <main className="flex-1 overflow-y-auto bg-muted/10 p-6">
                    <div className="max-w-7xl mx-auto space-y-6">
                        <Outlet />
                    </div>
                </main>

                {/* Right Blackboard Panel */}
                {/* <AgentTracePanel /> */}
            </div>
        </div>
    );
}
