export const PortfolioDiagnosticsAgent = {
    name: "PortfolioDiagnosticsAgent",

    parseCSV: (fileContent, logCallback) => {
        logCallback("PortfolioDiagnosticsAgent", "Parsing Portfolio CSV", "Reading columns and validating schema");

        const lines = fileContent.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim());

        const data = lines.slice(1).map(line => {
            // Regex to match CSV fields, respecting quotes
            const values = [];
            let match;
            // Matches quoted string OR non-comma sequence
            const regex = /(?:^|,)(?:"([^"]*)"|([^,]*))/g;

            while ((match = regex.exec(line)) !== null) {
                // match[1] is quoted content, match[2] is unquoted
                let val = match[1] !== undefined ? match[1] : match[2];
                values.push(val?.trim());
            }

            const entry = {};
            // Filter out empty matches if any (regex can be tricky) or map by index
            // With this regex, the first match might capture the delimiter for subsequent fields
            // Simpler approach for this specific issue:

            // Re-implementing a robust split:
            const rawValues = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
            // Actually, the previous regex approach in while loop is standard but tricky to inline.

            // Let's use a proven simple parser for lines:
            const row = [];
            let inQuote = false;
            let current = '';
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                if (char === '"') {
                    inQuote = !inQuote;
                } else if (char === ',' && !inQuote) {
                    row.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            row.push(current.trim());

            headers.forEach((h, i) => entry[h] = row[i]);

            // Type conversions
            entry.exposure = parseFloat(entry.exposure);
            entry.spread = parseFloat(entry.spread);
            return entry;
        });

        logCallback("PortfolioDiagnosticsAgent", "Data ingestion complete", `Loaded ${data.length} loan records`, "success");
        return data;
    },

    analyzePortfolio: (portfolio, companies, logCallback) => {
        logCallback("PortfolioDiagnosticsAgent", "Running Diagnostics", "Analyzing concentration and risk vectors");

        // Enrich with company data (scores)
        const enriched = portfolio.map(loan => {
            const company = companies.find(c => c.company_number === loan.company_number);
            return { ...loan, ...company }; // merges risk_band, score, sector
        });

        // 1. Sector Concentration
        const updatedSectorExposure = {};
        let totalExposure = 0;

        enriched.forEach(loan => {
            const sector = loan.sector || 'Unmapped';
            if (!updatedSectorExposure[sector]) updatedSectorExposure[sector] = 0;
            updatedSectorExposure[sector] += loan.exposure;
            totalExposure += loan.exposure;
        });

        const concentration = Object.entries(updatedSectorExposure).map(([name, value]) => ({
            name,
            value,
            percent: (value / totalExposure) * 100
        })).sort((a, b) => b.value - a.value);

        // 2. Risk Distribution
        const riskBuckets = { Strong: 0, Stable: 0, Watch: 0, High: 0 };
        enriched.forEach(loan => {
            const band = loan.risk_band || 'Unknown';
            if (riskBuckets[band] !== undefined) riskBuckets[band] += loan.exposure;
        });

        const riskDistribution = Object.entries(riskBuckets).map(([name, value]) => ({
            name,
            value
        }));

        // 3. Misfit Flags (e.g. Low Spread but High Risk)
        const misfits = enriched.filter(loan => {
            // Logic: High Risk but Spread < 6% or Strong but Spread > 12%
            if (loan.risk_band === 'High' && loan.spread < 6.0) return true;
            if (loan.risk_band === 'Strong' && loan.spread > 12.0) return true;
            return false;
        });

        logCallback("PortfolioDiagnosticsAgent", "Diagnostics complete", {
            total_exposure: totalExposure,
            top_sector: concentration[0]?.name,
            misfit_count: misfits.length
        }, "success");

        return {
            enriched,
            totalExposure,
            concentration,
            riskDistribution,
            misfits
        };
    }
};
