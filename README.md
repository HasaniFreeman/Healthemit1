# HealthEmit by Byron Yang, Hasani Freeman, Radin Democri

A data visualization platform exploring the relationship between CO2 emissions and global health otucomes across countries from 2000-2022. 

HealthEmit combines CO2 emissions data from Our Wourld in Data with global health indicators to help users understand how environmental factors correlate with health outcomes worldwide. The application provides interaftive visualizations, real-time filtering, and detailed country-level statistics. 

Current Features: (Please add your features Hasani, and Radin): 

-Data visualization: 
    Interactive World Map (Byron): Leaflet-vased map displaying country markers with population, CO2 emissions, and life expectancy data 

    Comparison Graph (Radin): Comparison of a country's c02 emission against it's citizens life expectancy in one year(double y-axis column graph)
    or a range of years (double y-axis line graph)

-Global Statistics Dashboard (Byron): Calculated Averages and totals for life expectancy, CO2 per capita, population and total emissions

-Sortable Country Table (Byron): Full dataset table with client-side sorting by any metric (ascending/descending)

Filtering and Search 
-Year selection, view any data between 2000-2022 for global stats 
-Country search, searches real-time with 300ms debouncing (doesn't work for now)
-Dynamic Filtering: Server-side filtering to reduce data transfer and improve performance 

Interactive Map Features 
-Click on any country marker to view detailed statistics in popup (World Map)
-Markers Display: Population, Total CO2, Emissions, CO2 per capita, and life expectancy 
-Map navigation with zoom and pan controls 

Technology Stack: 

Frontend: 
React 18 - Component-based UI
React Leaflet - Interactive map visualization
Custom Hooks - useCountriesData for centralized state management
Debounced Search - Optimized API calls with 300ms delay
CSS Modules - Scoped component styling
ApexChart - Comparison charts


Backend
Node.js & Express - RESTful API server
MongoDB - NoSQL database for country/health data
Server-side Processing - Filtering, sorting, and aggregation

Development Tools

Vite - Fast build tool and dev server
ESLint - Code quality and consistency
Mocha & Chai - API endpoint testing
Sinon - Test mocking and stubbing

## Structure

Client/src folder with: 

pages/HomePage.jsx 
pages/CountryProfile.jsx 
pages/TrendCard.jsx
pages/SnapshotCard.jsx


components/


hooks/useCountriesData.js (State management hook)

utils/countryCoordinates.ks (Map Coordinate data)

Server folder with: 

server.mjs 
routers/countries.mjs 
db/db.mjs 
test/(all our tests)


## Setup

```
npm run build
```

## To run the app

Have Node.js, MongoDB locally, npm

1. Clone the Repo
2. npm install
3. Configure your .env file in the root directory 


### Just the client

In Development Mode: 

npm run dev 

### Just the server

In Development Mode: 

npm run server 

### Client and Server

In Development Mode: 

npm run dev 

Production Mode: 

npm run start 

For testing: 

cd server ; npm run test 

Data Sources
-CO₂ Emissions Data
Source: Our World in Data - CO2 and Greenhouse Gas Emissions Dataset
Link: https://github.com/owid/co2-data
Coverage: Country-level emissions data from 2000-2022

Acknowledgments:
Our World in Data for CO₂ emissions dataset
Kaggle community for health indicators dataset
OpenStreetMap contributors for map tiles
React Leaflet community for mapping components
Plotly.js and react-plotly.js community for interactive charting components