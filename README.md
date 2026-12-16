# Supermart Grocery Sales Dashboard

Sapphire IQ Data Analyst Internship project. Open `index.html` in a browser; no installation or internet connection is required. Use Year, Category, Region and City filters to update all KPIs and charts.

## Results (all records)
- 9,994 unique orders; sales 14,956,982; profit 3,747,121.20; margin 25.05%.
- Eggs, Meat & Fish leads category sales; Snacks leads category profit.
- West leads regional sales and profit; Kanyakumari leads city sales.
- Discount/profit Pearson correlation is approximately zero (0.0000175).

## Method
Source: [Sapphire IQ CSV](https://drive.google.com/file/d/1E0SIXPGlfRp49vn8tbDAvF65q7lk_tSG/view). All 9,994 records retained, no missing values, dates parsed as month/day/year. Customer names and order identifiers excluded from embedded data. Each source row is a unique order. Margin = total profit / total sales. High-sales/low-margin groups are those at or above mean group sales and below overall margin. Individual product names are unavailable, so subcategories serve as the product-level proxy. Only Tamil Nadu appears in the source. Currency is not specified. Discount analysis is descriptive, not causal.

## Objectives
Overall sales and trends; category and subcategory performance; profit and discount relationship; region, state and city performance. All visuals are filterable. Review below-average margin groups before adjusting promotions.