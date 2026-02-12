# EquiMatch

**EquiMatch** (formerly Inclusive AI Loan Reallocation Engine) is a Multi-Agent System designed to optimize SME capital allocation.

## Features

- **Market Terminal**: Real-time SME risk scoring and benchmarking.
- **Portfolio Diagnostics**: Concentration analysis and risk distribution.
- **Reallocation Sandbox**: AI-driven seller/buyer matchmaking.
- **Inclusion Dashboard**: Tracking RAAR (Risk-Adjusted Allocation Ratio) and regional impact.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173)

## Data Pipeline

The app uses pre-processed data generated from Excel. To regenerate:
```bash
python scripts/preprocess_gfa.py
```
