import pandas as pd
import numpy as np
import json
import os

# Settings
INPUT_FILE = "Combined_UKFIN_Hackathon_Data.csv"
OUTPUT_DIR = "public/data"

os.makedirs(OUTPUT_DIR, exist_ok=True)

# 1. Load Data
# Using encoding='ISO-8859-1' or 'cp1252' is often safer for Excel-generated CSVs if utf-8 fails
try:
    companies = pd.read_csv(INPUT_FILE, encoding='ISO-8859-1')
except:
    companies = pd.read_csv(INPUT_FILE)

# 2. Data Cleaning & Mapping
# Map CSV columns to internal keys
# CSV Columns verification based on inspection:
# 'Turnover' -> revenue
# 'EBITDA' -> ebitda
# 'Operating Profit' -> operating_profit
# 'Net Assets' -> net_assets
# 'Total Assets' -> total_assets
# 'Total Current Assets' -> current_assets
# 'Total Current Liabilities' -> current_liabilities
# 'Bank Borrowings Current' + 'Bank Overdraft and LTL' -> total_debt (approximation)

def clean_currency(val):
    if pd.isna(val): return 0
    if isinstance(val, (int, float)): return val
    return float(str(val).replace(',', '').replace(' ', ''))

cols_to_clean = ['Turnover', 'EBITDA', 'Operating Profit', 'Net Assets', 
                 'Total Assets', 'Total Current Assets', 'Total Current Liabilities',
                 'Bank Borrowings Current', 'Bank Overdraft and LTL', 'Interest Expense']

for col in cols_to_clean:
    if col in companies.columns:
        companies[col] = companies[col].apply(clean_currency)
    else:
        companies[col] = 0

companies['revenue'] = companies['Turnover']
companies['ebitda'] = companies['EBITDA']
companies['operating_profit'] = companies['Operating Profit']
companies['net_assets'] = companies['Net Assets']
companies['total_assets'] = companies['Total Assets']
companies['current_assets'] = companies['Total Current Assets']
companies['current_liabilities'] = companies['Total Current Liabilities']
companies['company_name'] = companies['Company Name']
companies['company_number'] = companies['Company Number'].astype(str)
companies['sector'] = companies['Sector'].fillna('Unknown')
companies['region'] = companies['Region'].fillna('Unknown')

# Calculate Ratios
companies['total_debt'] = companies['Bank Borrowings Current'].fillna(0) + companies['Bank Overdraft and LTL'].fillna(0)

# Avoid division by zero
companies['ebitda_margin'] = companies.apply(lambda row: row['ebitda'] / row['revenue'] if row['revenue'] > 0 else 0, axis=1)
companies['current_ratio'] = companies.apply(lambda row: row['current_assets'] / row['current_liabilities'] if row['current_liabilities'] > 0 else 0, axis=1)
companies['debt_to_assets'] = companies.apply(lambda row: row['total_debt'] / row['total_assets'] if row['total_assets'] > 0 else 0, axis=1)
companies['bank_debt_to_ebitda'] = companies.apply(lambda row: row['total_debt'] / row['ebitda'] if row['ebitda'] > 0 else 99.0, axis=1)

# 3. Scoring Logic
def calculate_score(row):
    # Weights: Profitability 40%, Liquidity 30%, Leverage 30% (inverted)
    
    # Profitability (0 to 1) - using ebitda margin
    # Cap favorable margin at 30%
    prof_score = min(max((row['ebitda_margin'] + 0.10) / 0.40, 0), 1) * 400
    
    # Liquidity (0 to 1) - Current Ratio capped at 3
    liq_score = min(max((row['current_ratio'] - 0.5) / 2.5, 0), 1) * 300
    
    # Leverage (0 to 1) - Debt/Assets inverted (0 is good, 1 is bad)
    lev_input = min(max(row['debt_to_assets'], 0), 1)
    lev_score = (1 - lev_input) * 300
    
    score = int(prof_score + liq_score + lev_score)
    return min(max(score, 0), 999)

companies['score'] = companies.apply(calculate_score, axis=1)

def get_risk_band(score):
    if score >= 700: return "Strong"
    if score >= 500: return "Stable"
    if score >= 350: return "Watch"
    return "High"

companies['risk_band'] = companies['score'].apply(get_risk_band)

# Red Flags
def get_red_flags(row):
    flags = []
    if row['operating_profit'] < 0: flags.append("Operating Loss")
    if row['net_assets'] < 0: flags.append("Negative Equity")
    if row['current_ratio'] < 1: flags.append("Liquidity Strain")
    if row['debt_to_assets'] > 0.8: flags.append("High Leverage")
    if row['bank_debt_to_ebitda'] > 6: flags.append("Excessive Debt/EBITDA")
    return flags

companies['red_flags'] = companies.apply(get_red_flags, axis=1)

# 4. Computing Benchmarks (Percentiles per sector)
benchmarks = {}
metrics = ['ebitda_margin', 'current_ratio', 'debt_to_assets']

for sector in companies['sector'].unique():
    sector_df = companies[companies['sector'] == sector]
    # Skip sectors with too few data points if needed, but for now keep all
    if len(sector_df) < 1: continue

    benchmarks[sector] = {}
    for m in metrics:
        benchmarks[sector][m] = {
            "p25": round(sector_df[m].quantile(0.25), 4),
            "p50": round(sector_df[m].quantile(0.50), 4),
            "p75": round(sector_df[m].quantile(0.75), 4)
        }

# 5. Save Outputs
# Final field selection for JSON
output_fields = [
    'company_number', 'company_name', 'sector', 'region', 'revenue', 'ebitda', 
    'operating_profit', 'net_assets', 'total_assets', 'total_debt',
    'current_assets', 'current_liabilities', 'ebitda_margin', 'current_ratio',
    'debt_to_assets', 'bank_debt_to_ebitda', 'score', 'risk_band', 'red_flags'
]

# Ensure we have these columns
companies_final = companies[output_fields].copy()

# Round floats for JSON
float_cols = ['ebitda_margin', 'current_ratio', 'debt_to_assets', 'bank_debt_to_ebitda']
for col in float_cols:
    companies_final[col] = companies_final[col].round(4)

companies_out = companies_final.to_dict(orient='records')

with open(f"{OUTPUT_DIR}/companies.json", "w") as f:
    json.dump(companies_out, f, indent=2)

# Benchmarks JSON
with open(f"{OUTPUT_DIR}/benchmarks.json", "w") as f:
    json.dump(benchmarks, f, indent=2)

# Schema/Notes
schema_notes = {
    "generated_at": pd.Timestamp.now().isoformat(),
    "source_file": INPUT_FILE,
    "risk_bands": {
        "Strong": "700+",
        "Stable": "500-699",
        "Watch": "350-499",
        "High": "<350"
    }
}
with open(f"{OUTPUT_DIR}/schema_notes.json", "w") as f:
    json.dump(schema_notes, f, indent=2)

print(f"Pre-processing complete. Processed {len(companies_out)} companies using {INPUT_FILE}.")

