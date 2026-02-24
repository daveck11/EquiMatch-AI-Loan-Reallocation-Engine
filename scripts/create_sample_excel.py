import pandas as pd
import numpy as np
import os

# Create data/raw directory if it doesn't exist
os.makedirs("data/raw", exist_ok=True)

# Define sectors and sample companies
sectors = {
    "Manufacturing": 50,
    "Retail": 40,
    "Technology": 30,
    "Construction": 20,
    "Healthcare": 20
}

# Helper to generate random financial data
def generate_company(sector, i):
    company_id = f"EQM-{sector[:3].upper()}-{1000+i}"
    # Randomize financials to create variety of scores
    revenue = np.random.randint(1_000_000, 50_000_000)
    ebitda_margin = np.random.uniform(-0.10, 0.30) # Some negative
    operating_margin = ebitda_margin - np.random.uniform(0.01, 0.05)
    
    current_ratio = np.random.uniform(0.5, 3.0)
    quick_ratio = current_ratio * np.random.uniform(0.5, 0.9)
    debt_to_assets = np.random.uniform(0.0, 1.2) # Some high leverage
    
    ebitda = revenue * ebitda_margin
    bank_debt = (revenue * 0.5) * np.random.uniform(0.0, 1.5)
    bank_debt_to_ebitda = bank_debt / ebitda if ebitda > 0 else 99.0
    
    net_assets = (revenue * 0.3) * np.random.uniform(0.8, 1.5)
    if np.random.random() < 0.05: net_assets = -1000 # Few insolvents
    
    operating_profit = revenue * operating_margin

    return {
        "company_number": company_id,
        "company_name": f"{sector} Co {i}",
        "sector": sector,
        "revenue": int(revenue),
        "ebitda": int(ebitda),
        "operating_profit": int(operating_profit),
        "net_assets": int(net_assets),
        "total_assets": int(revenue * 0.8),
        "total_debt": int(bank_debt),
        "current_assets": int(revenue * 0.4),
        "current_liabilities": int((revenue * 0.4) / current_ratio),
        # Raw inputs that might be needed or pre-calculated
        "ebitda_margin": round(ebitda_margin, 4),
        "operating_margin": round(operating_margin, 4),
        "current_ratio": round(current_ratio, 2),
        "quick_ratio": round(quick_ratio, 2),
        "debt_to_assets": round(debt_to_assets, 2),
        "bank_debt_to_ebitda": round(bank_debt_to_ebitda, 2)
    }

# Create Excel writer
writer = pd.ExcelWriter("data/raw/equimatch_sample.xlsx", engine='openpyxl')

all_companies = []

for sector, count in sectors.items():
    sector_data = [generate_company(sector, i) for i in range(count)]
    df = pd.DataFrame(sector_data)
    # Save to sheet
    df.to_excel(writer, sheet_name=sector, index=False)
    all_companies.extend(sector_data)

writer.close()
print("Generated data/raw/equimatch_sample.xlsx with", len(all_companies), "companies.")

# Generate Sample Portfolio
portfolio_companies = np.random.choice(all_companies, size=int(len(all_companies)*0.4), replace=False)
portfolio_data = []
for co in portfolio_companies:
    portfolio_data.append({
        "lender_id": "LENDER-001",
        "loan_id": f"LOAN-{co['company_number']}",
        "company_number": co['company_number'],
        "exposure": np.random.randint(50_000, 1_000_000),
        "spread": round(np.random.uniform(3.5, 15.0), 2),
        "term_months": np.random.choice([12, 24, 36, 48, 60]),
        "collateral_flag": np.random.choice([0, 1], p=[0.3, 0.7]),
        "utilisation": round(np.random.uniform(0.5, 1.0), 2),
        "region": np.random.choice(["North", "South", "East", "West", "London"])
    })

pd.DataFrame(portfolio_data).to_csv("public/data/portfolio_sample.csv", index=False)
print("Generated public/data/portfolio_sample.csv with", len(portfolio_data), "loans.")
