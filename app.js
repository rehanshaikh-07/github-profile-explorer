const form = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username");
const profile = document.querySelector("#profile");
const clearButton = document.querySelector("#clear-search");
const recentSearches = document.querySelector("#recent-searches");
const bookmarksSection = document.querySelector("#bookmarks");

clearButton.addEventListener("click", function () {
  usernameInput.value = "";
  profile.replaceChildren();
  usernameInput.focus();
});
function addText(tagName, text, parent = profile) {
  const element = document.createElement(tagName);
  element.textContent = text;
  parent.append(element);
  return element;
}
function saveRecentSearch(username) {
  const saved = JSON.parse(
    localStorage.getItem("githubSearches") || "[]"
  );

  const updated = [
    username,
    ...saved.filter(
      name => name.toLowerCase() !== username.toLowerCase()
    )
  ].slice(0, 5);

  localStorage.setItem("githubSearches", JSON.stringify(updated));
  recentSearches.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = "Recent searches";
  recentSearches.append(heading);
const clearHistoryButton = document.createElement("button");
clearHistoryButton.type = "button";
clearHistoryButton.textContent = "Clear history";

clearHistoryButton.addEventListener("click", function () {
  localStorage.removeItem("githubSearches");
  recentSearches.replaceChildren();
});

recentSearches.append(clearHistoryButton);

  updated.forEach(function (name) {
    const searchButton = document.createElement("button");
    searchButton.type = "button";
    searchButton.textContent = name;
    searchButton.addEventListener("click", function () {
      usernameInput.value = name;
      form.requestSubmit();
    });
    recentSearches.append(searchButton);
  });
}
function renderBookmarks() {
  const saved = JSON.parse(
    localStorage.getItem("githubBookmarks") || "[]"
  );

  bookmarksSection.replaceChildren();

  if (saved.length === 0) return;

  addText("h2", "Bookmarked profiles", bookmarksSection);

  saved.forEach(function (username) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `@${username}`;

    button.addEventListener("click", function () {
      usernameInput.value = username;
      form.requestSubmit();
    });

    bookmarksSection.append(button);
  });
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const username = usernameInput.value.trim();

  if (username === "") {
   
    profile.textContent = "Please enter a GitHub username.";
    return;
  }

  profile.textContent = "Loading profile…";

  try {
    const profileResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (profileResponse.status === 404) {
      profile.textContent = "That GitHub user was not found.";
      return;
    }

    if (
      profileResponse.status === 403 ||
      profileResponse.status === 429
    ) {
      profile.textContent =
        "GitHub's request limit was reached. Please wait a little and try again.";
      return;
    }

    if (!profileResponse.ok) {
      throw new Error("Could not load the GitHub profile.");
    }

    const user = await profileResponse.json();
    
saveRecentSearch(user.login);

    profile.replaceChildren();

    const avatar = document.createElement("img");
    avatar.src = user.avatar_url;
    avatar.alt = `Avatar for ${user.login}`;
    avatar.width = 100;
    profile.append(avatar);

    addText("h2", user.name || user.login);
    addText("p", `@${user.login}`);
    addText("p", user.bio || "No bio provided");
    addText("p", `Followers: ${user.followers}`);
    addText("p", `Following: ${user.following}`);
    addText("p", `Public repositories: ${user.public_repos}`);
    const bookmarkButton = document.createElement("button");
const bookmarkKey = "githubBookmarks";

function getBookmarks() {
  return JSON.parse(localStorage.getItem(bookmarkKey) || "[]");
}

function updateBookmarkButton() {
  const saved = getBookmarks().includes(user.login);
  bookmarkButton.textContent = saved
    ? "Remove bookmark"
    : "Bookmark profile";
}

updateBookmarkButton();

bookmarkButton.addEventListener("click", function () {
  const saved = getBookmarks();

  if (saved.includes(user.login)) {
    const updated = saved.filter(name => name !== user.login);
    localStorage.setItem(bookmarkKey, JSON.stringify(updated));
  } else {
    saved.push(user.login);
    localStorage.setItem(bookmarkKey, JSON.stringify(saved));
  }

  updateBookmarkButton();
  renderBookmarks();
});

profile.append(bookmarkButton);

    if (user.location) {
      addText("p", `Location: ${user.location}`);
    }

    if (user.company) {
      addText("p", `Company: ${user.company}`);
    }

    const joinedDate = new Date(user.created_at).toLocaleDateString(
      "en",
      {
        month: "long",
        year: "numeric"
      }
    );

    addText("p", `Joined GitHub: ${joinedDate}`);

    const githubLink = document.createElement("a");
    githubLink.href = user.html_url;
    githubLink.textContent = "View GitHub profile";
    githubLink.target = "_blank";
    githubLink.rel = "noopener noreferrer";
    profile.append(githubLink);

    if (user.blog) {
      const websiteLink = document.createElement("a");
      websiteLink.href = /^https?:\/\//i.test(user.blog)
        ? user.blog
        : `https://${user.blog}`;
      websiteLink.textContent = "Visit website";
      websiteLink.target = "_blank";
      websiteLink.rel = "noopener noreferrer";
      profile.append(websiteLink);
    }

    if (user.twitter_username) {
      const twitterLink = document.createElement("a");
      twitterLink.href =
        `https://x.com/${encodeURIComponent(user.twitter_username)}`;
      twitterLink.textContent = `X: @${user.twitter_username}`;
      twitterLink.target = "_blank";
      twitterLink.rel = "noopener noreferrer";
      profile.append(twitterLink);
    }

    try {
      const reposResponse = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`
      );

      if (
        reposResponse.status === 403 ||
        reposResponse.status === 429
      ) {
        addText(
          "p",
          "GitHub's request limit was reached, so repositories could not be loaded."
        );
        return;
      }

      if (!reposResponse.ok) {
        throw new Error("Could not load repositories.");
      }

      const repos = await reposResponse.json();
      const totalStars = repos.reduce(function (total, repo) {
  return total + repo.stargazers_count;
}, 0);

addText("p", `Stars across these repositories: ${totalStars}`);
const totalForks = repos.reduce(function (total, repo) {
  return total + repo.forks_count;
}, 0);
const averageStars =
  repos.length > 0 ? totalStars / repos.length : 0;

addText(
  "p",
  `Average stars per fetched repository: ${averageStars.toFixed(1)}`
);

addText("p", `Forks across these repositories: ${totalForks}`);
const languageCounts = {};

repos.forEach(function (repo) {
  if (repo.language) {
    languageCounts[repo.language] =
      (languageCounts[repo.language] || 0) + 1;
  }
});

const mostUsedLanguage = Object.entries(languageCounts)
  .sort((a, b) => b[1] - a[1])[0];

addText(
  "p",
  `Most-used language: ${
    mostUsedLanguage
      ? `${mostUsedLanguage[0]} (${mostUsedLanguage[1]} repos)`
      : "No language data"
  }`
);

addText(
  "p",
  `Different languages: ${Object.keys(languageCounts).length}`
);
const languageSection = document.createElement("section");
addText("h2", "Language distribution", languageSection);

const totalLanguageRepos = Object.values(languageCounts)
  .reduce((total, count) => total + count, 0);

Object.entries(languageCounts)
  .sort((a, b) => b[1] - a[1])
  .forEach(function ([language, count]) {
    const row = document.createElement("div");
    row.className = "language-row";

    const percentage = Math.round(
      (count / totalLanguageRepos) * 100
    );

    const label = document.createElement("span");
    label.textContent = `${language} — ${percentage}%`;

    const track = document.createElement("div");
    track.className = "language-track";

    const bar = document.createElement("div");
    bar.className = "language-bar";
    bar.style.width = `${percentage}%`;

    track.append(bar);
    row.append(label, track);
    languageSection.append(row);
  });

profile.append(languageSection);

      const repoSection = document.createElement("section");
      addText("h2", "Public repositories", repoSection);

      const sortSelect = document.createElement("select");

      [
        ["stars", "Most stars"],
        ["updated", "Recently updated"],
        ["name", "Name A–Z"]
      ].forEach(function ([value, label]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        sortSelect.append(option);
      });

      repoSection.append(sortSelect);

      const repoSearch = document.createElement("input");
      repoSearch.type = "search";
      repoSearch.placeholder = "Search repositories";
      repoSearch.setAttribute("aria-label", "Search repositories");
      repoSection.append(repoSearch);

      const languageSelect = document.createElement("select");
      languageSelect.setAttribute("aria-label", "Filter by language");

      const allLanguagesOption = document.createElement("option");
      allLanguagesOption.value = "";
      allLanguagesOption.textContent = "All languages";
      languageSelect.append(allLanguagesOption);

      const languages = [
        ...new Set(
          repos
            .map(function (repo) {
              return repo.language;
            })
            .filter(Boolean)
        )
      ].sort();

      languages.forEach(function (language) {
        const option = document.createElement("option");
        option.value = language;
        option.textContent = language;
        languageSelect.append(option);
      });

      repoSection.append(languageSelect);
      const forkCheckbox = document.createElement("input");
forkCheckbox.type = "checkbox";
forkCheckbox.id = "forks-only";

const forkLabel = document.createElement("label");
forkLabel.htmlFor = "forks-only";
forkLabel.append(forkCheckbox, document.createTextNode(" Forks only"));

repoSection.append(forkLabel);

      const repoList = document.createElement("div");
      repoSection.append(repoList);
      let visibleRepoCount = 5;

const loadMoreButton = document.createElement("button");
loadMoreButton.type = "button";
loadMoreButton.textContent = "Load more";
repoSection.append(loadMoreButton);

      function renderRepositories() {
        const query = repoSearch.value.trim().toLowerCase();
        const selectedLanguage = languageSelect.value;
        const forksOnly = forkCheckbox.checked;

        const matchingRepos = repos.filter(function (repo) {
          const nameMatches = repo.name.toLowerCase().includes(query);
          const languageMatches =
            selectedLanguage === "" ||
            repo.language === selectedLanguage;
            const forkMatches = !forksOnly || repo.fork;

          return nameMatches && languageMatches && forkMatches;
        });

        if (sortSelect.value === "name") {
          matchingRepos.sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } else if (sortSelect.value === "updated") {
          matchingRepos.sort(
            (a, b) =>
              new Date(b.updated_at) - new Date(a.updated_at)
          );
        } else {
          matchingRepos.sort(
            (a, b) => b.stargazers_count - a.stargazers_count
          );
        }

        repoList.replaceChildren();

        const topRepos = matchingRepos.slice(0, visibleRepoCount);

        if (topRepos.length === 0) {
          addText("p", "No matching repositories found.", repoList);
        }

        topRepos.forEach(function (repo) {
          const card = document.createElement("article");

          const link = document.createElement("a");
          link.href = repo.html_url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = repo.name;

          const description = document.createElement("p");
          description.textContent =
            repo.description || "No description provided.";

          const details = document.createElement("p");
          const status = repo.archived
  ? "Archived"
  : repo.fork
    ? "Fork"
    : "Public";

const updatedDate = new Date(repo.updated_at).toLocaleDateString(
  "en",
  {
    month: "short",
    year: "numeric"
  }
);

details.textContent =
  `${status} · ${repo.language || "Language not specified"} · ` +
  `★ ${repo.stargazers_count} · Forks: ${repo.forks_count} · ` +
  `Updated ${updatedDate}`;

card.append(link, description, details);
repoList.append(card);

        });
        loadMoreButton.hidden = topRepos.length >= matchingRepos.length;
      }

      sortSelect.addEventListener("change", renderRepositories);
      repoSearch.addEventListener("input", renderRepositories);
      forkCheckbox.addEventListener("change", renderRepositories);
      languageSelect.addEventListener("change", renderRepositories);
      loadMoreButton.addEventListener("click", function () {
  visibleRepoCount += 5;
  renderRepositories();
});

      renderRepositories();
      profile.append(repoSection);
    } catch (error) {
      addText(
        "p",
        "The profile loaded, but its repositories could not be fetched."
      );
    }
  } catch (error) {
    profile.textContent =
      "Could not load the profile. Check your connection and try again.";
  }
});
const themeToggle = document.querySelector("#theme-toggle");

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
  themeToggle.textContent = "Light mode";
}

themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("dark-theme");

  const darkModeIsOn =
    document.body.classList.contains("dark-theme");

  localStorage.setItem("theme", darkModeIsOn ? "dark" : "light");

  themeToggle.textContent = darkModeIsOn
    ? "Light mode"
    : "Dark mode";
});
const savedSearches = JSON.parse(
  localStorage.getItem("githubSearches") || "[]"
);

if (savedSearches.length > 0) {
  saveRecentSearch(savedSearches[0]);
  
}
renderBookmarks();