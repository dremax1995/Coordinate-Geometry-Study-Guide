# G11 Coordinate Geometry Study Guide (PWA)

An interactive Grade 11 CSEC Mathematics Coordinate Geometry learning studio and installable Progressive Web App (PWA) with visualisers, step-by-step LaTeX worked examples, derivation animations, CSEC Paper 2 past paper practice, and optional offline natural voice narration.

## Hosting as a PWA on GitHub Pages

This repository includes an automated GitHub Actions workflow (`.github/workflows/deploy-pages.yml`) pre-configured for subpath-safe PWA builds.

### Steps to Publish

1. Push this repository to GitHub (on the `main` or `master` branch). If you previously added GitHub's starter `.github/workflows/static.yml`, delete it so only `deploy-pages.yml` deploys to GitHub Pages.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Wait for the **Deploy PWA to GitHub Pages** workflow in the **Actions** tab to finish (or trigger it manually via **Run workflow**).
5. Open your published `https://<username>.github.io/<repo>/` link and click **Install App** (or **Add to Home Screen** on iPhone/iPad).

### Offline & Voice Behaviour on GitHub Pages

- **Lightweight Base PWA (`2.6 MB`)**: Installs all interactive lessons, graphs, calculators, and CSEC past-paper practice sets for 100% offline study.
- **Natural Voices Online**: Pre-recorded natural **Kore** (female) and **Charon** (male) voice clips stream directly from your GitHub Pages static site when online with no backend server required.
- **Optional Offline Natural Voices**: Students can opt in anytime (via the welcome prompt or **Settings → Offline Natural Voices**) to cache **Female (`+3.5 MB`)**, **Male (`+3.5 MB`)**, or **Both (`+7.0 MB`)** directly in browser storage for full offline voice playback.
