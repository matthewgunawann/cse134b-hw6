class GitHubRepo extends HTMLElement {
    static get observedAttributes() {
        return ["view"];
    }

    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    padding: 1rem;
                    margin-top: 1rem;
                    background: var(--card-color);
                    color: var(--text-color);
                    border: 1px solid var(--border-color);
                    border-radius: 8px;
                }

                button {
                    font: inherit;
                    padding: 0.5rem 1rem;
                    background: var(--button-color);
                    color: var(--text-color);
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    cursor: pointer;
                }

                button:focus-visible {
                    outline: 3px solid #f59e0b;
                    outline-offset: 3px;
                }

                p {
                    overflow-wrap: anywhere;
                }
            </style>

            <p id="status" role="status" aria-live="polite">
                Loading repository information...
            </p>

            <div id="details"></div>

            <button id="refresh" type="button">
                Refresh
            </button>
        `;

        this.status = this.shadowRoot.querySelector("#status");
        this.details = this.shadowRoot.querySelector("#details");
        this.button = this.shadowRoot.querySelector("#refresh");

        this.data = null;
        this.loading = false;

        this.button.addEventListener("click", () => {
            this.loadRepository();
        });
    }

    connectedCallback() {
        this.loadRepository();
    }

    attributeChangedCallback() {
        if (this.data) {
            this.render();
        }
    }

    async loadRepository() {
        if (this.loading) return;

        this.loading = true;
        this.data = null;

        this.status.textContent = "Loading repository information...";
        this.details.replaceChildren();

        try {
            const repository = this.getAttribute("repository");

            const response = await fetch(
                `https://api.github.com/repos/${repository}`,
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            if (
                !data ||
                typeof data.name !== "string" ||
                typeof data.stargazers_count !== "number" ||
                typeof data.forks_count !== "number" ||
                typeof data.open_issues_count !== "number" ||
                typeof data.updated_at !== "string" ||
                Number.isNaN(Date.parse(data.updated_at))
            ) {
                throw new Error("Invalid response");
            }

            this.data = data;
            this.render();

            this.status.textContent = "Repository information loaded.";
            this.button.textContent = "Refresh";

        } catch (error) {
            this.status.textContent =
                "Unable to load repository information. Please try again.";

            this.button.textContent = "Retry";
        } finally {
            this.loading = false;
        }
    }

    addDetail(label, value) {
        const paragraph = document.createElement("p");
        const heading = document.createElement("strong");

        heading.textContent = `${label}: `;

        paragraph.append(
            heading,
            document.createTextNode(String(value))
        );

        this.details.appendChild(paragraph);
    }

    render() {
        if (!this.data) return;

        const view = this.getAttribute("view");
        const data = this.data;

        this.details.replaceChildren();

        this.addDetail("Repository", data.name);

        if (view === "activity") {
            this.addDetail(
                "Last updated",
                new Date(data.updated_at).toLocaleString()
            );

            this.addDetail("Open issues", data.open_issues_count);
            this.addDetail("Default branch", data.default_branch || "Unavailable");
        } else {
            this.addDetail("Language", data.language || "Unavailable");
            this.addDetail("Stars", data.stargazers_count);
            this.addDetail("Forks", data.forks_count);
        }
    }
}

customElements.define("github-repo", GitHubRepo);

const repo = document.querySelector("github-repo");
const viewSelect = document.querySelector("#repo-view");
const controls = document.querySelector("#repo-controls");

if (repo && viewSelect && controls) {
    const storageKey = "repository-view";

    try {
        const savedView = localStorage.getItem(storageKey);

        if (savedView === "overview" || savedView === "activity") {
            viewSelect.value = savedView;
        }
    } catch (error) {
        // The control still works without localStorage.
    }

    repo.setAttribute("view", viewSelect.value);
    controls.hidden = false;

    viewSelect.addEventListener("change", () => {
        repo.setAttribute("view", viewSelect.value);

        try {
            localStorage.setItem(storageKey, viewSelect.value);
        } catch (error) {
            // The preference cannot be saved.
        }
    });
}