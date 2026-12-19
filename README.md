# GitHub Profile Explorer

A responsive web app for exploring GitHub profiles and public repositories. Search by username to view profile details, repository statistics, and more.

## Features

- Search GitHub users and view their profile information
- Browse public repositories and sort by stars, update date, or name
- Search repositories and filter by language or forks
- View repository stars, forks, archive status, and last update
- See repository statistics and a language distribution chart
- Save recent searches and bookmarked profiles in the browser
- Switch between light and dark themes
- Handle missing users, empty searches, and API rate limits

## Built with

- HTML
- CSS
- JavaScript
- GitHub REST API

## Run locally

1. Open a terminal in the project folder.
2. Start a local server:

   ```sh
   python3 -m http.server 8000
   ```

3. Open <http://localhost:8000> in your browser.

## Live site

[Open GitHub Profile Explorer](https://rehanshaikh-07.github.io/github-profile-explorer/)

## Data note

Repository statistics are calculated from the repositories returned by GitHub’s public API. Unauthenticated API requests are rate-limited.

