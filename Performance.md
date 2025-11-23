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
![Performance Baseline](PerformanceImages/mimeType.png)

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

**Issue 5:** Our lighthouse report reported That we should enable text compressoin Which is a good idea To reduce size and as we learned in our class.

**Issue 6:** We are not using any caching. Catchpoint is saying 15 static files have inadequate cache settings. we notice this with our code aswell ; For example, the /api/countries/names route is called on every page load to fetch the list of countries, but since country names are static metadata that rarely change, making a database query on every request is inefficient. Without caching headers, the browser will re-fetch this data every time, causing unnecessary network requests and database load even though the data hasn't changed. We should add Cache-Control headers with appropriate max-age values to these routes so the browser can cache the responses. As well as severSeide Caching to ensure efficientcy and overall perfomance as more users use the app. 

**Issue 7:** We noticed one of our routes in The comparison pages was calling some unessesary fetches that could be optimize now 2 setes of fethces are going out one after another. We could Use One route and add Health expend to it we can get rid of the seond set of fetches.


---

## Summary of Changes
### Change 1: Lazy Load Map

I refactored the world map to be lazy loaded, so its JavaScript and CSS are split into a separate chunk and only requested when the map actually appears.
Previously, the Leaflet map (JS + CSS) was part of the initial bundle, so its styles and scripts were treated as if they were critical for first paint, even though the user doesn’t need the map to understand the initial content.


**Before:**
- **FCP and LCP:** 1.9s, 2.0s
- **Total Blocking Time:** 460ms
- **Speed Index:** 2.1s

![Baseline Performance Localhost](PerformanceImages/renderBlocking.png)

**After:**
- **FCP and LCP:** 0.9s, 0.9s
- **Total Blocking Time:** 0ms
- **Speed Index:** 0s

![Baseline Performance Localhost](PerformanceImages/renderBlockAfter.png)

#### Impact Analysis
    Although not huge there were still performance improvements in doing this
    as it reduced our bundled.css size since this seperated into its own .js & .css chunk
    and no longer are leaflet styling being considered as critical and blocking FCP & LCP
    however I believe this would have been solved by the inline css regardless of lazy loading.

**Lead:** Radin 

**Link:**
https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blame/staging/client/src/pages/HomePage.jsx?ref_type=heads#L13

https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blame/staging/client/src/pages/HomePage.jsx?ref_type=heads#L190

### Change 2: Add 'Critical' inline CSS to src/index.html
    I extracted a small set of critical, above-the-fold styles and inlined them directly in src/index.html inside a <style> block. These styles cover:
    Global layout (page background, layout container)
    The hero section (headline, subtitle)
    Core section headings
    Inline loading/error banners
    The rest of the styles (tables, charts, map, footer, etc.) remain in the main bundled CSS file, which is still loaded as a normal stylesheet.


**Before:**
- **FCP and LCP:** 1.9s, 2.0s
- **Total Blocking Time:** 460ms
- **Speed Index:** 2.1s

![Baseline Performance Localhost](PerformanceImages/renderBlocking.png)


**After:**
- **FCP and LCP:** 0.9s, 0.9s
- **Total Blocking Time:** 0ms
- **Speed Index:** 0s

![Baseline Performance Localhost](PerformanceImages/renderBlockAfter.png)

#### Impact Analysis
    The main performance improvement came from extracting a small set of “critical” styles (global layout, hero section, basic section headings, and inline loading/error banners) and inlining them in a <style> block in src/index.html.
    This ensures that the above-the-fold content can be styled as soon as the HTML is parsed, instead of depending entirely on the bundled CSS file. Our main bundled CSS is still loaded as a normal stylesheet and therefore remains render-blocking, but it now mostly contains non-critical styles (e.g., detailed table styling, charts, map, footer).

**Lead:** Radin 
**Link:** https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blob/staging/client/index.html?ref_type=heads#L7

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
**Link:** https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blob/staging/client/src/components/ShareBarChart.jsx?ref_type=heads 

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
**Link:** https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blob/staging/client/src/components/WorldMapSection.jsx?ref_type=heads 

---

### Change 3: Optimizing Route to Remove Unnecessary Fetches
After looking through our code we realized that one of our routes had unnecessary fetches. We figured that this would cause unnecessary fetches that would not be optimal, so we tested in the performance tab how long the requests were taking when we used that feature that was using that function. So we removed one fetch and we added health expend to the route it was using and only used that one fetch.

**Before Optimization:**
![Before Route Optimization](PerformanceImages/OptimizingRouteBefore.png)

**After Optimization:**
![After Route Optimization](PerformanceImages/OptimizingRouteAfter.png)

#### Impact Analysis

Before removing the unnecessary fetch, the route had 2 sets of fetches that took about 500ms each to complete totaling to 1 second . After the optimization, it is only one set that takes 500ms. This resulted in saving half a second (500ms) every time this route was used.

**Lead:** Hasani 
**Link:** https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blob/staging/client/src/components/Comparison.jsx?ref_type=heads

---

### Change 4: Enabling Text Compression

Lighthouse suggested that we enable text compression to improve performance. We added compression middleware in the server.mjs file at the top so that everything gets compressed and transfer sizes can be reduced.

**Before Compression:**
![Lighthouse Compression Warning](PerformanceImages/compressionlighthousebefore.png)

#### Impact Analysis

The compression implementation successfully reduces the transfer size of responses. As shown in the response headers below, the `Content-Encoding: br` (Brotli compression) is present on the left-hand side, which proves that compression is working and responses are being compressed before being sent to the client. This reduces the amount of data transferred over the network, improving load times especially on slower connections.

![Compression Response Headers](PerformanceImages/compressionresponseBandA.png)

As shown in the compression size comparison below, the left-hand side (with compression) shows transfer sizes that are half or less compared to the right-hand side (without compression). For example, the `/api/countries/names` fetch is 1.4KB with compression as opposed to 2.3KB without compression. Similarly, the `/api/countries?year=2022` route is 23.8KB without compression and 5.2KB with compression, demonstrating a significant reduction in data transfer size.

![Compression Size Comparison](PerformanceImages/CompressionSize.png)

**Lead:** Hasani 
**Link:** https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blob/staging/server/server.mjs?ref_type=heads

---

### Change 5: Implementing Server-Side and Browser-Side Caching

I realized from doing the Catchpoint test that we have a lot of routes that could benefit from caching, both server-side and browser-side. Server-side caching makes it more optimal as more users are using the application, reducing database load and improving response times. We added server-side and browser-side caching to our routes and also to our dist files. We figured that not only the expensive routes could benefit from caching, but all of them could.

**Before Caching:**
![Catchpoint Cache Test](PerformanceImages/cachpointcahce.png)

#### Impact Analysis

As shown in the response headers below, on the left-hand side with caching, the `Cache-Control: public, max-age` header can be seen, proving that browser-side caching is working and responses are being cached.

![Compression Response Headers with Cache](PerformanceImages/compressionresponseBandA.png)

We reloaded the page, cleared the cache, and then did the operation and sent it again. We looked at the Network tab under the timings and looked for the times the response took. The first time it waited for the server for 84.81ms. The second time, it only waited for 2.04 milliseconds.

We then tested it again and looked at the headers for a response that should be taken from the cache. As shown below, the status code is `200 OK (from disk cache)`, showing that caching has worked.

![Cache Verification](PerformanceImages/ShowCache.png)

**Lead:** Hasani 
**Link:** https://gitlab.com/dawson-cst-cohort-2026/520/section3/teams/teamradinbyronhasani/520-project-yang-freeman-democri/-/blob/staging/server/routers/countries.mjs?ref_type=heads

---

## Conclusion
Our performance improvements showed that some of the biggest gains came from removing render-blocking CSS and replacing heavier libraries with lighter, more efficient alternatives. One of the most surprising insights for me (Radin) was realizing that concepts we’re traditionally taught—such as avoiding inline CSS—can actually have unintended negative effects on real-world performance if not handled carefully. Working through these optimizations helped me understand that even practices sometimes viewed as “bad” in theory can have valid use cases in practice. Overall, I gained a better understanding of web performance tools, how to interpret their results, and what I can tweak to see improvements.

Another performance improvement that we noticed was that some libraries are really big compared to others, like the use of Plotly versus ApexCharts. It's really big and if the use of those 2 libraries are to make charts, we should try to use the same library throughout the project, and use the one that isn't as big if theyr'e similar. Similarly, loading big libraries make our app slower as we load the app becomes the JS import will cause LCP, FCP and the speed index to take awhile. The removal of Plotly also increased the JS used in the project.

Moreover, as for loading markers within a world map, if there's many many countries to load, it would make the app faster to load these markers in batches to improve the speed index, because it won't clog the loading time, doing them in batches. Although the difference is not big, we did see a very slight improvement in LCP, FCP and Speed Index score. 

A performance Improvemnt That we noticed was caching how caching makes the site more optimized after its has be initally loaded. The cache makes it so that it doesn't have to always go to the source to get things and that sabes a lot of time. Sometimes it can be negligable with our app because our scale is small but on a large scale and even with ours it could be a game changer.


 