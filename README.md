# SQL-Based ETL & Business Analytics Dashboard

This project demonstrates a complete ETL pipeline and business intelligence workflow using
synthetic business data generated in Python, transformed in MySQL, and visualized in Power BI.

## Project Overview

The goal is to simulate a real-world analytics scenario with:
- High-volume transactional data
- Data cleaning and validation
- SQL-based transformations
- KPI monitoring dashboards

The system processes over 100,000 records and produces optimized analytical tables used directly
by Power BI.

## Technologies Used

- Python (Pandas, Faker)
- MySQL / MariaDB
- SQL (ETL, joins, indexing)
- Power BI

## Dataset Description

The project uses three datasets:
- **customers.csv**: customer master data
- **products.csv**: product catalog with prices
- **orders.csv**: transactional sales data including order date and revenue

All datasets are generated programmatically.

## ETL Pipeline

1. Generate synthetic datasets using Python
2. Load raw CSV data into MySQL (`raw_*` tables)
3. Clean and validate data using SQL joins
4. Create optimized analytical tables (`clean_*`)
5. Apply indexes to improve query performance

## Database Schema

- raw_customers → clean_customers
- raw_products → clean_products
- raw_orders → clean_orders

Indexes are applied on foreign keys and dates to optimize reporting queries.

## Power BI Dashboard

The Power BI dashboard connects directly to the MySQL database and includes:

- Total sales by month and product
- Top-selling products by quantity
- Top customers by total spending
- Order-level quantity distribution

The dashboard refreshes directly from the database.

## Screenshots

![Dashboard Overview](screenshots/dashboard_overview.png)

## How to Run

1. Run `generate_dataset.py` to generate CSV files
2. Execute SQL scripts in order (`sql/` folder)
3. Open Power BI file and refresh data

## Author

ETL & Business Analytics Project







<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1099DODNmDzdbawIW_iG5FImmuuACDW4L

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
