# Supermart Grocery Sales Dashboard

**Mankena Rohith Venkata Sai | Sapphire IQ Data Analyst Internship**

An interactive, offline-ready business intelligence dashboard for management to explore grocery sales, profit, discount behavior, product groups and geographic performance.

## Open the dashboard

1. Download this repository as a ZIP (**Code → Download ZIP**) and extract it, or clone it.
2. Open `index.html` in Chrome, Edge, Firefox or Safari. No Python installation, server, internet connection or API key is required.
3. Filter by year, month, category, subcategory, region or city. All metrics, charts and insights update together. Filters narrow left to right: incompatible later selections reset automatically, and only matching options are available. Use **Reset** to return to all orders, or **Export filtered data** to download your selection. Select a year for a prior-year KPI comparison using the same remaining filters. Use the Performance Explorer to search and rank groups by sales, profit, margin or orders. Use Print / PDF to save a formatted report, and expand View monthly figures for exact monthly results.

## Results (all data)

| Metric | Result |
|---|---:|
| Sales | 14,956,982 |
| Profit | 3,747,121.20 |
| Unique orders | 9,994 |
| Profit margin | 25.05% |
| Average discount | 22.68% |
| Date range | 2015-01-03 to 2018-12-30 |

The source does not specify monetary currency; figures are displayed in original units.

## Business findings

- **Overall:** Sales grew from 2,975,599 in 2015 to 4,977,512 in 2018 (67.28% growth). September 2018 was the highest sales month (705,680).
- **Products:** Eggs, Meat & Fish led category sales (2,267,401); Snacks led category profit (568,178.85). Health Drinks led subcategory sales (1,051,439). High-sales groups worth a margin review include Spices (23.82%), Masalas (24.23%) and Cakes (24.56%).
- **Profit and discounts:** West led regional profit (1,192,004.61). Pearson correlation between order discount and profit was approximately 0.0000175, indicating almost no linear relationship, not proof that discounts have no effect.
- **Geography:** West led region sales (4,798,743); Kanyakumari led city sales (706,764) but had a below-average margin (24.37%). Only Tamil Nadu is represented. Compare cities instead of drawing conclusions about other states.

## Objectives and implementation

| Sapphire IQ objective | Dashboard evidence |
|---|---|
| Overall performance | Total sales/profit, category shares, monthly trend, regional ranking |
| Product performance | Category and subcategory sales/profit; high-sales low-margin group table |
| Profit and discounts | Category/region profit, discount-band average profit, order-level scatter, Pearson correlation |
| Geographic performance | State and city sales, region comparisons, high-sales low-margin cities |

## Data preparation and measures

- [Project brief](https://drive.google.com/file/d/1aIqcicJCeB3XES4t8HjAE1NitL5pek0U/view) and [dataset](https://drive.google.com/file/d/1E0SIXPGlfRp49vn8tbDAvF65q7lk_tSG/view), supplied by Sapphire IQ.
- All 9,994 rows have the required analytic fields and unique order IDs; zero rejected rows. No values were imputed. Text was trimmed, dates converted to ISO format, numbers validated, and discounts retained as fractions. Source date strings use a mixture of slash and hyphen delimiters; month/day/year is inferred from unambiguous slash dates and consistently assumed for hyphen dates.
- Customer names and original order IDs are excluded from the repository's analytical files for privacy. Every cleaned row corresponds to one unique order. Product names/SKUs are not present; subcategories serve as a product-level proxy.
- Sales and profit are sums. Margin = total profit / total sales. Average discount = simple average of order discounts. High-sales/low-margin groups have sales at or above the mean group sales and margin strictly below the overall filtered margin. Discount bands are integer ten-percentage-point groupings.
- Profit and discount analysis is descriptive, not causal. The dashboard does not contain cost, demand, inventory, campaign or experimental data.

## Reproduce the preparation

Download the original CSV privately from the source link, then run:

```bash
python3 scripts/prepare_data.py /path/to/original.csv
```

Python 3.10+ standard library only. The script validates required fields and unique identifiers, creates the cleaned anonymous CSV and packed JavaScript data, and writes summary totals and grouped measures in `data/validation.json`. It refuses invalid source rows rather than silently dropping them.

## Verification

Run `node scripts/test_dashboard.cjs` to check totals, cascading filter behavior, year comparison, drilldown ranking, CSV export and reset. The test uses a lightweight DOM stub and does not replace browser visual review.

## Repository structure

- `index.html` — dashboard interface
- `styles.css` — responsive dashboard styling
- `dashboard.js` — interactive filters, KPIs, charts, summaries and CSV export
- `data/cleaned_sales.csv` — normalized analytical dataset
- `data/sales-data.js` — offline dashboard data payload
- `data/validation.json` — audit totals, counts and grouped results
- `scripts/prepare_data.py` — reproducible preprocessing
- `README.md` — project explanation and instructions

## Recommendations

Review below-average margins in high-sales groups before running promotions. Investigate product-level costs, discount campaigns and supply expenses in underperforming cities. Plan capacity around historical peak months, while validating trends against newer data. These are exploratory recommendations, not causal claims.
