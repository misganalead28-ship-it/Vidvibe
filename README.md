# VidVibe

A mobile-first short video and photo app for the Aleta Wondo community.

## Run it
`index.html` is the complete app. No build step is needed; an internet connection is required for styling and sample videos.

## Publish with GitHub Pages
1. Create a public repository and upload `index.html`, `VidVibe.jsx` and `README.md`.
2. Open Settings → Pages.
3. Under "Build and deployment", choose "Deploy from a branch", then `main` and `/ (root)`. Save.
4. After a few minutes, open `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Source
`VidVibe.jsx` is the React source (needs `react`, `lucide-react`, Tailwind CSS).
The logo colours are set in the `tailwind.config` script inside `index.html`.
Editing the `.jsx` file does not update `index.html` until you rebuild it.

## Limits
Posts, saves and follows are stored only in each visitor's browser. Sharing posts between people needs a server.
Sample content is made up and phone numbers are placeholders.
