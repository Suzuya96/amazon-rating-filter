# Amazon Low Rating Filter

A lightweight Manifest V3 Chrome extension that filters Amazon search results by a custom star rating range, with toggles to hide unrated and sponsored listings.

Built with help from Claude.

## Features
- **Custom Star Range:** Filter results by exact minimum and maximum star ratings (e.g., `1.0` to `3.5`).
- **Quick Presets:** One-click buttons for `1–2`, `2–3`, `3–3.5`, and `All` ratings.
- **Hide Unrated Listings:** Toggle off products with zero reviews or missing ratings.
- **Hide Sponsored Listings:** Automatically strip out sponsored ads and promoted placements.
- **Dual Controls:** Adjust settings on the fly via the floating bottom-right overlay panel or the browser toolbar popup.

## Supported Marketplaces
- Amazon US (`amazon.com`)
- Amazon UK (`amazon.co.uk`)
- Amazon Canada (`amazon.ca`)
- Amazon India (`amazon.in`)
- Amazon Australia (`amazon.com.au`)
- Amazon Germany (`amazon.de`)

## How to Install
1. Click the green **Code** button above and select **Download ZIP** (or clone this repository).
2. Extract the downloaded ZIP folder on your computer.
3. Open your browser and navigate to `chrome://extensions` (or `brave://extensions`).
4. Toggle **Developer mode** ON in the top-right corner.
5. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
```[cite: 6, 7, 8]# amazon-rating-filter
Chrome extension (Manifest V3) to filter Amazon search results by custom star rating ranges, with toggles to hide unrated and sponsored listings.
