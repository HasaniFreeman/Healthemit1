# HealthEmit

## Data (summarize, link to “Choose Data” issue) 

Look to Choose Data Issue: 
https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/issues?show=eyJpaWQiOiIyIiwiZnVsbF9wYXRoIjoiZGF3c29uLWNzdC1jb2hvcnQtMjAyNi81MjAvc2VjdGlvbjMvdGVhbXMvdGVhbXJhZGluYnlyb25oYXNhbmkvNTIwLXByb2plY3QteWFuZy1mcmVlbWFuLWRlbW9jcmkiLCJpZCI6MTc0NDI4NTAxfQ%3D%3D

We are using 2 datasets joined on country and year (2000-2022) 

1. CO2 Emissions by Country/Year - OWID dataset with emissions, populations, GDP Data 
2. Global Health Indicators by Country/Year - Health outcomes, life expectancy, health expenditure data 

These datasets allows us to analyze environmental impact vs health outcomes globally. 

## API (three endpoints you will create; describe their function and data flow)

1. GET /api/countries - Returns a list of all countries with basic stats (population, latest CO2 Emission, life expectancy etc.). This would be used for selection of country 

2. GET /api/combined?year=year&region=region - Returns the correlation data between CO2 per capita and health metrics, filtered by year/region. We could use scatterplots to do correlation analysis for that 

3. GET /api/country-trends/:countryCode - Returns data (2000-2022) for selected country showing CO2 emissions, life expectancy, health expenditure trends. This could be used for a detailed country view

4. GET /api/countries/names - Returns a list of all distinct country names (excluding regions like "World" and "North America"). This endpoint is used in the Country Profile view to populate the country selection dropdown, allowing users to choose which country's data to analyze.

5. GET /api/countries/:country?startYear=2000&endYear=2022 - Returns time series data for a specific country over a range of years (2000-2022). The endpoint accepts query parameters for startYear and endYear to filter the data range. Returns CO2 emissions, CO2 per capita, population, life expectancy, and health expenditure data for each year in the specified range. #### 2. `GET /api/countries/names`

Returns arrya of country names.


**Response:**
```json
{
  "success": true,
  "year": 2022,
  "data": ["Canada","USA","Russia"]
}
```

**Use Case:** Populates country selector


## Visualizations (what visualizations, main story/message, and insights for users)

Story: Do countries with higher CO2 emissions have better or worse health outcomes? Which nations acheive good health with low environmental impact? 

Visualizations (Possible options): 
1. Interactive World Map - Countries colored by life expectancy, bubble size by CO2 per capita
2. Correlation Scatterplot - CO2 per capita vs life expectancy, animated by year, colored by region
3. Country comparison dashboard - Side by-side trend for 2-5 selected countries 
4. Regional Analysis - Bar chart comparing the average health vs emissions by region level 

We could use these visualizations to find "Green" health leaders with high life expectancy and low emissions, we could track decoupled trends or development patterns as well. 

## Views (showcase wireframes, explain above/below fold)

Above fold: Globval map view with a year slide and basic filters such as region, and metric toggle 

Below fold: Correlation scatterplot, quick stat cards, country search/selector 

Views:
-Country profile page with full time series trends 
-Regional comparison view with bar/line charts 
-Comparison of a country's c02 emission against it's citizens life expectancy

## Functionality (what user can do—click, filter, detail views, etc.)

-Map Interaction: Clicking a country leads to a detailed profile, you can hover for quick stats 
-Filters: Year slider (2000-2022), region selector, population size 
-Metric switching: Toggle between life expectancy, health expenditure, infant mortality
-Exports (if wanted?): Download charts as PNG, export filtered data as CSV 
-Comparison a country's c02 emission against it's citizens life expectancy in one year(double y-axis column graph)
  or a range of years (double y-axis line graph)


## Features and Priorities (must-haves for MVP, extras to cut if behind schedule)

Must Have:
-World map with basic country data
-Scatteeplot showing CO2 vs life expectancy correlation
-Country search and basic filtering 
-3 API endpoints that works with MongoDB  

Nice to have: 
-Animated time series
-Advanced correlation analysis (multiple metrics)
-Country comparison dashboard (side-by-side)
-Data export functionality
-Comparison between countries

Cut if behind: 
-Regional deep-dive views 
-Mobile responsiveness optimization 
-Any advanced statistical analysis features
-Any nice to haves features

## Dependencies (which visualization libraries? why chosen? what others considered?)

Primart visualization libraries: D3.js + React 
-Why?: Provides maximum flexibility for custom maps and correlation visualizations
-Map Component: React-leflet for world map base layer
-Charts: D3.js for scatterplots, custom correlations , ApexChart for Comparison charts (double y-axis column & line graph).

Alternatives: 
-Chart.js: For charts but less customizable for complex correlations 
-Plotly: Looked it up again, it's for scientific charts 

Backend: Node.js + Express + MongoDB 
Styling: CSS 

