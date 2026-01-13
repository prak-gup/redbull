# SYNC Cross-Media Attribution & Optimization Methodology
## For Sparse Conversion Data Environments

**Version:** 1.0 (Directional Analysis)  
**Date:** January 2026  
**Prepared for:** Red Bull Cross-Media Campaign Analysis

---

## Executive Summary

This document outlines SYNC's methodology for attributing incremental Search and Add-to-Cart (ATC) outcomes across 70+ TV channels and digital platforms (YouTube, JioHotstar) in a sparse data environment. The approach uses **heuristic attribution with adstock carryover effects** to provide both **horizontal** (medium-level) and **vertical** (channel-level) insights, enabling budget optimization while acknowledging current data limitations.

**Key Deliverables:**
- Daily-level attribution of incremental Search and ATC to TV channels and digital platforms
- ₹1 sensitivity analysis for budget reallocation scenarios
- Hierarchical attribution: Genre-level (L1) → Channel-level (L2) breakdown
- Optimization engine with reach constraints

**Current Phase:** Directional analysis (v1.0)  
**Future Phase:** Statistical calibration (v2.0) with 2-3 years of historical data

---

## 1. Problem Statement

### 1.1 Data Environment

**Available Data:**
- **KPI Granularity:** Daily or hourly-level Search volume and ATC counts
- **TV Channels:** 70+ channels across multiple markets and genres
- **Digital Platforms:** YouTube and JioHotstar
- **Campaign Duration:** Single campaign period (typically 14-30 days)
- **ATC Characteristics:** Sparse, zero-inflated data (many days with zero or minimal conversions)

**Data Constraints:**
- Limited time series (single campaign window)
- No historical calibration data (2-3 years needed for robust statistical modeling)
- Sparse ATC events make traditional regression models unstable
- Hourly-level modeling would produce unreliable coefficients

### 1.2 Business Requirements

**Attribution Needs:**
1. **Horizontal Integration:** Attribute outcomes to medium-level (TV vs YouTube vs JioHotstar)
2. **Vertical Integration:** Attribute TV outcomes to individual channels (70+ channels)
3. **Hierarchical Modeling:** Group channels into 4-5 genres for L1 analysis, then drill down to channel-level (L2)
4. **Optimization:** Enable ₹1 sensitivity analysis for budget reallocation scenarios

**Key Questions:**
- Which TV channels drive incremental Search and ATC?
- What is the relative efficiency of TV vs YouTube vs JioHotstar?
- How should budget be reallocated across channels/platforms to maximize outcomes?
- What is the impact of shifting ₹1 from Channel A to Channel B?

---

## 2. Methodology Overview

### 2.1 Core Philosophy

**Principle:** Use **heuristic attribution with deterministic carryover effects** rather than fitting fragile statistical models to sparse data.

**Why This Approach:**
- Avoids unstable regression coefficients from sparse ATC data
- Provides explainable, deterministic attribution logic
- Enables immediate directional insights without requiring 2-3 years of calibration data
- Maintains consistency between Search and ATC attribution
- Handles zero-inflation gracefully without model collapse

**Trade-off:** Current outputs are **directional** rather than statistically calibrated. Calibration will be added in v2.0 once sufficient historical data is available.

### 2.2 Two-Stage Attribution Engine

The methodology separates attribution into two interconnected stages:

1. **Stage 1: Search Attribution** (More stable signal)
   - Attributes incremental Search to TV channels and digital platforms
   - Uses media pressure shares with adstock carryover

2. **Stage 2: ATC Attribution** (Sparse signal, downstream)
   - Attributes incremental ATC using Search attribution as a foundation
   - Splits ATC into "Search-led" vs "Direct media" paths
   - Ensures consistency with Search attribution

---

## 3. Detailed Methodology

### 3.1 Data Aggregation & Preprocessing

#### 3.1.1 Temporal Aggregation

**Decision:** Aggregate to **daily level** for attribution (not hourly)

**Rationale:**
- Daily aggregation reduces zero-inflation problem
- Maintains sufficient variance (weekday vs weekend patterns)
- More stable for sparse ATC data
- Hourly data can exist for TV spot narratives but not needed for ATC attribution

**Process:**
- Sum TV GRPs and spends per day per channel
- Aggregate digital impressions and spend to daily level
- Align Search and ATC KPIs to daily series

#### 3.1.2 Baseline Estimation

**Objective:** Establish "organic" or "non-campaign" baseline levels for Search and ATC

**Method: Weekday Rolling Median Baseline**

For each day-of-week (Monday through Sunday), compute:
```
Baseline_Search[t] = Rolling median of Search values for that weekday
Baseline_ATC[t] = Rolling median of ATC values for that weekday
```

**Window:** 4-week rolling window (adjustable)

**Why Day-of-Week Specific:**
- Accounts for natural weekly patterns (weekend spikes, weekday dips)
- More stable than global baseline
- Handles seasonality within week

**Alternative (if pre-campaign data available):**
- Use pre-campaign period as baseline anchor
- Blend with rolling median for campaign period

#### 3.1.3 Incremental KPI Calculation

```
IncSearch[t] = max(0, Search[t] - Baseline_Search[t])
IncATC[t] = max(0, ATC[t] - Baseline_ATC[t])
```

**Note:** Negative increments are set to zero (no negative lift assumption)

---

### 3.2 Adstock Carryover Effects

#### 3.2.1 Concept

Media exposure has delayed effects. A TV ad shown on Day t influences outcomes on Day t, t+1, and t+2. This is modeled using **adstock weights** (deterministic, not fitted).

#### 3.2.2 Default Adstock Weights

**TV Channels:**
- Day t: 0.6 (60% immediate effect)
- Day t-1: 0.3 (30% carryover)
- Day t-2: 0.1 (10% carryover)
- **Total:** 1.0

**YouTube:**
- Day t: 0.7 (70% immediate)
- Day t-1: 0.3 (30% carryover)
- **Total:** 1.0

**JioHotstar:**
- Day t: 0.5 (50% immediate)
- Day t-1: 0.3 (30% carryover)
- Day t-2: 0.2 (20% carryover)
- **Total:** 1.0

**Search → ATC (downstream effect):**
- Day t: 0.7 (70% same-day)
- Day t+1: 0.3 (30% next-day)
- **Total:** 1.0

#### 3.2.3 Effective Pressure Calculation

For each day t and each media type:

```
TV_eff[t] = Σ (TV_GRP[channel][t] × 0.6 + TV_GRP[channel][t-1] × 0.3 + TV_GRP[channel][t-2] × 0.1)
YT_eff[t] = YT_Imps[t] × 0.7 + YT_Imps[t-1] × 0.3
JHS_eff[t] = JHS_Imps[t] × 0.5 + JHS_Imps[t-1] × 0.3 + JHS_Imps[t-2] × 0.2
```

**Note:** These weights are **defaults** based on industry norms and SYNC panel insights. They can be tuned with client feedback or calibrated in v2.0 with historical data.

---

### 3.3 Stage 1: Search Attribution

#### 3.3.1 Horizontal Attribution (Medium-Level)

**Goal:** Allocate incremental Search to TV vs YouTube vs JioHotstar

**Method: Proportional Allocation Based on Effective Pressure**

For each day t:

```
Total_eff[t] = TV_eff[t] + YT_eff[t] + JHS_eff[t]

TV_share[t] = TV_eff[t] / Total_eff[t]
YT_share[t] = YT_eff[t] / Total_eff[t]
JHS_share[t] = JHS_eff[t] / Total_eff[t]
```

Then:
```
IncSearch_TV[t] = IncSearch[t] × TV_share[t]
IncSearch_YT[t] = IncSearch[t] × YT_share[t]
IncSearch_JHS[t] = IncSearch[t] × JHS_share[t]
```

#### 3.3.2 Vertical Attribution (TV Channel-Level)

**Goal:** Allocate TV's incremental Search to individual channels

**Method: Channel-Level Effective Pressure Shares**

For each TV channel c:

```
TV_channel_eff[c][t] = Channel_GRP[c][t] × 0.6 + Channel_GRP[c][t-1] × 0.3 + Channel_GRP[c][t-2] × 0.1

TV_total_eff[t] = Σ TV_channel_eff[c][t] across all channels

Channel_share[c][t] = TV_channel_eff[c][t] / TV_total_eff[t]
```

Then:
```
IncSearch_Channel[c][t] = IncSearch_TV[t] × Channel_share[c][t]
```

**Aggregation:**
- Daily attribution summed across campaign period for channel totals
- Can be aggregated by genre for L1 analysis

#### 3.3.3 Hierarchical Attribution (Genre-Level L1)

**Grouping:** Channels grouped into 4-5 genres:
- Hindi GEC (General Entertainment Channels)
- Regional GEC (AP, TN, KAR, KER, WB, etc.)
- Movies
- News (if applicable)
- Others

**Process:**
1. Compute genre-level effective pressure by summing channel-level pressures within genre
2. Allocate TV Search attribution to genres using genre pressure shares
3. Then allocate genre attribution to channels within genre

**Use Case:** L1 analysis provides stable genre-level insights before drilling into 70+ channels

---

### 3.4 Stage 2: ATC Attribution

#### 3.4.1 Incremental ATC Calculation

Same as Search:
```
IncATC[t] = max(0, ATC[t] - Baseline_ATC[t])
```

#### 3.4.2 Dual-Path Attribution Framework

**Concept:** ATC conversions come from two causal paths:

1. **Search-Led Path:** Media → Incremental Search → ATC
   - User sees ad, searches brand, then adds to cart
   - Measurable via Search attribution

2. **Direct Media Path:** Media → ATC (without visible Search spike)
   - User sees ad, directly adds to cart
   - Not captured in Search signal

**Why This Matters:**
- Some conversions are directly driven by media without Search intermediary
- Attribution must account for both paths
- Ensures consistency: Search-led ATC uses Search attribution shares

#### 3.4.3 Search-Led Share Calculation

**Step 1: Compute Search Effect**

```
Search_eff[t] = 0.7 × IncSearch[t] + 0.3 × IncSearch[t-1]
```

**Step 2: Compute Stabilizer Constant**

To prevent division by zero on low-Search days:

```
k = Percentile_60(Search_eff) + small_epsilon
```

**Step 3: Compute Search-Led Share**

```
SearchLedShare[t] = clamp(Search_eff[t] / (Search_eff[t] + k), 0.2, 0.8)
```

**Bounds:** 20% to 80% (prevents extreme allocations)

**Rationale:**
- High Search effect → Higher Search-led share
- Low Search effect → Lower Search-led share (more direct media)
- Bounds ensure reasonable allocation even on extreme days

#### 3.4.4 ATC Path Allocation

```
IncATC_searchled[t] = IncATC[t] × SearchLedShare[t]
IncATC_direct[t] = IncATC[t] × (1 - SearchLedShare[t])
```

#### 3.4.5 Media Attribution of ATC

**Search-Led ATC Attribution:**
- Uses Search attribution shares (from Stage 1)
- Ensures consistency: channels that drove Search also get credit for Search-led ATC

```
IncATC_searchled_TV[t] = IncATC_searchled[t] × TV_share[t]
IncATC_searchled_YT[t] = IncATC_searchled[t] × YT_share[t]
IncATC_searchled_JHS[t] = IncATC_searchled[t] × JHS_share[t]
```

**Direct ATC Attribution:**
- Uses media effective pressure shares (same as Search attribution)
- Assumes direct media influence proportional to media pressure

```
IncATC_direct_TV[t] = IncATC_direct[t] × TV_share[t]
IncATC_direct_YT[t] = IncATC_direct[t] × YT_share[t]
IncATC_direct_JHS[t] = IncATC_direct[t] × JHS_share[t]
```

**Total ATC Attribution:**
```
IncATC_TV[t] = IncATC_searchled_TV[t] + IncATC_direct_TV[t]
IncATC_YT[t] = IncATC_searchled_YT[t] + IncATC_direct_YT[t]
IncATC_JHS[t] = IncATC_searchled_JHS[t] + IncATC_direct_JHS[t]
```

#### 3.4.6 Channel-Level ATC Attribution

**Within TV:** Allocate TV ATC to channels using same channel shares as Search:

```
IncATC_Channel[c][t] = IncATC_TV[t] × Channel_share[c][t]
```

**Aggregation:** Sum across campaign period for channel totals

---

### 3.5 Efficiency Metrics

#### 3.5.1 Spend Normalization

For each medium/channel:

```
IncSearch_per_1Lakh = IncSearch_total / (Spend_total / 1,00,000)
IncATC_per_1Lakh = IncATC_total / (Spend_total / 1,00,000)
```

**Interpretation:** Incremental outcomes per ₹1 lakh spend

#### 3.5.2 Cost Per Incremental Outcome

```
CPIS (Cost Per Incremental Search) = Spend_total / IncSearch_total
CPIA (Cost Per Incremental ATC) = Spend_total / IncATC_total
```

---

### 3.6 Optimization Engine: ₹1 Sensitivity Analysis

#### 3.6.1 Concept

Simulate impact of shifting ₹1 from one channel/platform to another.

#### 3.6.2 Process

**Step 1: Convert Spend Delta to Exposure Delta**

For TV channel:
```
ΔGRP = ₹1 / CPP_channel
```

For Digital platform:
```
ΔImpressions = ₹1 / CPM_platform
```

**Step 2: Update Effective Pressures**

Apply adstock weights to exposure deltas:
```
ΔTV_eff[t] = ΔGRP × adstock_weights
ΔYT_eff[t] = ΔImpressions × adstock_weights
```

**Step 3: Recompute Attribution**

- Recalculate media pressure shares
- Reallocate incremental Search and ATC
- Compute new totals

**Step 4: Compute Deltas**

```
ΔIncSearch = IncSearch_new - IncSearch_baseline
ΔIncATC = IncATC_new - IncATC_baseline
```

#### 3.6.3 Reach Constraints

**TV Reach Constraint:**
- When reallocating TV budget, maintain total TV GRPs constant
- Use reach-per-GRP curves (SYNC panel norms) to ensure reach ≥ baseline
- Prevent "optimization by killing reach"

**Implementation:**
- If TV channel multiplier changes, scale all TV channels proportionally to maintain total GRPs
- Or: Enforce minimum GRP thresholds per channel cluster

**Digital Constraint:**
- Optional: Maintain digital spend at ~30% of total (or ±5% tolerance)
- Can be overridden for scenario analysis

---

## 4. Hierarchical Modeling Structure

### 4.1 L1: Genre-Level Analysis

**Purpose:** Stable, high-level insights before drilling into 70+ channels

**Genres:**
1. **Hindi GEC** (Star Plus, Sony Sab, Colors, Zee TV, Sony TV, etc.)
2. **Regional GEC** (AP: Zee Telugu, Star Maa; TN: Sun TV, Star Vijay; etc.)
3. **Movies** (Star Gold, Z Cinema, Sony Max, etc.)
4. **News** (if applicable)
5. **Others** (Specialty channels)

**Outputs:**
- Genre-level incremental Search and ATC
- Genre-level efficiency metrics (per ₹1L)
- Genre-level budget allocation recommendations

### 4.2 L2: Channel-Level Analysis

**Purpose:** Detailed channel performance for optimization

**Outputs:**
- Channel-level incremental Search and ATC
- Channel-level efficiency rankings
- Channel-level ₹1 sensitivity analysis

**Aggregation:** Channels can be rolled up to genres for L1 analysis

---

## 5. Limitations & Assumptions

### 5.1 Current Limitations (v1.0)

**1. Directional Analysis Only**
- Current outputs are **directional** and **relative**, not absolute calibrated values
- Suitable for budget reallocation decisions but not for absolute ROI prediction
- **Mitigation:** Clearly labeled as "directional" in all outputs

**2. Default Adstock Weights**
- Adstock weights are defaults based on industry norms and SYNC panel insights
- Not calibrated to client-specific data
- **Mitigation:** Can be tuned with client feedback; will be calibrated in v2.0

**3. Baseline Estimation Assumptions**
- Rolling median baseline assumes no long-term trends within campaign period
- May not capture external factors (competitor activity, seasonality)
- **Mitigation:** Can incorporate pre-campaign baseline if available

**4. Search-Led Share Heuristic**
- Search-led share calculation uses stabilizer constant (k) that may need tuning
- Bounds (20%-80%) are assumptions, not data-driven
- **Mitigation:** Can be adjusted based on business logic; will be calibrated in v2.0

**5. Single Campaign Window**
- Limited to one campaign period (14-30 days typically)
- Cannot capture long-term effects or cross-campaign learning
- **Mitigation:** Will be addressed in v2.0 with 2-3 years of data

**6. Reach Constraint Simplification**
- Reach constraints use SYNC panel norms, not client-specific reach curves
- May not perfectly match client's actual reach
- **Mitigation:** Can incorporate client reach data if available

**7. No Competitive Effects**
- Does not account for competitor media activity
- May over/under-attribute in competitive periods
- **Mitigation:** Can incorporate competitive data if available

**8. Digital Spend Assumption**
- Digital spend typically assumed at 30% of total (can be overridden)
- CPMs are defaults or client-provided
- **Mitigation:** Uses actual client data when available

### 5.2 Data Requirements

**Minimum Required:**
- Daily Search volume (campaign period)
- Daily ATC counts (campaign period)
- TV channel GRPs by day
- TV channel spends (or CPPs)
- Digital impressions/spend by day (YouTube, JioHotstar)

**Optional (Enhancement):**
- Pre-campaign baseline data
- Hourly-level data (for spot-level narratives)
- Client-specific reach curves
- Competitive media data
- External factors (promotions, events)

### 5.3 Future Enhancements (v2.0)

**With 2-3 Years of Historical Data:**

1. **Statistical Calibration**
   - Calibrate adstock weights using time series regression
   - Estimate baseline trends using historical patterns
   - Calibrate Search-led share using historical Search-ATC relationships

2. **Advanced Modeling**
   - Hierarchical Bayesian models for channel-level effects
   - Machine learning for non-linear carryover effects
   - Causal inference methods (synthetic controls, difference-in-differences)

3. **Robustness Testing**
   - Cross-validation across multiple campaigns
   - Sensitivity analysis on key assumptions
   - Confidence intervals on attribution estimates

4. **Competitive Effects**
   - Incorporate competitor media activity
   - Market share dynamics
   - Share-of-voice adjustments

---

## 6. Outputs & Deliverables

### 6.1 Attribution Tables

**Horizontal Attribution:**
- Medium-level incremental Search and ATC
- Medium-level efficiency metrics
- Medium-level spend allocation

**Vertical Attribution:**
- Channel-level incremental Search and ATC (all 70+ channels)
- Channel-level efficiency rankings
- Genre-level rollups (L1)

### 6.2 Visualization Dashboards

**Daily Time Series:**
- Baseline vs Observed Search/ATC
- Incremental Search/ATC by medium
- Media pressure over time

**Attribution Charts:**
- Stacked bar charts: Medium-level attribution
- Waterfall charts: Channel-level attribution
- Efficiency scatter plots: Spend vs Outcomes

### 6.3 Optimization Scenarios

**₹1 Sensitivity Analysis:**
- Impact of shifting ₹1 from Channel A to Channel B
- Impact of increasing/decreasing digital spend
- Impact of reallocating TV budget across genres

**Scenario Outputs:**
- ΔIncremental Search
- ΔIncremental ATC
- ΔEfficiency metrics
- Reach constraint status

---

## 7. Validation & Quality Assurance

### 7.1 Internal Validation

**Checks:**
1. Attribution sums match total incremental KPIs
2. Channel attribution sums match TV attribution
3. Search-led + Direct ATC = Total ATC
4. No negative attributions (enforced by max(0, ...) logic)
5. Efficiency metrics are reasonable (spot-check against industry norms)

### 7.2 Business Logic Validation

**Checks:**
1. High-Search days should have higher Search-led ATC share
2. High-media-pressure days should drive higher incremental Search
3. Channel rankings should align with spend allocation (roughly)
4. Weekend patterns should be reflected in baselines

### 7.3 Sensitivity Analysis

**Tests:**
1. Vary adstock weights (±20%) and observe impact on attribution
2. Vary Search-led share bounds and observe impact
3. Vary baseline window size and observe impact

---

## 8. Implementation Roadmap

### 8.1 Phase 1: Current (v1.0) - Directional Analysis

**Timeline:** Immediate  
**Deliverables:**
- Heuristic attribution engine
- Daily-level attribution outputs
- ₹1 sensitivity simulator
- Visualization dashboards

**Use Case:** Budget reallocation decisions, channel performance ranking

### 8.2 Phase 2: Future (v2.0) - Statistical Calibration

**Timeline:** After 2-3 years of data collection  
**Deliverables:**
- Calibrated adstock weights
- Calibrated baseline models
- Confidence intervals on attribution
- Advanced optimization algorithms

**Use Case:** Absolute ROI prediction, long-term strategy

---

## 9. Client Pitch: Methodology Summary

### 9.1 The Challenge

In today's fragmented media landscape, understanding which channels drive conversions is critical. However, sparse Add-to-Cart (ATC) data—common in many campaigns—makes traditional attribution models unstable. With 70+ TV channels and multiple digital platforms, you need both **horizontal** (medium-level) and **vertical** (channel-level) insights to optimize budget allocation.

### 9.2 Our Solution

SYNC's **Heuristic Attribution Framework** provides robust, explainable attribution even with sparse data. The methodology:

1. **Uses Daily Aggregation:** Reduces zero-inflation while maintaining sufficient variance
2. **Applies Adstock Carryover:** Models delayed media effects using industry-validated weights
3. **Separates Search and ATC Attribution:** Uses stable Search signal to inform sparse ATC attribution
4. **Provides Hierarchical Insights:** Genre-level (L1) → Channel-level (L2) breakdown
5. **Enables Optimization:** ₹1 sensitivity analysis with reach constraints

### 9.3 Key Benefits

**Immediate Value:**
- **Directional Attribution:** Understand which channels/platforms drive outcomes (relative performance)
- **Budget Optimization:** Reallocate budget based on efficiency rankings
- **Scenario Planning:** Simulate impact of budget shifts before committing

**Future Value (v2.0):**
- **Statistical Calibration:** With 2-3 years of data, calibrate weights and provide confidence intervals
- **Absolute ROI Prediction:** Move from directional to absolute ROI estimates
- **Advanced Optimization:** Machine learning-enhanced optimization algorithms

### 9.4 Transparency & Limitations

We are transparent about current limitations:

- **Directional Analysis:** Current outputs are relative, not absolute calibrated values
- **Default Weights:** Adstock weights are industry defaults (will be calibrated in v2.0)
- **Single Campaign:** Limited to one campaign window (will expand with historical data)

**Our Commitment:**
- Clear labeling of all assumptions and limitations
- Regular updates as more data becomes available
- Continuous refinement based on client feedback

### 9.5 Next Steps

1. **Data Collection:** Provide daily Search, ATC, TV GRPs, and digital spend data
2. **Baseline Analysis:** Run initial attribution analysis (1-2 weeks)
3. **Review & Refinement:** Review outputs, tune assumptions if needed
4. **Optimization Scenarios:** Generate budget reallocation recommendations
5. **Ongoing Monitoring:** Track performance and refine as more campaigns are completed

---

## 10. Appendix

### 10.1 Glossary

- **ATC:** Add-to-Cart (conversion metric)
- **Adstock:** Carryover effect of media exposure over time
- **CPP:** Cost Per Point (TV metric, cost per GRP)
- **CPM:** Cost Per Mille (digital metric, cost per 1000 impressions)
- **GRP:** Gross Rating Point (TV exposure metric)
- **Horizontal Attribution:** Medium-level attribution (TV vs YouTube vs JioHotstar)
- **Vertical Attribution:** Channel-level attribution (individual TV channels)
- **L1:** Level 1 (Genre-level analysis)
- **L2:** Level 2 (Channel-level analysis)
- **Search-Led ATC:** ATC conversions attributed to Search signal
- **Direct ATC:** ATC conversions attributed directly to media (without Search)

### 10.2 Default Parameters

**Adstock Weights:**
- TV: [0.6, 0.3, 0.1] (t, t-1, t-2)
- YouTube: [0.7, 0.3] (t, t-1)
- JioHotstar: [0.5, 0.3, 0.2] (t, t-1, t-2)
- Search→ATC: [0.7, 0.3] (t, t+1)

**Search-Led Share:**
- Stabilizer constant (k): 60th percentile of Search_eff
- Bounds: [0.2, 0.8]

**Baseline:**
- Window: 4 weeks rolling
- Method: Day-of-week rolling median

### 10.3 References

- Industry adstock norms: Based on SYNC panel data and industry research
- Baseline estimation: Adapted from time series decomposition methods
- Attribution logic: Inspired by uplift modeling and counterfactual analysis frameworks

---

**Document Version:** 1.0  
**Last Updated:** January 2026  
**Contact:** SYNC Analytics Team
