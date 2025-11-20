# Performance of HealthEmit: CO2 Emissions vs Global Health

## Introduction and Methodology

<!-- Briefly state how you gathered data about app performance, and in what environment 
(which browsers, what browser versions, what kind of device, OS,
width and height of viewport as reported in the console with `window.screen`) -->

Radin:
WebPageTest (Catchpoint)
Config :
    Location - Toronto, Canada
    Connection - 4G (9Mbps, 170ms RTT)
    Browser Dimension - 1600x900
    Device - Desktop (Chrome)

Byron: We ran Lighthouse Report on Desktop, as well as a Performance recording to gather data, where I interacted with the app, scolled, clicked on markers, expended the tables, inputed data for graphs to show etc. I was using Chrome. I am on version 142.0.7444.163 of Chrome, on a DellG15 laptop, using Windows, and here's my current width and height of my Viewport: 

Screen {availWidth: 1536, availHeight: 816, width: 1536, height: 864, colorDepth: 24, …}  

Moreover, I also ran tests on portal.catchpoint.com.

Hasani : We Ran Lighthouse Report on Desktop, as well as a performance recording where I interacted with the map scrolled pressed a bunch of buttons made every vire have a selection etc. I used Chrome veriosion 120.0.6099.129 On a mac Book Pro M3 chip computer. My dimensions {availWidth: 1680, availHeight: 1025, width: 1680, height: 1050, colorDepth: 24, …}


## Baseline Performance
<!-- Summarize initial results for each tool that you used. Did the tools
detect all the performance issues you see as a user? -->
WebPageTest (Catchpoint)
![alt text](PerformanceImages/image.png)

Based on the MIME Type Breakdown
Js has 1 request but uses the most Bytes & the highest Uncompressed Bytes
Image has the highest requests with 14 requests and following second in Bytes.(All Bytes are Uncompressed)
First Contentful Paint 3847ms (Needs Improvement)
Cumulative Layout Shift 0.12 (Needs Improvement)

Opportunities:

Map Images outside the critical viewport can be lazy-loaded. (More details in optimization issue comments)

Largest Contentful Paint is high (over 2.5s)
Text visibility may be delayed by blocking scripts or stylesheets, JavaScript-generated content, non-progressive custom font loading, and CSS or JavaScript animations.

Eliminate render-blocking CSS resources.
Example from 10_1_resource_loading lecture: 
    <link rel="preload" href="uncritical.css" as="style" 
  onload="this.onload=null; 
          this.rel='stylesheet'"
>

Issue 1 (Byron) (completed): Since plotly took around 1200kB and took a long time to build, we are planning to remove Plotly and convert the ShareBarChart.jsx to use ApexCharts instead of Plotly since it is smaller, and we were already using it for the ComparisonChart. The reason we are planning to do this is because when measuring the Performance reports, we saw the total blocking time was around 200ms, when I ran my report, I'm guessing the reason why it was high is because it had to:
-Download 1200kB of Plotly, parse it, then compile it
Instead, we will use ApexCharts which uses around 500kB, so it's faster to parse and to compile which most likely drops the blocking time. 

Issue 2: We found when running the LightHouse Report:
The Render-Blocking requests was around 40ms when I ran it on Chrome:
I'm guessing because our code loads all our Charts immediately (Plotly, Recharts and Map) ALSO NOTE THAT WE ARE ALSO IMPORTING RECHARTS WHICH WE DON'T ANYMORE SO WE NEED TO REMOVE IT.
A solution for this would be to implement Lazy Loading, so essentially our code would only load essential code first, meaning the chart should ONLY load, when the user scrolls to it.
What I mean by this is let's say in HomePage.jsx I import all these components immediately, even if I don't scroll to that section they're downloaded, hence we should LazyLoad them.

Issue 4 (completed): Recharts is being imported but not being used at all to remove. 

Issue 5: compression Middleware

Issue 6 We are not using Any caching catchpoint is saying 15 static files have inadequate cache settings.

Potential Issue's 
 Unused css, 
 Excessive Domsize
 Largest COntentful paint - Catchpoint "The HTML driving your LCP is a<p><strong>HealthEmit</strong> is an interactive data visualization platform that explores the relationship between carbon dioxide emissions and global health indicators worldwide. Our goal is to help you understand how environmental factors correlate with health outcomes.</p> image. Some optimizations can help that image fetch earlier"
 (I think its because we are fetching off load ??)




## Summary of Changes 

<!-- Briefly describe each change and the impact it had on performance (be specific). If there
was no performance improvement, explain why that might be the case -->

### Change 1 Replacing the use of Plotly, to ApexCharts, reduce unused recharts

We noticed that on localhost here were the metrics we were getting when running the performance report: 
![alt text](PerformanceImages/baseperformancelocalhostbyron.png)  

our FCP and LCP was 5.0s, the Total Blocking Time was 260ms, and we had a Speed Index of 5.0s 

After replacing Plotly with ApexCharts and removing the unused recharts and merging into staging and running the LightHouse we then got these stats: 

![alt text](PerformanceImages/afterperformancelocalhostbyron.png)

The FCP and LCP was reduced to 1.1s 
The Total Blocking Time is now 0ms, anr the speed index is now 1.1s. 

I would assume there was a very big performance change in doing so, because when our app started we were instantly importing plotly and recharts, which: 

-Recharts was not being used so it reduced the unused JS 

-Plotly took around 1200kB which was loaded in the beginning, and taking a long time since it was a big and slow library, hence our FCP which was also our LCP, took the longest to load, because of all the downloading libraries we did in the beginning. 

-This would also cause our app to take a long time to load hence now after the changes our blocking time dropped to 0ms. 

![alt text](PerformanceImages/builtinbefore.png) 

Our client side build also went from built in 18.53s in local host to: 

![alt text](PerformanceImages/builtinafter.png)  

1.91s. 



Lead: Byron
Link: <!-- gitlab url to specific lines of code -->

...

### Change 2 Loading of Map Markers in batches 

After testing the first change that got MR'ed into staging our LCP, FCP, and Speed Index were all 3, respectively, of 1.1s ( on my local machine, and on localhost:5000 before redeployment). I thought maybe if we made the markers in the world map load in batches, it would increase our LCP, since I'm guessing that was our largest part of the app? After making changes to the WorldMapSection file, and make my markers load in batches of 20, with a 50ms delay in between markers being loaded and drawn, here were the results: 

(Note that I was comparing the staging branch after Change 1 and the current branch for this fix): 

![alt text](PerformanceImages/beforebatchload.png) 

Before our batch load as I said: 

LCP: 1.1s 
FCP: 1.1s
Speed Index: 1.1s 

At least for me it was at 1.1s on my device and on localhost but it was constant, after several LightHouse reports which I keep re-running the results were constant, clearly it took 1.1s for the LCP, and FCP to load. 

After changing the WorldMapSection and making markers load in batches here were the results: 

![alt text](PerformanceImages/afterbatchload.png) 

LCP: 1s 
FCP: 1s 
Speed Index: 1s 

The results, although by only 0.1s, were better. I've also re-ran the LightHouse reports multipel times on the branch optimizing this issue for confirmation. It did make the app load faster, and by 0.1s. 

The reason that might be the case is because: The batching reduced the amount of JS being ran synchrounously during the inital render. 

Before all React rendered all the markers at once, Leaflet had to process all the DOM nodes, and it blocked the painting until JS finished. 

After that, React only rendered 20 markers initially, making Leaflet (I'm guessing), render fewer DOM nodes. 



Lead: Byron
Link: <!-- gitlab url to specific lines of code -->

## Conclusion


