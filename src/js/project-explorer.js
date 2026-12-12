const form = document.querySelector("#search-form");
const input = document.querySelector("#topic");
const searchView = document.querySelector("#search-view");
const resultsView = document.querySelector("#results-view");
const statusMessage = document.querySelector("#search-status");
const resultSummary = document.querySelector("#result-summary");
const noResults = document.querySelector("#no-results");
const backButton = document.querySelector("#back-to-search");
const searchButton = form.querySelector("button");
const projects = document.querySelectorAll(".search-result");

let requestId = 0;

function showSearch(topic = "") {
    searchView.hidden = false;
    resultsView.hidden = true;

    input.value = topic;
    statusMessage.textContent = "";
}

function showResults(topic) {
    searchView.hidden = true;
    resultsView.hidden = false;

    input.value = topic;

    const searchTerm = topic.toLowerCase().trim();
    let count = 0;

    projects.forEach(project => {
        const text = project.dataset.search.toLowerCase();
        const matches = text.includes(searchTerm);

        project.hidden = !matches;

        if (matches) {
            count++;
        }
    });

    resultSummary.textContent =
        `${count} project(s) found for "${topic}".`;

    noResults.hidden = count !== 0;
    statusMessage.textContent = "";
}

function restoreView() {
    requestId++;
    searchButton.disabled = false;

    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");

    if (topic && topic.trim()) {
        showResults(topic);
    } else {
        showSearch(history.state?.topic || "");
    }
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const topic = input.value.trim();

    if (!topic) {
        statusMessage.textContent = "Enter a search term.";
        return;
    }

    const currentRequest = ++requestId;

    searchButton.disabled = true;
    statusMessage.textContent = "Searching projects...";

    try {
        const response = await fetch(
            "https://api.oq-134b.site/validate-inputs",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: {
                        topic: topic
                    }
                })
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (
            !data.inputs ||
            typeof data.inputs.topic !== "string" ||
            !data.inputs.topic.trim()
        ) {
            throw new Error("Invalid response");
        }

        if (currentRequest !== requestId) return;

        const validatedTopic = data.inputs.topic;

        history.replaceState(
            { topic: topic },
            "",
            "/project-explorer/"
        );

        history.pushState(
            { topic: validatedTopic },
            "",
            `/project-explorer/?topic=${encodeURIComponent(validatedTopic)}`
        );

        showResults(validatedTopic);

    } catch (error) {
        if (currentRequest !== requestId) return;

        statusMessage.textContent =
            "Unable to complete the search. Please try again.";

    } finally {
        if (currentRequest === requestId) {
            searchButton.disabled = false;
        }
    }
});

backButton.addEventListener("click", () => {
    const topic = input.value;

    history.pushState(
        { topic: topic },
        "",
        "/project-explorer/"
    );

    showSearch(topic);
    input.focus();
});

window.addEventListener("popstate", restoreView);

restoreView();