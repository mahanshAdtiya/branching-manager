# Heart's Desire Editor Tool

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](https://github.com/your-username/heart-desire-editor/actions)
[![Tech Stack](https://img.shields.io/badge/Tech%20Stack-React%20%7C%20Vite%20%7C%20TypeScript%20%7C%20Firebase%20%7C%20Upstash%20Redis-blue)](#-tech-stack)

## 📚 Table of Contents

* [Project Description](#project-description)
* [Media](#media-screenshots--videos)
* [Node Interaction](#-node-interaction)
* [Edges & Story Flow](#-edges--story-flow)
* [Node Dock](#-node-dock)
* [User Profile & Auth](#-user-profile--auth)
* [Chapter Selection & Theme](#-chapter-selection--theme)
* [Tech Stack](#-tech-stack)
* [Getting Started](#-getting-started-local-development)
* [CI/CD](#-cicd-with-github-actions--netlify-cli)

---

## 📖 Project Description

**Heart's Desire Editor** is a custom interactive story editor, designed to manage video-based narrative structures — inspired by Netflix's Bandersnatch. It enables creators to build branching storylines by connecting video nodes in a graph-like interface.

### 🧠 How It Works

* Each **video node** represents a part of the story. Nodes are draggable and can be connected to form complex branching paths.
* To connect nodes:

  * Hover over the **top-right corner** of a node to begin a connection.
  * Drag the edge to the **top-left corner** of another node.
  * Edge event listeners handle these interactions automatically.

### 📸 Media (Screenshots & Videos)

All assets are located in the `media/` folder.

#### Images

> Login screen

![Login Screen](media/img/login-page.png)

> Landing screen

![Landing Screen](media//img/landing-page.png)

> Editor screen

![Editor Screen](media/img/editor-page.png)

#### Videos

> Creating edge
![Creating Edge](media/video/creating-edge.gif)

> Creating node

![Create Node](media/video/create-node.gif)

> Deleting node

![Delete Node](media/video/delete-node.gif)

> Deleting edge

![Delete Edge](media/video/delete-edge.gif)

> Editing edge

![Edit Edge](media/video/edit-edge.gif)

> Editing node

![Edit Node](media/video/edit-node.gif)

### 🔍 Node Interaction

* **Click on a node** to expand and view its details.
* You can **edit and save** node details:

  * Using `⌘ + S` (Mac) or `Ctrl + S` (Windows), or
  * By clicking the **Save** button.
* Each node also includes a **video previewer** to visually inspect the node's content.

### 🧭 Edges & Story Flow

* There are two types of edges:

  * **Default Choice (Green):** the primary path from a node.
  * **Choice Array (Blue):** additional narrative options with associated text labels.
* Clicking on edge labels opens a **popover**:

  * For **normal choices**, you can update the label.
  * For **default choices**, labels are fixed.
  * You can **convert** between normal/default choices within the popover.
* **Edge deletion**:

  * Select the edge and press the `Delete` key.
* **Node deletion**:

  * Select a node and press the `Delete` key.

### 🧰 Node Dock

* At the **bottom of the editor**, there is a dock with 3 types of nodes:

  * `Timed`
  * `Untimed`
  * `Exploratory`
* Drag & drop from the dock to add new nodes to the canvas.

### 👤 User Profile & Auth

* The **top-right corner** shows the logged-in user’s Google profile picture.
* On click, you’ll see:

  * Name
  * Email
  * Logout button
* **Google Authentication via Firebase** is used.

  * Only users with email addresses ending in `@lila.com` are allowed access.

### 📂 Chapter Selection & Theme

* On the **top-left**, you can select the chapter to edit using the **Chapter Selector**.
* Next to the profile section, there's a **theme toggler** to switch between light/dark modes.

---


## ⚙️ Tech Stack

* **React** (with Vite)
* **TypeScript**
* **ShadCN UI** (Tailwind-based component library)
* **Upstash Redis** (for data management)
* **Firebase Auth** (Google login)

---

## 🚀 Getting Started (Local Development)

1. **Clone the repository**:

   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   ```

2. **Install Node.js and pnpm**:

   ```bash
   npm install -g pnpm
   ```

3. **Install dependencies**:

   ```bash
   pnpm install
   ```

4. **Create `.env` file**:

   Example `.env`:

   ```env
   # Upstash Variables
   VITE_UPSTASH_REDIS_REST_URL=
   VITE_UPSTASH_REDIS_REST_TOKEN=

   # Firebase Variables
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   measurementId=G-

   VITE_ALLOWED_DOMAIN=lila.com
   ```

5. **Run the development server**:

   ```bash
   pnpm run dev
   ```

---

## 🔄 CI/CD with GitHub Actions & Netlify CLI

> We use **GitHub Actions** to deploy to **Netlify** — without connecting the repo directly to Netlify.

### 🔁 Deployment Behavior

| Trigger           | Action                |
| ----------------- | --------------------- |
| Push to `development`    | Deploys to production |

### ✅ Secrets Used

* `NETLIFY_AUTH_TOKEN`
* `NETLIFY_SITE_ID`

### Workflow File: `.github/workflows/deploy.yml`

* Installs dependencies using pnpm
* Builds the app (output: `dist`)
* Deploys to Netlify using Netlify CLI