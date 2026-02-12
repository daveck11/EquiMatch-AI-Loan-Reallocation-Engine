import pandas as pd
import numpy as np
import json
import os

# Load Companies
with open("public/data/companies.json", "r") as f:
    companies = json.load(f)

# Portfolio Setup
total_loans = 80
portfolio_size = min(len(companies), total_loans)
selected_companies = np.random.choice(companies, size=portfolio_size, replace=False)

portfolio_data = []
lender_id = "LENDER-001"

# We want exactly 10 misfits
# Misfit Type 1: High Risk, Low Spread (< 6%)
# Misfit Type 2: Strong Risk, High Spread (> 12%)
misfit_target_count = 10
misfits_generated = 0

print(f"Generating portfolio with {portfolio_size} loans (Targeting {misfit_target_count} misfits)...")

for idx, co in enumerate(selected_companies):
    # Default values
    score = co.get('score', 0)
    risk_band = co.get('risk_band', 'High')
    region = co.get('region', 'Unknown')
    
    # Financials
    base_exposure = co.get('revenue', 1000000) * 0.10
    exposure = int(min(max(base_exposure, 50000), 5000000))
    
    term = np.random.choice([12, 24, 36, 48, 60, 72])
    collateral = 1 if np.random.random() > 0.4 else 0
    util = round(np.random.uniform(0.60, 1.00), 2)
    
    # Pricing Logic
    # We force the first 10 companies to be misfits
    if misfits_generated < misfit_target_count:
        if misfits_generated < 5:
            # Type 1: Dangerous (Force High Risk data even if company is good, or just price it wrong)
            # To make it consistent with the "Company" view, we should ideally pick companies that ARE High Risk.
            # But since we are random sampling, we might not have enough "High" risk companies in the slice.
            # So we will FORCE the spread to be low, valid for the *existing* risk band?
            # No, if the company is "Strong" and we list it as "High" risk in the LOAN, that's data inconsistency.
            # We must respect the company's actual risk band for the columns 'score' and 'risk_band'.
            
            # If we want a misfit "High Risk / Low Spread", we need a High Risk company.
            # If the current company is NOT High Risk, we can't make it a Type 1 misfit easily without mocking the data.
            # However, for the sake of the demo, we process companies until we find suitable candidates or force it.
            
            # SIMPLIFICATION: We will assign the spread *regardless* of the risk band for standard ones,
            # but for misfits we need the combination.
            
            # Let's force the first 5 to have "Bad Pricing" relative to their *actual* band?
            # Actually, "Misfit" definition in frontend:
            # (risk_band === 'High' && spread < 6.0) || (risk_band === 'Strong' && spread > 12.0)
            
            # Since we can't easily change the company's risk band (it's in companies.json),
            # we will check the current company's band.
            
            if risk_band in ['High', 'Watch']:
                # Can be a Type 1 Misfit
                spread = np.random.uniform(3.5, 5.5) # Low spread
                misfits_generated += 1
            elif risk_band in ['Strong', 'Stable']:
                # Can be a Type 2 Misfit (Overpriced)
                spread = np.random.uniform(12.5, 14.5) # High spread
                misfits_generated += 1
            else:
                # Fallback standard
                spread = max(2.5, 15.0 - (score / 1000 * 13.0))
        else:
            # We need more misfits, try to fill the other bucket or just any misfit
             if risk_band in ['High', 'Watch']:
                spread = np.random.uniform(3.5, 5.5)
                misfits_generated += 1
             elif risk_band in ['Strong', 'Stable']:
                spread = np.random.uniform(12.5, 14.5)
                misfits_generated += 1
             else:
                spread = max(2.5, 15.0 - (score / 1000 * 13.0))
    else:
        # Standard Pricing
        s_base = 15.0 - (score / 1000 * 13.0)
        spread = round(s_base + np.random.uniform(-0.5, 0.5), 2)
        spread = max(2.50, spread)

    # Re-verify if this accidentally created a misfit (or if our distinct logic missed)
    # The Misfit counter above is approximate because we depend on the risk band availability.
    
    portfolio_data.append({
        "lender_id": lender_id,
        "loan_id": f"LOAN-{co['company_number']}",
        "company_number": co['company_number'],
        "company_name": co['company_name'],
        "sector": co['sector'],
        "region": region,
        "score": score,
        "risk_band": risk_band,
        "exposure": exposure,
        "spread": spread,
        "term_months": term,
        "collateral_flag": collateral,
        "utilisation": util,
        "rwa_density": 100 if risk_band in ['High', 'Watch'] else (50 if risk_band == 'Stable' else 20)
    })

# Convert
df = pd.DataFrame(portfolio_data)

# Count Misfits
final_misfits = []
for idx, row in df.iterrows():
    if (row['risk_band'] == 'High' and row['spread'] < 6.0):
        final_misfits.append(idx)
    elif (row['risk_band'] == 'Strong' and row['spread'] > 12.0):
         final_misfits.append(idx)

# If we don't have exactly 10, we force-modify the dataframe
current_count = len(final_misfits)
target = 10

if current_count < target:
    # Need to create more. 
    # Valid candidates for Type 1: High Risk companies not yet misfits
    # Valid candidates for Type 2: Strong Risk companies not yet misfits
    
    for idx, row in df.iterrows():
        if current_count >= target: break
        if idx in final_misfits: continue
        
        if row['risk_band'] == 'High':
            df.at[idx, 'spread'] = 4.5 # Make it Type 1
            final_misfits.append(idx)
            current_count += 1
        elif row['risk_band'] == 'Strong':
            df.at[idx, 'spread'] = 13.5 # Make it Type 2
            final_misfits.append(idx)
            current_count += 1

# If we still don't have enough (e.g. not enough High/Strong companies), 
# we might have to settle or hack the risk band (which creates data inconsistency with companies.json)
# But with 80 companies we should be fine.

output_path = "public/data/portfolio_sample.csv"
df.to_csv(output_path, index=False)

print(f"Generated {output_path} with {len(df)} loans.")
print(f"Final Misfit Count: {current_count}")
