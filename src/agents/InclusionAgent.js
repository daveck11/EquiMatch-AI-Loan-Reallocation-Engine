export const InclusionAgent = {
    name: "InclusionAgent",

    computeMetrics: (portfolio, logCallback) => {
        logCallback("InclusionAgent", "Calculating Inclusion Metrics", "Computing RAAR and RASR");

        if (!portfolio || portfolio.length === 0) {
            logCallback("InclusionAgent", "Calculation skipped", "No portfolio data", "warning");
            return null;
        }

        // Constants for Expected Returns (Hypothetical Market Benchmarks)
        const EXPECTED_SPREAD_CURVE = {
            Strong: 4.0,
            Stable: 6.0,
            Watch: 9.0,
            High: 12.5
        };

        let totalObservedExposure = 0;
        let totalScoreWeightedExposure = 0;
        let totalSpreadResidual = 0;

        const regionalAllocations = {};

        portfolio.forEach(loan => {
            totalObservedExposure += loan.exposure;

            // RAAR Proxy: Are we allocating to better scores?
            // Simple proxy: normalized score (0-1) * exposure
            totalScoreWeightedExposure += (loan.score / 1000) * loan.exposure;

            // RASR: Observed Spread - Expected Spread given Risk Band
            const expectedSpread = EXPECTED_SPREAD_CURVE[loan.risk_band] || 10.0;
            const residual = loan.spread - expectedSpread;
            totalSpreadResidual += residual * (loan.exposure / 1000); // Weighted vaguely by size

            // Regional Logic
            const region = loan.region || 'Unknown';
            if (!regionalAllocations[region]) regionalAllocations[region] = { exposure: 0, count: 0, spreadSum: 0 };
            regionalAllocations[region].exposure += loan.exposure;
            regionalAllocations[region].count += 1;
            regionalAllocations[region].spreadSum += loan.spread;
        });

        // RAAR Calculation (Simplified for demo)
        // > 1.0 means we are getting "better" risk than the raw exposure suggests
        const raar = (totalScoreWeightedExposure / totalObservedExposure) * 1.5; // Scaling factor for visual

        // RASR Calculation (Average residual)
        const rasr = totalSpreadResidual / (totalObservedExposure / 1000);

        // Regional Opportunities
        // Ideally we want High Exposure regions with Low allocation
        const regionalOpportunities = Object.entries(regionalAllocations)
            .map(([region, data]) => ({
                region,
                current_exposure: data.exposure,
                avg_spread: data.spreadSum / data.count,
                status: data.exposure < (totalObservedExposure * 0.1) ? 'Underfunded' : 'Well-Funded'
            }))
            .sort((a, b) => a.current_exposure - b.current_exposure); // Smallest first

        logCallback("InclusionAgent", "Metrics computed", { RAAR: raar.toFixed(2), RASR: rasr.toFixed(2) }, "success");

        return {
            raar,
            rasr,
            regionalOpportunities
        };
    }
};
