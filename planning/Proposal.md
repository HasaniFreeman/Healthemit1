# HealthEmit

## Data (summarize, link to “Choose Data” issue) 

Look to Choose Data Issue: 
https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/issues?show=eyJpaWQiOiIyIiwiZnVsbF9wYXRoIjoiZGF3c29uLWNzdC1jb2hvcnQtMjAyNi81MjAvc2VjdGlvbjMvdGVhbXMvdGVhbXJhZGluYnlyb25oYXNhbmkvNTIwLXByb2plY3QteWFuZy1mcmVlbWFuLWRlbW9jcmkiLCJpZCI6MTc0NDI4NTAxfQ%3D%3D

We are using 2 datasets joined on country and year (2000-2022) 

1. CO2 Emissions by Country/Year - OWID dataset with emissions, populations, GDP Data 
2. Global Health Indicators by Country/Year - Health outcomes, life expectancy, health expenditure data 

These datasets allows us to analyze environmental impact vs health outcomes globally. 

## API (three endpoints you will create; describe their function and data flow)

#### 1. `GET /api/countries`

Returns a filtered and sorted list of all countries with comprehensive statistics.

**Features:**
- Year filtering (2000-2022)
- Case-insensitive country search with regex matching
- Multi-column sorting (ascending/descending)
- Automatic exclusion of aggregate entries (World, North America)
- Server-side processing for optimal performance

**Query Parameters:**
- `year` (optional, default: 2022) - Year to fetch data for
- `search` (optional) - Country name filter
- `sortBy` (optional) - Column to sort by (country, population, co2, co2PerCapita, lifeExpectancy)
- `sortOrder` (optional, default: 'asc') - Sort direction ('asc' or 'desc')

**Response:**
```json
{
  "success": true,
  "count": 195,
  "filters": {
    "year": 2022,
    "search": "",
    "sortBy": "population",
    "sortOrder": "desc"
  },
  "data": [
    {
      "country": "United States",
      "year": 2022,
      "population": 333287557,
      "co2": 5000.1,
      "co2PerCapita": 15.0,
      "lifeExpectancy": 76.4,
      "healthExpend": 8000
    }
  ]
}
```

**Use Case:** Powers the main data explorer table, country search, and map markers

#### 2. `GET /api/countries/stats`

Returns aggregated global statistics for a specified year.

**Features:**
- Calculates global averages (life expectancy, CO2 per capita)
- Computes totals (population, CO2 emissions)
- Filters out countries with missing data (lifeExpectancy = 0)
- Excludes aggregate entries for accurate calculations

**Query Parameters:**
- `year` (optional, default: 2022) - Year to calculate statistics for

**Response:**
```json
{
  "success": true,
  "year": 2022,
  "data": {
    "avgLifeExpectancy": "72.5",
    "avgCo2PerCapita": "4.79",
    "totalPopulation": 7900000000,
    "totalCo2": "35000.50"
  }
}
```

**Use Case:** Powers the global statistics dashboard cards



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

## Functionality (what user can do—click, filter, detail views, etc.)

-Map Interaction: Clicking a country leads to a detailed profile, you can hover for quick stats 
-Filters: Year slider (2000-2022), region selector, population size 
-Comparison: We can select multiple countries for side-by-side analysis
-Metric switching: Toggle between life expectancy, health expenditure, infant mortality 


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

Cut if behind: 
-Regional deep-dive views 
-Mobile responsiveness optimization 
-Any advanced statistical analysis features

## Dependencies (which visualization libraries? why chosen? what others considered?)

Primart visualization libraries: D3.js + React 
-Why?: Provides maximum flexibility for custom maps and correlation visualizations
-Map Component: React-leflet for world map base layer
-Charts: D3.js for scatterplots, custom correlations 

Alternatives: 
-Chart.js: For charts but less customizable for complex correlations 
-Plotly: Looked it up again, it's for scientific charts 

Backend: Node.js + Express + MongoDB 
Styling: CSS 

