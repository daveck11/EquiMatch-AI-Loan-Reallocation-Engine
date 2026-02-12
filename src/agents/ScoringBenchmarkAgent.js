export const ScoringBenchmarkAgent = {
    name: "ScoringBenchmarkAgent",

    // Initialize data (simulated "knowledge loading")
    init: async (logCallback) => {
        logCallback("ScoringBenchmarkAgent", "Loading knowledge base...", "Fetching companies.json and benchmarks.json");
        try {
            const [companiesRes, benchmarksRes] = await Promise.all([
                fetch('/data/companies.json'),
                fetch('/data/benchmarks.json')
            ]);
            const companies = await companiesRes.json();
            const benchmarks = await benchmarksRes.json();

            logCallback("ScoringBenchmarkAgent", "Knowledge loaded", {
                companies: companies.length,
                sectors: Object.keys(benchmarks).length
            }, "success");

            return { companies, benchmarks };
        } catch (error) {
            logCallback("ScoringBenchmarkAgent", "Initialization failed", error.message, "error");
            return null;
        }
    },

    // Search Capability
    searchCompany: (query, companies, logCallback) => {
        logCallback("ScoringBenchmarkAgent", "Refining search", `Query: "${query}"`);
        if (!query) return [];

        const results = companies.filter(c =>
            c.company_name.toLowerCase().includes(query.toLowerCase()) ||
            c.company_number.includes(query)
        );

        logCallback("ScoringBenchmarkAgent", "Search completed", `Found ${results.length} matches`);
        return results.slice(0, 5); // Limit result
    },

    // Analysis Capability
    analyzeCompany: (company, benchmarks, logCallback) => {
        logCallback("ScoringBenchmarkAgent", "Analyzing company risk", `Target: ${company.company_name} (${company.company_number})`);

        const sectorBenchmarks = benchmarks[company.sector];
        if (!sectorBenchmarks) {
            logCallback("ScoringBenchmarkAgent", "Benchmark miss", "Sector data unavailable", "warning");
            return null;
        }

        // Compare with sector median (p50)
        const analysis = {
            ...company,
            benchmark_comparison: {
                ebitda_margin: company.ebitda_margin - sectorBenchmarks.ebitda_margin.p50,
                current_ratio: company.current_ratio - sectorBenchmarks.current_ratio.p50,
                debt_to_assets: company.debt_to_assets - sectorBenchmarks.debt_to_assets.p50,
            }
        };

        logCallback("ScoringBenchmarkAgent", "Risk analysis complete", {
            score: company.score,
            risk_band: company.risk_band,
            red_flags: company.red_flags.length
        }, "success");

        return analysis;
    }
};
