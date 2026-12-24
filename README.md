# Supermart Grocery Sales Dashboard

**Student:** Mankena Rohith Venkata Sai | **Tool used:** Microsoft Excel (.xlsx) | Sapphire IQ Data Analyst Internship

## 1. Project overview
The dashboard helps grocery management understand sales, profit, product-group performance, discounts and geographic contributions. It highlights comparatively weak margins within higher-sales groups so management can prioritize investigation.

## 2. Dataset
The supplied [Supermart_Grocery_Sales.csv](data/Supermart_Grocery_Sales.csv) has 9,994 rows and 11 columns, representing unique orders from 3 January 2015 to 30 December 2018. The brief focuses on overall performance, products, profit and discounts, and geographic performance. The dataset contains categories and subcategories, but no individual SKU or product names.

## 3. Data preparation
- Kept the original CSV unchanged and checked missing values, data types, duplicate rows and order IDs: no missing values or duplicates were found, and no records were rejected or imputed.
- Converted source date strings with slash/hyphen separators using a consistent month-day-year interpretation supported by the unambiguous dates. Added Year, Month and 10-percentage-point discount bands.
- The analytical worksheet omits customer names and substitutes sequential row identifiers for original order IDs. All 9,994 unique orders are retained.
- Kept sales, profit and discount as numeric values in the original units. Discount is a fraction; created squared discount, squared profit and discount × profit terms for the filtered correlation.

## 4. KPI definitions
- Total sales and profit = sum of the matching source Sales and Profit values.
- Unique orders = count of matching records, because original order IDs were validated as unique.
- Profit margin = total profit / total sales; average discount = sum of order-level discounts / order count; average order value = total sales / order count.
- Category sales share = category sales / total selected sales.
- High-sales, low-margin subcategory = sales at or above average group sales and margin below overall selected margin. This flags groups for investigation, not a causal diagnosis. On the city table, below-benchmark margin is highlighted for high-sales cities.
- Discount-band average profit = profit sum / number of orders in the band. Pearson correlation is calculated from filtered order-level sums of discount, profit, squared discount, squared profit, and their product; zero-variance cases display n.a.
- Native SUMIFS and COUNTIFS apply the selected filters throughout; top 10 groups use filtered sales ranks.

## 5. Dashboard preview
![Dashboard](screenshots/dashboard.png)

[Excel dashboard](dashboard/Supermart_Dashboard.xlsx) | [Dashboard PDF](screenshots/dashboard.pdf)

## 6. Key findings
1. Total sales were 14,956,982 and total profit 3,747,121.20, an overall margin of 25.05% across 9,994 orders. Sales rose from 2,975,599 in 2015 to 4,977,512 in 2018, a 67.28% increase.
2. Eggs, Meat & Fish led category sales with 2,267,401 (15.16% share), while Snacks led category profit with 568,178.85. Health Drinks led subcategory sales at 1,051,439.
3. The average order discount was 22.68%, and the Pearson correlation between discount and profit was approximately 0.00002. In this dataset there is negligible linear association; this does not establish that promotions have no effect.
4. West led regional sales (4,798,743) and profit (1,192,004.61), making it a significant regional contributor.
5. Kanyakumari led city sales (706,764) but its margin was 24.37%, below the overall 25.05%. High-sales, below-average-margin groups such as Spices and Masalas deserve review. Tamil Nadu is the only state represented.

## 7. Recommendations
1. Review costs, pricing and promotion history for higher-sales, below-average-margin product groups and cities, particularly Kanyakumari. Prioritize opportunities by volume and margin gap.
2. Plan staffing and supply around historical peak months, validating observed patterns against more recent demand data before committing inventory.
3. Run controlled discount tests that measure incremental sales, profit and repeat purchases rather than basing promotion spending on the near-zero historical correlation alone.

## 8. How to use the dashboard
Open the workbook in Microsoft Excel. Choose Year, Category, Region and City from yellow dropdown cells on the Dashboard (All clears an individual filter). The KPI cards, tables and editable charts recalculate for matching orders. Analysis contains group/month calculations and rankings; Data contains prepared records, and Checks reconciles all-source totals. The dropdowns are formula-based interactive filters rather than native PivotTable slicers.

## 9. Limitations
The data covers only Tamil Nadu from 2015–2018, has no individual SKUs, and does not specify monetary currency, so values retain the source units. Discount and profit analysis is descriptive and cannot demonstrate causation without cost, campaign and experimental data. The dashboard PDF and PNG show all data; filtering requires Excel.
