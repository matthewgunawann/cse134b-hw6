
# CSE 134B - Homework 6

Matthew Gunawan

## Links

- GitHub: https://github.com/matthewgunawann/cse134b-hw6
- Website: https://cse134b-hw6matthewgunawan.netlify.app/

## Build and Preview

Tested using Node.js v22.9.0, npm v10.8.3, and Eleventy v3.1.8.

```bash
npm ci
npm run build
npm start
```

Visit http://localhost:8080/ to see the website.

The files created will be placed in the directory `_site/`. Netlify uses `npm run build` as the build command and `_site` as the publish directory.

## Part 1 - Static Site Generator

Moved all my existing portfolio assets into Eleventy. All of the pages share the same layout, navigation, footer and the same CSS style.

Shared files:

- `src/_includes/base.njk`
- `src/_includes/header.njk`
- `src/_includes/footer.njk`
- `src/css/styles.css`

Try the shared layout by modifying the content of footer.njk and rebuild the website. The change should show on all the pages using the layout.

Example pages:

- https://cse134b-hw6matthewgunawan.netlify.app/
- https://cse134b-hw6matthewgunawan.netlify.app/about/
- https://cse134b-hw6matthewgunawan.netlify.app/projects/

## Part 2 - Project Collection

My projects data is in the file `_data/projects.json` located in the project folder `src/`.

The project index is in src/projects.njk and each project page is generated using src/project-detail.njk.

I started with two project entries, AstroType and NBA Workload & Performance Analysis. Then I added Personal Portfolio Website to the JSON file and rebuilt site. Without altering either of the above templates, the third project showed up on the index and was served a separate detail page.

- Project index: https://cse134b-hw6matthewgunawan.netlify.app/projects/
- New project: https://cse134b-hw6matthewgunawan.netlify.app/projects/personal-portfolio/

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

The purpose of my portfolio is basically to be used for recruiters and others interested in my work and experience.

A user can navigate from home to Projects, choose Personal Portfolio Website and see the information about the repository of the website on GitHub.

I gave this page the GitHub component because visitors can view the repository information, and get a look at the project's source code that they are reading about.

The shared layout is in `src/_includes/base.njk`, the project content is in `src/_data/projects.json`, and the component is in `src/js/github-repo.js`.

Eleventy builds the HTML files. The GitHub component is browser-based and queries the current data of a repository. The dropdown will change the value of the `view` attribute, and the selected preference will be stored in localStorage.

### 2. Testing and Failure Recovery

I've tested the GitHub component with Chrome DevTools.

If the request was successful, the repository information was displayed. I tried simulating the network failure and pressed Refresh, which showed me an error message and had changed the text of the button to Retry.

The `loadRepository()` method handles successful and failed requests. This method will be called again when the Retry button is pressed, and the page will not be reloaded.

Also, I deactivated the JavaScript. The project content, navigation, and the link to the project's GitHub existed. The fallback message is set in src/project-detail.njk via the `noscript` element.

### 3. Option B - Fetch and Error Handling

Fetch doesn't automatically fail the request if the server responds with a 404, since it still got an HTTP response.

In `src/js/github-repo.js` I test:

```javascript
if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
}
```

This throws an error for unsuccessful responses, which is handled by the catch block, which shows a message of error and a Retry button.

### 4. Option A - The API Is Frequently Unavailable

I would store the most recent successful API response and its time in localStorage.

I would change the loadRepository() in src/js/github-repo.js to show the data that was stored, if it fails. I would also show a message as to when the data was retrieved. If there is no stored data, the component would show the error message and Retry button.

The benefit is that it is possible to see repository information when the API isn't available. The drawback of this is that the information could be dated.

I would test this by loading the data, blocking the API request, see what data is cached, then unblock it and test the Retry button.

### 5. AI Code Review

![AI code review](screenshots/ai-code-review.png)

Shadow DOM was considered an advantage by the AI, due to its ability to isolate the HTML and CSS of the component from the rest of the website.

It suggested to extract the API fetching and validation logic out of the loadRepository() method and place it in a separate function fetchRepositoryData().

I went to the code of the repo file in src/js/github-repo.js and saw that the function called loadRepository() does the work of fetching the data, validating it, sending status messages, etc., and also does error handling.

I agree that this segregation of responsibilities could make the code easier to test and maintain. I would still stick with my current solution for now though, as the component is slight, and already has its own rendering methods.

I would test successful requests, failed requests, retry and switching between the two display options before making the change.

## Extra Credit - Project Explorer

https://cse134b-hw6matthewgunawan.netlify.app/project-explorer/

On the Project Explorer, visitors can search the projects by title, category or technology without reloading the page.

Files:

- `src/project-explorer.njk`
- `src/js/project-explorer.js`

In the submit handler the preventDefault() is called and a POST request is sent to:

https://api.oq-134b.site/validate-inputs

The request is made with the following Content-Type: application/json and JSON.stringify() to pass the search term.

Example:

```json
{
    "inputs": {
        "topic": "JavaScript"
    }
}
```

The returned topic is then used to filter the projects in `showResults()`. The browser will submit the form normally without `preventDefault()`, which means that it will go to the default submission location or reopen the page.

Implemented shareable URLs, browser Back and Forward navigation, and refreshing with the History API and URLSearchParams.

I checked for matching results, no results, refreshing, browsing history, network errors and retrying requests locally.