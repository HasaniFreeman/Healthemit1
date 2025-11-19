# Performance of HealthEmit

## Introduction and Methodology

Byron: We ran Lighthouse Report on Desktop, as well as a Performance recording to gather data, where I interacted with the app, scolled, clicked on markers, expended the tables, inputed data for graphs to show etc. I was using Chrome. I am on version 142.0.7444.163 of Chrome, on a DellG15 laptop, using Windows, and here's my current width and height of my Viewport: 

Screen {availWidth: 1536, availHeight: 816, width: 1536, height: 864, colorDepth: 24, …} 

Hasani : We Ran Lighthouse Report on Desktop, as well as a performance recording where I interacted with the map scrolled pressed a bunch of buttons made every vire have a selection etc. I used Chrome veriosion 120.0.6099.129 On a mac Book Pro M3 chip computer. My dimensions {availWidth: 1680, availHeight: 1025, width: 1680, height: 1050, colorDepth: 24, …}



## Baseline Performance

To begin we ran a Performance report using DevTools in Lighthouse, and measuring performance in the performance tab. 


Issue 1 (Byron): Since plotly took around 1200kB and took a long time to build, we are planning to remove Plotly and convert the ShareBarChart.jsx to use ApexCharts instead of Plotly since it is smaller, and we were already using it for the ComparisonChart. The reason we are planning to do this is because when measuring the Performance reports, we saw the total blocking time was around 200ms, when I ran my report, I'm guessing the reason why it was high is because it had to:
-Download 1200kB of Plotly, parse it, then compile it
Instead, we will use ApexCharts which uses around 500kB, so it's faster to parse and to compile which most likely drops the blocking time. 

Issue 2: We found when running the LightHouse Report:
The Render-Blocking requests was around 40ms when I ran it on Chrome:
I'm guessing because our code loads all our Charts immediately (Plotly, Recharts and Map) ALSO NOTE THAT WE ARE ALSO IMPORTING RECHARTS WHICH WE DON'T ANYMORE SO WE NEED TO REMOVE IT.
A solution for this would be to implement Lazy Loading, so essentially our code would only load essential code first, meaning the chart should ONLY load, when the user scrolls to it.
What I mean by this is let's say in HomePage.jsx I import all these components immediately, even if I don't scroll to that section they're downloaded, hence we should LazyLoad them.


Issue 3: I noticed leaflet CSS is being loaded globally in main.jsx, assuming we will be lazy loading components, that should be removed from main.jsx and added to WorldMapSection.jsx 

Issue 4: Recharts is being imported but not being used at all to remove. 





## Summary of Changes 

<!-- Briefly describe each change and the impact it had on performance (be specific). If there
was no performance improvement, explain why that might be the case -->

### <!-- Change 1 -->

Lead: <!-- name of main contributor to this change -->
Link: <!-- gitlab url to specific lines of code -->

...

### <!-- Change n -->

Lead: <!-- name of main contributor to this change -->
Link: <!-- gitlab url to specific lines of code -->

## Conclusion

<!-- Summarize which changes had the greatest impact, note any surprising results and list 2-3 main 
things you learned from this experience. -->