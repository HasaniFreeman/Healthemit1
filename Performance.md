# Performance of HealthEmit: CO2 Emissions vs Global Health

## Introduction and Methodology

### Radin
**WebPageTest (Catchpoint)**

**Configuration:**
- **Location:** Toronto, Canada
- **Connection:** 4G (9Mbps, 170ms RTT)
- **Browser Dimension:** 1600x900
- **Device:** Desktop (Chrome)

### Byron
We ran Lighthouse Report on Desktop, as well as a Performance recording to gather data, where I interacted with the app, scrolled, clicked on markers, expanded the tables, inputted data for graphs to show etc. I was using Chrome version 142.0.7444.163 on a Dell G15 laptop, using Windows, and here's my current width and height of my viewport:

```
Screen {availWidth: 1536, availHeight: 816, width: 1536, height: 864, colorDepth: 24, …}
```

Moreover, I also ran tests on portal.catchpoint.com.

### Hasani
We ran Lighthouse Report on Desktop, as well as a performance recording where I interacted with the map, scrolled, pressed a bunch of buttons, made every view have a selection etc. I used Chrome version 120.0.6099.129 on a MacBook Pro M3 chip computer. My dimensions:

```
{availWidth: 1680, availHeight: 1025, width: 1680, height: 1050, colorDepth: 24, …}
```

---

## Baseline Performance

### WebPageTest (Catchpoint)
![Performance Baseline](PerformanceImages/image.png)

**Based on the MIME Type Breakdown:**
- **JavaScript:** 1 request but uses the most Bytes & the highest Uncompressed Bytes
- **Images:** Highest requests with 14 requests and second in Bytes (All Bytes are Uncompressed)
- **First Contentful Paint:** 3847ms (Needs Improvement)
- **Cumulative Layout Shift:** 0.12 (Needs Improvement)

### Opportunities

**Map Images** outside the critical viewport can be lazy-loaded. (More details in optimization issue comments)

**Largest Contentful Paint** is high (over 2.5s). Text visibility may be delayed by blocking scripts or stylesheets, JavaScript-generated content, non-progressive custom font loading, and CSS or JavaScript animations.

**Eliminate render-blocking CSS resources.**

Example from `10_1_resource_loading` lecture:

```html
<link rel="preload" href="uncritical.css" as="style" 
      onload="this.onload=null; this.rel='stylesheet'">
```

### Identified Issues

**Issue 1 (Byron) -  Completed:** Since Plotly took around 1200kB and took a long time to build, we are planning to remove Plotly and convert the `ShareBarChart.jsx` to use ApexCharts instead of Plotly since it is smaller, and we were already using it for the ComparisonChart. The reason we are planning to do this is because when measuring the Performance reports, we saw the total blocking time was around 200ms. When I ran my report, I'm guessing the reason why it was high is because it had to:
- Download 1200kB of Plotly, parse it, then compile it

Instead, we will use ApexCharts which uses around 500kB, so it's faster to parse and to compile which most likely drops the blocking time.

**Issue 2:** We found when running the Lighthouse Report that the Render-Blocking requests was around 40ms when I ran it on Chrome. I'm guessing because our code loads all our Charts immediately (Plotly, Recharts and Map). **ALSO NOTE THAT WE ARE ALSO IMPORTING RECHARTS WHICH WE DON'T USE ANYMORE SO WE NEED TO REMOVE IT.**

A solution for this would be to implement **Lazy Loading**, so essentially our code would only load essential code first, meaning the chart should ONLY load when the user scrolls to it. What I mean by this is let's say in `HomePage.jsx` I import all these components immediately, even if I don't scroll to that section they're downloaded, hence we should LazyLoad them.

**Issue 4 -  Completed:** Recharts is being imported but not being used at all to remove.

**Issue 5:** Compression Middleware

**Issue 6:** We are not using any caching. Catchpoint is saying 15 static files have inadequate cache settings.

---

## Summary of Changes

### Change 1: Replacing the use of Plotly to ApexCharts, reduce unused Recharts

We noticed that on localhost here were the metrics we were getting when running the performance report:

![Baseline Performance Localhost](PerformanceImages/baseperformancelocalhostbyron.png)

**Before:**
- **FCP and LCP:** 5.0s
- **Total Blocking Time:** 260ms
- **Speed Index:** 5.0s

After replacing Plotly with ApexCharts and removing the unused Recharts and merging into staging and running the Lighthouse we then got these stats:

![After Performance Localhost](PerformanceImages/afterperformancelocalhostbyron.png)

**After:**
- **FCP and LCP:** 1.1s (reduced from 5.0s)
- **Total Blocking Time:** 0ms (reduced from 260ms)
- **Speed Index:** 1.1s (reduced from 5.0s)

#### Impact Analysis

I would assume there was a very big performance change in doing so, because when our app started we were instantly importing Plotly and Recharts, which:

- **Recharts** was not being used so it reduced the unused JS
- **Plotly** took around 1200kB which was loaded in the beginning, and taking a long time since it was a big and slow library, hence our FCP which was also our LCP, took the longest to load, because of all the downloading libraries we did in the beginning
- This would also cause our app to take a long time to load hence now after the changes our blocking time dropped to 0ms

![Built In Before](PerformanceImages/builtinbefore.png)

Our client side build also went from **built in 18.53s** in localhost to:

![Built In After](PerformanceImages/builtinafter.png)

**1.91s**

**Lead:** Byron  
**Link:** <!-- gitlab url to specific lines of code -->

---

### Change 2: Loading of Map Markers in Batches

After testing the first change that got MR'ed into staging our LCP, FCP, and Speed Index were all 3, respectively, of 1.1s (on my local machine, and on localhost:5000 before redeployment). I thought maybe if we made the markers in the world map load in batches, it would increase our LCP, since I'm guessing that was our largest part of the app? After making changes to the WorldMapSection file, and making my markers load in batches of 20, with a 50ms delay in between markers being loaded and drawn, here were the results:

*Note that I was comparing the staging branch after Change 1 and the current branch for this fix.*

![Before Batch Load](PerformanceImages/beforebatchload.png)

**Before our batch load:**
- **LCP:** 1.1s
- **FCP:** 1.1s
- **Speed Index:** 1.1s

At least for me it was at 1.1s on my device and on localhost but it was constant, after several Lighthouse reports which I kept re-running the results were constant, clearly it took 1.1s for the LCP, and FCP to load.

After changing the WorldMapSection and making markers load in batches here were the results:

![After Batch Load](PerformanceImages/afterbatchload.png)

**After batch loading:**
- **LCP:** 1.0s (improved by 0.1s)
- **FCP:** 1.0s (improved by 0.1s)
- **Speed Index:** 1.0s (improved by 0.1s)

#### Impact Analysis

The results, although by only 0.1s, were better. I've also re-ran the Lighthouse reports multiple times on the branch optimizing this issue for confirmation. It did make the app load faster, and by 0.1s.

The reason that might be the case is because: **The batching reduced the amount of JS being ran synchronously during the initial render.**

- **Before:** React rendered all the markers at once, Leaflet had to process all the DOM nodes, and it blocked the painting until JS finished
- **After:** React only rendered 20 markers initially, making Leaflet (I'm guessing) render fewer DOM nodes

**Lead:** Byron  
**Link:** <!-- gitlab url to specific lines of code -->

---

## Conclusion