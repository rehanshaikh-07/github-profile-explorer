const form = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username");
const profile = document.querySelector("#profile");
const clearButton = document.querySelector("#clear-search");
const recentSearches = document.querySelector("#recent-searches");
const bookmarksSection = document.querySelector("#bookmarks");
const themeToggle = document.querySelector("#theme-toggle");

const SEARCHES_KEY = "githubSearches";
const BOOKMARKS_KEY = "githubBookmarks";
const THEME_KEY = "theme";

function makeElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}

function readSavedList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function getBookmarks() {
  return readSavedList(BOOKMARKS_KEY);
}

function searchFor(username) {
  usernameInput.value = username;
  form.requestSubmit();
}

function renderRecentSearches() {
  recentSearches.replaceChildren();

  const saved = readSavedList(SEARCHES_KEY);
  if (saved.length === 0) return;

  const heading = makeElement("h2", "utility-heading", "Recent searches");
  const list = makeElement("div", "utility-list");
  const clearHistory = makeElement("button", "text-button", "Clear history");

  clearHistory.type = "button";
  clearHistory.addEventListener("click", () => {
    localStorage.removeItem(SEARCHES_KEY);
    renderRecentSearches();
  });

  saved.forEach(username => {
    const button = makeElement("button", "chip-button", username);
    button.type = "button";
    button.addEventListener("click", () => searchFor(username));
    list.append(button);
  });

  recentSearches.append(heading, list, clearHistory);
}

function saveRecentSearch(username) {
  const saved = readSavedList(SEARCHES_KEY);
  const updated = [
    username,
    ...saved.filter(name => name.toLowerCase() !== username.toLowerCase())
  ].slice(0, 5);

  localStorage.setItem(SEARCHES_KEY, JSON.stringify(updated));
  renderRecentSearches();
}

function renderBookmarks() {
  bookmarksSection.replaceChildren();

  const saved = getBookmarks();
  if (saved.length === 0) return;

  const heading = makeElement("h2", "utility-heading", "Bookmarked profiles");
  const list = makeElement("div", "utility-list");

  saved.forEach(username => {
    const button = makeElement("button", "chip-button", `@${username}`);
    button.type = "button";
    button.addEventListener("click", () => searchFor(username));
    list.append(button);
  });

  bookmarksSection.append(heading, list);
}

function showMessage(message, type = "info") {
  profile.replaceChildren();

  const card = makeElement("div", `message-card ${type}`, message);
  card.setAttribute("role", "status");
  profile.append(card);
}

function formatNumber(value) {
  return new Intl.NumberFormat().format(value || 0);
}

function makeExternalLink(url, label, className = "profile-link") {
  const link = makeElement("a", className, label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function renderProfile(user) {
  profile.replaceChildren();

  const layout = makeElement("div", "profile-layout");
  const card = makeElement("section", "profile-card");
  const header = makeElement("div", "profile-header");

  const avatar = makeElement("img", "profile-avatar");
  avatar.src = user.avatar_url;
  avatar.alt = `Avatar for ${user.login}`;
  avatar.loading = "lazy";

  const identity = makeElement("div", "profile-identity");
  identity.append(
    makeElement("p", "profile-kicker", "GITHUB PROFILE"),
    makeElement("h2", "profile-name", user.name || user.login),
    makeElement("p", "profile-username", `@${user.login}`)
  );

  header.append(avatar, identity);

  const bio = makeElement(
    "p",
    "profile-bio",
    user.bio || "This developer hasn’t added a bio yet."
  );

  const stats = makeElement("div", "stats-grid");

  [
    ["Repositories", user.public_repos],
    ["Followers", user.followers],
    ["Following", user.following]
  ].forEach(([label, value]) => {
    const stat = makeElement("div", "stat-card");
    stat.append(
      makeElement("span", "stat-label", label),
      makeElement("strong", "stat-value", formatNumber(value))
    );
    stats.append(stat);
  });

  const details = makeElement("div", "profile-details");

  if (user.location) {
    details.append(makeElement("span", "detail-item", `📍 ${user.location}`));
  }

  if (user.company) {
    details.append(makeElement("span", "detail-item", `🏢 ${user.company}`));
  }

  if (user.blog) {
    const website = /^https?:\/\//i.test(user.blog)
      ? user.blog
      : `https://${user.blog}`;

    details.append(makeExternalLink(website, "↗ Website"));
  }

  if (user.twitter_username) {
    details.append(
      makeExternalLink(
        `https://x.com/${encodeURIComponent(user.twitter_username)}`,
        `X: @${user.twitter_username}`
      )
    );
  }

  const actions = makeElement("div", "profile-actions");
  actions.append(
    makeExternalLink(user.html_url, "View GitHub profile", "primary-link")
  );

  const bookmarkButton = makeElement("button", "secondary-button");
  bookmarkButton.type = "button";

  function updateBookmarkButton() {
    const isSaved = getBookmarks().includes(user.login);
    bookmarkButton.textContent = isSaved ? "★ Bookmarked" : "☆ Bookmark";
    bookmarkButton.setAttribute("aria-pressed", String(isSaved));
  }

  bookmarkButton.addEventListener("click", () => {
    const saved = getBookmarks();
    const updated = saved.includes(user.login)
      ? saved.filter(name => name !== user.login)
      : [...saved, user.login];

    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
    updateBookmarkButton();
    renderBookmarks();
  });

  updateBookmarkButton();
  actions.append(bookmarkButton);

  const joined = new Date(user.created_at).toLocaleDateString("en", {
    month: "long",
    year: "numeric"
  });

  card.append(
    header,
    bio,
    stats,
    details,
    actions,
    makeElement("p", "joined-date", `On GitHub since ${joined}`)
  );

  const side = makeElement("aside", "profile-side");
  const languagePanel = makeElement("section", "content-panel language-panel");

  languagePanel.append(
    makeElement("h3", "panel-heading", "Languages"),
    makeElement("p", "panel-placeholder", "Loading repository languages…")
  );

  side.append(languagePanel);
  layout.append(card, side);
  profile.append(layout);

  return { languagePanel, side };
}

function renderLanguages(repos, panel) {
  panel.replaceChildren(makeElement("h3", "panel-heading", "Languages"));

  const counts = {};

  repos.forEach(repo => {
    if (repo.language) {
      counts[repo.language] = (counts[repo.language] || 0) + 1;
    }
  });

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    panel.append(
      makeElement("p", "panel-placeholder", "No language data available.")
    );
    return;
  }

  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  entries.slice(0, 5).forEach(([language, count]) => {
    const row = makeElement("div", "language-row");
    const percentage = Math.round((count / total) * 100);
    const label = makeElement("div", "language-label");

    label.append(
      makeElement("span", "", language),
      makeElement("span", "language-percent", `${percentage}%`)
    );

    const track = makeElement("div", "language-track");
    const bar = makeElement("div", "language-bar");
    bar.style.width = `${percentage}%`;
    track.append(bar);

    row.append(label, track);
    panel.append(row);
  });
}

function renderRepositories(repos) {
  const section = makeElement("section", "content-panel repositories-panel");
  const header = makeElement("div", "repositories-header");
  header.append(
    makeElement("h3", "panel-heading", "Repositories"),
    makeElement("span", "repo-count", `${repos.length} public`)
  );

  const controls = makeElement("div", "repo-controls");

  const sort = document.createElement("select");
  sort.setAttribute("aria-label", "Sort repositories");

  [
    ["stars", "Most stars"],
    ["updated", "Recently updated"],
    ["name", "Name A–Z"]
  ].forEach(([value, label]) => {
    const option = makeElement("option", "", label);
    option.value = value;
    sort.append(option);
  });

  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search repositories";
  search.setAttribute("aria-label", "Search repositories");

  const language = document.createElement("select");
  language.setAttribute("aria-label", "Filter by language");

  const allLanguages = makeElement("option", "", "All languages");
  allLanguages.value = "";
  language.append(allLanguages);

  [...new Set(repos.map(repo => repo.language).filter(Boolean))]
    .sort()
    .forEach(name => {
      const option = makeElement("option", "", name);
      option.value = name;
      language.append(option);
    });

  const forkLabel = makeElement("label", "fork-filter");
  const forksOnly = document.createElement("input");
  forksOnly.type = "checkbox";
  forkLabel.append(forksOnly, document.createTextNode(" Forks only"));

  controls.append(sort, search, language, forkLabel);

  const grid = makeElement("div", "repo-grid");
  const empty = makeElement(
    "p",
    "panel-placeholder",
    "No matching repositories."
  );
  const loadMore = makeElement("button", "load-more-button", "Load more");
  loadMore.type = "button";

  let visibleCount = 6;

  function drawRepositories() {
    const query = search.value.trim().toLowerCase();

    let matching = repos.filter(repo => {
      const nameMatches = repo.name.toLowerCase().includes(query);
      const languageMatches = !language.value || repo.language === language.value;
      const forkMatches = !forksOnly.checked || repo.fork;

      return nameMatches && languageMatches && forkMatches;
    });

    if (sort.value === "name") {
      matching.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort.value === "updated") {
      matching.sort(
        (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
      );
    } else {
      matching.sort((a, b) => b.stargazers_count - a.stargazers_count);
    }

    grid.replaceChildren();
    const shown = matching.slice(0, visibleCount);

    shown.forEach(repo => {
      const card = makeElement("article", "repo-card");
      const titleRow = makeElement("div", "repo-title-row");

      titleRow.append(makeExternalLink(repo.html_url, repo.name, "repo-name"));

      if (repo.fork) {
        titleRow.append(makeElement("span", "repo-badge", "Fork"));
      }

      const description = makeElement(
        "p",
        "repo-description",
        repo.description || "No description provided."
      );

      const footer = makeElement("div", "repo-meta");

      if (repo.language) {
        footer.append(makeElement("span", "repo-language", repo.language));
      }

      footer.append(
        makeElement("span", "repo-meta-item", `★ ${formatNumber(repo.stargazers_count)}`),
        makeElement("span", "repo-meta-item", `⑂ ${formatNumber(repo.forks_count)}`)
      );

      card.append(titleRow, description, footer);
      grid.append(card);
    });

    empty.hidden = matching.length !== 0;
    loadMore.hidden = shown.length >= matching.length;
  }

  sort.addEventListener("change", drawRepositories);

  search.addEventListener("input", () => {
    visibleCount = 6;
    drawRepositories();
  });

  language.addEventListener("change", () => {
    visibleCount = 6;
    drawRepositories();
  });

  forksOnly.addEventListener("change", () => {
    visibleCount = 6;
    drawRepositories();
  });

  loadMore.addEventListener("click", () => {
    visibleCount += 6;
    drawRepositories();
  });

  section.append(header, controls, grid, empty, loadMore);
  profile.append(section);
  drawRepositories();
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const username = usernameInput.value.trim();

  if (!username) {
    showMessage("Enter a GitHub username to get started.", "error");
    usernameInput.focus();
    return;
  }

  showMessage(`Finding @${username}…`);

  try {
    const userResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (userResponse.status === 404) {
      showMessage(
        "We couldn’t find that GitHub profile. Check the username and try again.",
        "error"
      );
      return;
    }

    if (userResponse.status === 403 || userResponse.status === 429) {
      showMessage(
        "GitHub’s request limit was reached. Wait a little, then try again.",
        "error"
      );
      return;
    }

    if (!userResponse.ok) {
      throw new Error("Profile request failed.");
    }

    const user = await userResponse.json();
    saveRecentSearch(user.login);

    const panels = renderProfile(user);

    try {
      const reposResponse = await fetch(
        `https://api.github.com/users/${encodeURIComponent(user.login)}/repos?sort=updated&per_page=100`
      );

      if (!reposResponse.ok) {
        throw new Error("Repository request failed.");
      }

      const repos = await reposResponse.json();

      renderLanguages(repos, panels.languagePanel);
      renderRepositories(repos);
    } catch {
      panels.languagePanel.replaceChildren(
        makeElement("h3", "panel-heading", "Languages"),
        makeElement("p", "panel-placeholder", "Repository details couldn’t be loaded.")
      );

      panels.side.append(
        makeElement(
          "p",
          "message-card error",
          "The profile loaded, but repositories couldn’t be fetched."
        )
      );
    }
  } catch {
    showMessage(
      "Could not connect to GitHub. Check your connection and try again.",
      "error"
    );
  }
});

clearButton.addEventListener("click", () => {
  usernameInput.value = "";
  profile.replaceChildren();
  usernameInput.focus();
});

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
});

if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark-theme");
  themeToggle.textContent = "Light mode";
}

renderRecentSearches();
renderBookmarks();