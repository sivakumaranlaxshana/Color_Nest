# ColorNest

ColorNest is a Color Palette Studio for website designs. It generates five random colors at a time and shows each color’s HEX code. You can keep individual colors locked while you generate a new palette.

## Run locally

1. Keep the four project files together in the same folder.
2. Double-click `index.html` to open it in your browser.

ColorNest uses HTML, CSS, and vanilla JavaScript and works offline. It requires no installation or build step.

## Use the studio

- Select **Generate palette** to change all unlocked colors.
- Click or tap a swatch to copy its HEX code. A message confirms the copy. If your browser blocks clipboard access, ColorNest shows the code in a selectable field.
- Select a swatch’s lock button to keep that color. Select it again to unlock the color.
- Select **Save palette** to add the current colors to **Favorites**. You can copy saved colors or select **Remove** to delete a saved palette.

Favorites are stored in your browser with `localStorage`. If your browser blocks storage for local files, you can keep favorites for the current visit. Use Tab to move through controls and Enter or Space to activate buttons.

## Deploy as a static website

Put the four files at the root of a new GitHub repository with a `main` branch. Use either of the following hosting options when you want to publish.

### Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Choose **Other** for the framework preset and use the repository root as the root directory.
3. Leave the build command blank and keep the default output directory. Vercel will serve the files from the project root.
4. Select **Deploy**. Vercel will display the website address when publishing finishes.

[Vercel build settings](https://vercel.com/docs/builds/configure-a-build)

### GitHub Pages

On GitHub Free, use a public repository for GitHub Pages.

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose the `main` branch and `/(root)` folder, then select **Save**.
4. Open the website address shown under **Settings → Pages** once publishing finishes.

[GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
