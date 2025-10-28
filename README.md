# HealthEmit by Byron Yang, Hasani Freeman, Radin Democri

This project visualizes the relationship between CO₂ emissions and global health outcomes across countries and years. It takes 2 public CSV datasets (OWID CO₂ emissions and a global health indicators dataset), cleans and filters them for overlapping years and country-level records, and imports them into MongoDB. 

A Node/Express API exposes endpoints for country lists, correlations, and country trends. 

The React frontend renders an interactive world map, correlation scatterplots, and country detail views with filters for year, region, and metrics (life expectancy, health expenditure, infant mortality). 

Users can search countries, compare countri selections side-by-side, and look at IF health outcomes change alongside emissions over time. 

## Structure

## Setup

```
npm run build
```

## To run the app

### Just the client



### Just the server



### Client and Server




