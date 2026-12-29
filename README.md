# Highs and Lows

Build a low, balance an air column, then make its pressure increase while air keeps rising. Watch a side view of the air and a Northern Hemisphere surface wind map together. Try **Lift the same air** and look for the barometer response.

Two equal-area columns exchange mass for six hours. In the centre the pressure change is lower import minus upper export, expressed in hPa. Sharing the mass change equally between two layers implies upward transfer equal to half the sum of those two signed flows. This assumption illustrates continuity and does not calculate vertical speed. The nearby column takes the opposite change. The map depicts typical surface flow for the pressure contrast, independently of custom fluxes.

Open **Where did the first low come from?** for a separate jet stream experiment. For background, see the [Met Office on pressure systems](https://weather.metoffice.gov.uk/learn-about/weather/how-weather-works/high-and-low-pressure) and [US National Weather Service on divergence](https://www.weather.gov/source/zhu/ZHU_Training_Page/Miscellaneous/Divergence/divergence.html).

## Open the lesson

Download [index.html](index.html) and open it in a modern browser. The simulation works offline. These synthetic examples are for learning only. Never use them for flight planning.

![Weather School interactive lesson](docs/preview.jpg)

## Development

Use Node.js 20 or later. Run `npm test` to rebuild the self-contained page and test the model. No package installation is required. Edit the files in `src/` and commit the rebuilt `index.html`.

The valley and cloud artwork are from [Cloud Lab](https://github.com/awestuk/cloud-lab) and [Updraft](https://github.com/awestuk/updraft). The bundled Inter font is distributed under the [SIL Open Font License](assets/inter/LICENSE).
