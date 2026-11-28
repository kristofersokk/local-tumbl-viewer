# local-tumbl-viewer

![Vercel Deploy](https://deploy-badge.vercel.app/vercel/local-tumbl-viewer)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat)](http://makeapullrequest.com)
[![contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg?style=flat)](https://github.com/kristofersokk/local-tumbl-viewer/issues)

Free and open source webapp to view downloaded data of [TumblThree](https://github.com/TumblThreeApp/TumblThree) project.

## Development

Install [Vite+](https://viteplus.dev/), then run `vp install` and `vp run dev`.
Vite+ uses the pnpm version pinned in `package.json`.

## Deployed

This project is deployed to [tumblviewer.app](https://tumblviewer.app/) with Vercel analytics. Because this has MIT license, if you want you can deploy it yourself on your own page. A small ask, leave the about page intact.

## Offline use

The app has the ability to load all necessary files and work offline. If there's an update, then the app lets you update the app.

The app supports installing as a standalone app. In desktop, install option is next to star in address bar. In android, either a install popup opens, or in menu choose "Add to Home screen".

On mobile, choose Device, Dark, or Light in the theme control. Device follows the operating system's appearance; the desktop toggle switches directly between dark and light.

On mobile, library and blog controls are in the bottom bar. About is available near the top of the library and setup screens. Open the menu to change the theme or adjust blog filters and settings.

## Issues and feature requests

Feel free to create issues if you find bugs or if you want to request a feature. Or make a fork and make PR yourself.

## Supported platforms

- Tumblr
- Bluesky
- Twitter/X

Others coming later

### Filename template restriction

These blog types need filename template to begin with `%i`

- Tumblr search
- Bluesky
- Twitter/X

## Supported TumblThree settings

Only json metadata format is supported.

## Supported browsers

This app uses some experimental APIs to read the file system directly.
For now, only Chromium-based browsers eg Chrome, Edge, Brave etc are supported.
Check this [CanIUse](https://caniuse.com/?search=showDirectoryPicker).
