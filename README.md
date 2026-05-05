# Flappy Bird Clone (JavaScript + Canvas)

A Flappy Bird-style game built with plain JavaScript, HTML, and the HTML5 Canvas API.

## Features

- Canvas size is fixed at `400x600`
- Bird physics with gravity and flap impulse
- Pipes spawn from the right, move left, and use randomized gap positions
- Collision with pipes or ground ends the game
- Score increases by 1 for each passed pipe
- Three game states: start, playing, and game over

## Project Structure

- `index.html`
- `style.css`
- `script.js`

## Run Locally

No dependencies are required.

Option 1: open `index.html` directly in your browser.

Option 2: serve the folder locally:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Controls

- `SPACE`: start, flap, and restart
- Mouse click / tap: start, flap, and restart

## How the Game Loop Works

The game uses `requestAnimationFrame` to render smoothly in sync with the browser.

- Each frame measures elapsed time (`delta`)
- Elapsed time is accumulated
- The game updates in fixed steps (60 updates/sec) for stable physics
- After updates, the current game state is drawn to canvas
- The next animation frame is requested

This pattern keeps movement and collision behavior consistent even if frame rendering speed changes.

## How Collision Detection Works

The bird is treated as a rectangle (based on its radius), and each pipe is split into two rectangles (top and bottom).

- On each update, the game checks rectangle overlap between the bird and pipe sections
- If overlap is detected, state switches to game over
- The game also checks if the bird touches the ground (or top boundary), which also ends the game

## Push to GitHub (Step by Step)

1. Initialize a repository (if not already initialized):
   ```bash
   git init
   ```
2. Add files:
   ```bash
   git add .
   ```
3. Commit:
   ```bash
   git commit -m "Create Flappy Bird canvas game"
   ```
4. Create a new repository on GitHub.
5. Link your local repo to GitHub (replace with your URL):
   ```bash
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   ```
6. Push:
   ```bash
   git branch -M main
   git push -u origin main
   ```

## Deploy on Vercel (Step by Step)

1. Go to [vercel.com](https://vercel.com) and sign in.
2. Click **Add New...** -> **Project**.
3. Import your GitHub repository.
4. Keep default settings for a static site.
5. Click **Deploy**.
6. After deployment, Vercel shows your live URL (for example, `https://your-project.vercel.app`).
7. Any future push to your main branch can auto-deploy updates.

If you use the Vercel CLI instead:

```bash
npm i -g vercel
vercel
vercel --prod
```

The CLI prints your live deployment URL when finished.
