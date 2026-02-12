export const ReallocationAgent = {
    name: "ReallocationAgent",

    generateSuggestions: (portfolio, companies, logCallback) => {
        logCallback("ReallocationAgent", "Initiating Reallocation Scan", "Identifying inefficiencies");

        if (!portfolio || portfolio.length === 0) {
            logCallback("ReallocationAgent", "Scan aborted", "No portfolio context found", "warning");
            return [];
        }

        // 1. Identify SELL Candidates (High Risk or Low Spread)
        const sellCandidates = portfolio.filter(loan => {
            return (loan.risk_band === 'High') || (loan.spread < 4.0 && loan.risk_band === 'Watch');
        }).sort((a, b) => b.exposure - a.exposure);

        logCallback("ReallocationAgent", "Sell candidates identified", `Found ${sellCandidates.length} high-risk positions`);

        // 2. Identify BUY Candidates (Strong/Stable, not in portfolio)
        // In a real app, this would query the market. Here we look at the Knowledge Base.
        const portfolioIds = new Set(portfolio.map(l => l.company_number));
        const marketOpportunities = companies.filter(c =>
            !portfolioIds.has(c.company_number) &&
            (c.risk_band === 'Strong' || c.risk_band === 'Stable')
        );

        // 3. Match Logic
        const suggestions = [];

        sellCandidates.slice(0, 5).forEach(sell => {
            // Find a buyer in a different sector if possible to diversify
            const bestMatch = marketOpportunities.find(buy => buy.sector !== sell.sector);

            if (bestMatch) {
                // Remove matched buyer so we don't suggest same one twice
                const index = marketOpportunities.indexOf(bestMatch);
                if (index > -1) marketOpportunities.splice(index, 1);

                const riskDelta = (sell.score - bestMatch.score) * -1; // Positive means score improvement
                const spreadImpact = (6.0 - sell.spread); // Assumed target spread 6.0 for Stable

                suggestions.push({
                    type: 'Transfer',
                    sell_loan: sell,
                    buy_company: bestMatch,
                    rationale: `Divest ${sell.risk_band} risk (${sell.sector}) to acquire ${bestMatch.risk_band} asset in ${bestMatch.sector}.`,
                    impact: {
                        score_delta: riskDelta,
                        spread_delta: spreadImpact.toFixed(2)
                    }
                });
            }
        });

        logCallback("ReallocationAgent", "Ranking complete", `Generated ${suggestions.length} actionable suggestions`, "success");
        return suggestions;
    }
};
