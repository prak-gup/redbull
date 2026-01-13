# SYNC Red Bull Media Optimizer

Impact Attribution & Scenario Planning Platform v2.0

## Features

- **KPI Selection**: Choose between Searches or Add-to-Cart metrics
- **Baseline & Decomposition**: Overall baseline with TV vs Digital breakdown
- **TV Genre Analysis**: Hierarchical view of TV genres → channels
- **Digital Platform Analysis**: YouTube and JioHotstar impact attribution
- **Impact-Focused**: Uses impact metrics (not reach) for attribution
- **Baseline Scenario**: TV and JioHotstar spends are zero in baseline (only YouTube has spend)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Project Structure

```
├── app/
│   ├── api/              # API routes for CSV data
│   ├── page.tsx          # Main application component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── lib/
│   ├── config.ts         # Configuration constants
│   ├── data-processor.ts # Data processing utilities
│   └── utils.ts          # Helper functions
├── input.csv             # Media data (impressions, spends)
├── KPI.csv               # KPI data (searches, ATC)
└── reach_per.csv         # Channel reach percentages
```

## Key Concepts

### Impact Attribution

The platform uses **impact-based attribution** with propensity weighting:
- Reach numbers are used only for propensity calculation (not displayed)
- Impact is calculated using impressions × propensity index
- Attribution is based on impact shares, not reach shares

### Baseline Scenario

In the baseline scenario:
- **TV Spend**: ₹0 (zero)
- **JioHotstar Spend**: ₹0 (zero)  
- **YouTube Spend**: Actual spend from data

This represents the "no TV, no JioHotstar" baseline for comparison.

### Scenario Planning

Adjust multipliers to simulate different budget allocations:
- YouTube multiplier: 0.5x to 2.0x
- JioHotstar multiplier: 0.5x to 2.0x
- TV Genre multipliers: Adjust by genre
- Channel multipliers: Fine-tune individual channels

## Methodology

See `METHODOLOGY.md` for detailed attribution methodology.

## License

Proprietary - WPP Red Bull Team
