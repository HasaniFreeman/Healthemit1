# HealthEmit

A full-stack web application exploring the relationship between CO2 emissions and global health outcomes across countries from 2000-2022.

## Overview

HealthEmit allows users to visualize and compare environmental impact (CO2 emissions) against health metrics for countries worldwide. The application reveals which nations achieve strong health outcomes with lower environmental footprints and helps identify patterns in development and sustainability.

## Data Sources

The application uses two merged datasets:

1. **CO2 Emissions Data** - Our World in Data (OWID) dataset containing CO2 Emissions metrics from which we extracted:
   - Total CO2 emissions by country/year
   - CO2 per capita
   - Population data
   - GDP data

2. **Global Health Indicators** - Multiple health metrics from which extracted:
   - Life expectancy
   - Health expenditure

These datasets are joined on country and year to enable correlation analysis between environmental impact and health outcomes.

## API Endpoints

The backend provides a RESTful API built with Express.js and MongoDB:

### Statistics & Metadata

- **GET `/api/countries/stats?year={year}`**
  - Returns global aggregated statistics for a specified year
  - Includes average life expectancy, average CO2 per capita, total population, and total CO2
  - Defaults to 2022 if no year specified
  - Excludes "World" and "North America" aggregate regions

- **GET `/api/countries/years`**
  - Returns array of all available years in the dataset (2000-2022)
  - Used to populate year selectors in the UI

- **GET `/api/countries/names`**
  - Returns list of all country names in the database
  - Excludes aggregate regions
  - Used for country selection dropdowns

### Country Data

- **GET `/api/countries`**
  - Returns filtered and sorted list of countries
  - Query parameters:
    - `year` - Year to fetch (default: 2022)
    - `search` - Country name filter (case-insensitive, max 30 chars)
    - `sortBy` - Field to sort by (country, population, co2, co2PerCapita, lifeExpectancy)
    - `sortOrder` - Sort direction (asc/desc, default: asc)
  - Returns country data with population, CO2, CO2 per capita, life expectancy

- **GET `/api/countries/:country/:year`**
  - Returns complete data for a specific country in a specific year
  - Includes CO2, life expectancy, population

- **GET `/api/countries/:country/:year/totals`**
  - Returns only CO2 and population totals for a specific country/year
  - Used for comparison calculations

- **GET `/api/countries/:country?startYear={start}&endYear={end}`**
  - Returns time series data for a country across a year range
  - Both startYear and endYear are required
  - Returns array sorted by year
  - Used for trend analysis and line charts

All endpoints include comprehensive input validation (year ranges, string lengths, sort fields) and return structured JSON responses with success/error indicators.

## Features

### 1. Global Statistics Dashboard
- Real-time global metrics for any selected year (2000-2022)
- Displays:
  - Average global life expectancy
  - Average global CO2 per capita
  - Total world population
  - Total global CO2 emissions
- Automatically updates when year selection changes

### 2. Interactive World Map
- Built with React-Leaflet and OpenStreetMap tiles
- Markers for each country showing data for selected year
- Click markers to view popup with:
  - Population
  - Total CO2 emissions (megatons)
  - CO2 per capita (tons)
  - Life expectancy
- Progressive loading system (batches of 20 markers) for performance
- Synchronized with year selection from Data Explorer

### 3. Data Explorer Table
- Searchable, sortable table of all countries
- Columns: Country, Population, Total CO2, CO2 per Capita, Life Expectancy
- Features:
  - Real-time country name search
  - Sort by any column (ascending/descending)
  - Year selector (2000-2022)
  - Shows top 5 countries by default with "Show All" expansion
  - Handles missing data gracefully (displays "N/A")

### 4. Country Comparison Tool
- Side-by-side comparison of two countries
- Select any two countries and year
- Visualizes:
  - **CO2 Share** - Each country's % of global CO2 emissions (red bars)
  - **Population Share** - Each country's % of global population (blue bars)
  - **Responsibility Ratio** - CO2 share ÷ population share
    - Ratio = 1.0: Emits proportionally to population
    - Ratio > 1.0: Emits MORE than population suggests (higher responsibility)
    - Ratio < 1.0: Emits LESS than population suggests (lower responsibility)
  - **Health Outcomes**:
    - Life expectancy (years)
    - Health expenditure (% of GDP)
    - Total population (millions)
- Color-coded responsibility indicators (green = lower impact, red = higher impact)
- Detailed explanations of responsibility metrics

### 5. Time Series Analysis Chart
- Built with ApexCharts (React-ApexCharts)
- Country selector + year/range selector
- Two modes:
  - **Single Year View**: Bar chart showing life expectancy, CO2 emissions, and population (scaled to millions) for one year
  - **Year Range View**: Line chart showing trends over time for all three metrics
- Population values automatically scaled to millions for readability
- Dynamic chart titles showing country and time period

### 6. Responsive Design
- Clean, modern interface with hero section
- Introduction and data attribution sections
- Inline loading indicators during data fetches
- Inline error messages 
- Footer with project information

## Technology Stack

### Frontend
- **React** - Component-based UI framework
- **React-Leaflet** - Interactive map component
  - OpenStreetMap tile layer
  - Custom marker icons
  - Popup overlays
- **ApexCharts (react-apexcharts)** - Data visualization
  - Bar charts for single-year comparisons
  - Line charts for time series trends
  - Horizontal bar charts for share percentages
- **CSS** - Custom styling with modular component styles
- **Lazy Loading** - Code splitting for WorldMap component (React.lazy/Suspense)

### Backend
- **Node.js + Express.js** - RESTful API server
- **MongoDB** - NoSQL database for country/year records
- **Swagger/JSDoc** - API documentation

### Validation & Error Handling
- Comprehensive server-side validation:
  - Year ranges (2000-2022)
  - String length limits
  - Sort field whitelisting
  - Country name validation
- Client-side error handling with user-friendly messages
- Graceful handling of missing data

## Project Structure

```
HealthEmit/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HeroSection.jsx
│   │   │   ├── IntroSection.jsx
│   │   │   ├── DataAttributionSection.jsx
│   │   │   ├── GlobalStatsSection.jsx
│   │   │   ├── DataExplorerSection.jsx
│   │   │   ├── CountriesTable.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── WorldMapSection.jsx
│   │   │   ├── Comparison.jsx
│   │   │   ├── ComparisonChart.jsx
│   │   │   ├── CountryYearSelector.jsx
│   │   │   ├── ShareBarChart.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   └── HomePage.jsx
│   │   └── utils/
│   │       └── countryCoordinates.js
├── server/
│   ├── routes/
│   │   └── countries.mjs
│   └── db/
│       └── db.mjs
└── README.md
```

## Key Implementation Details

### State Management
- Year selection shared across GlobalStats, WorldMap, and DataExplorer
- Countries data fetched once and shared between WorldMap and DataExplorer
- Sort configuration managed in parent (HomePage) and passed to table

### Performance Optimizations
- Lazy loading of WorldMap component to reduce initial bundle size
- Progressive marker loading (20 markers per batch with 50ms delay)
- React-Leaflet preferCanvas option for better rendering performance
- Memoized fetch functions with useCallback

### Data Visualization Philosophy
- **Responsibility Ratio** - Novel metric showing emissions responsibility relative to population
- Color coding for intuitive understanding (red = higher impact, blue = population, green = lower)
- Scaling population to millions in charts for readability
- Dual-axis charts for comparing different magnitude metrics

### User Experience
- No page navigation required (single-page app)
- Year changes propagate automatically to all relevant sections
- Inline loading/error states (no blocking modals)
- Expandable table to prevent overwhelming users
- Descriptive labels and tooltips throughout

## API Usage Examples

```javascript
// Get global stats for 2020
GET /api/countries/stats?year=2020

// Get all countries for 2022, sorted by population descending
GET /api/countries?year=2022&sortBy=population&sortOrder=desc

// Search for countries containing "united"
GET /api/countries?year=2022&search=united

// Get Canada's data for 2022
GET /api/countries/Canada/2022

// Get Canada's trend from 2000-2022
GET /api/countries/Canada?startYear=2000&endYear=2022

// Get CO2 and population only for Canada 2022
GET /api/countries/Canada/2022/totals
```

## Data Insights

Key findings revealed by HealthEmit:

1. **Development Paradox** - Many highly developed countries (high life expectancy) also have high CO2 per capita
2. **Efficient Health Leaders** - Some countries achieve high life expectancy with relatively low emissions (e.g., Costa Rica, Sri Lanka)
3. **Responsibility Gap** - Large countries like USA, Canada, Australia emit far above their population share (ratio > 3.0)
4. **Sustainable Success** - European nations increasingly show improving health outcomes with declining emissions
5. **Global Inequality** - Massive disparities in both health outcomes and emission patterns across regions

## Credits

- Data: Our World in Data (OWID), World Health Organization
- Maps: OpenStreetMap contributors
- Chart Library: ApexCharts
- Map Library: React-Leaflet

## License

This project is for educational purposes as part of the CST 520 Web Development course.