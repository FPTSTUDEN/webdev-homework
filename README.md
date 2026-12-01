# Student Restaurant Directory

A vanilla JavaScript app for finding student restaurants in Finland and viewing their daily or weekly menus.

## Features

- Filter restaurants by city or provider, or show favorites.
- Open a restaurant to request its daily or weekly menu.
- Favorites are saved in the browser.

## Run locally

From the repository root, start a local static server:

```sh
python -m http.server 8000
```

On Windows, `py -m http.server 8000` may be used instead. Open `http://localhost:8000/`.

Alternatively, open `index.html` directly in a browser. Some browsers restrict JavaScript modules or API requests from `file://` pages, so serving the app locally is more reliable.

## Data and deployment

Restaurant and menu data come from the Metropolia REST API. If the restaurant list is unavailable, the app uses its local fallback data; menu requests still require the API.

Pushes to `main` deploy the app to [GitHub Pages](https://fptstuden.github.io/webdev-homework/restaurants/) through the [Pages workflow](.github/workflows/deploy-assignment.yml).
