# Darlin' - Make Your Days Count

Darlin' is an AI-powered productivity web application built with Next.js, React, ShadCN UI, Tailwind CSS, and Genkit. It aims to help users organize their day, find motivation, and stay focused on their goals.

## Features

- **Motivational Kickstart**: AI-generated motivational messages based on user goals.
- **Daily Focus Image**: AI-generated inspiring image related to user objectives.
- **AI Schedule Suggestion**: Genkit flow to create a daily schedule based on goals, priorities, and time.
- **Customizable Daily Roadmap**: Manage and track daily tasks with priorities and notification options.
- **Log to Obsidian**: Export daily roadmap and notes in a Markdown format for Obsidian.
- **Progressive Web App (PWA)**: Installable on desktop and mobile devices for an app-like experience.
- **Theme Toggle**: Light, dark, and system theme support.
- **Responsive Design**: Adapts to various screen sizes.

## Tech Stack

- **Framework**: Next.js (App Router)
- **UI Library**: React
- **Styling**: Tailwind CSS
- **Components**: ShadCN UI
- **AI Integration**: Genkit (with Google Gemini)
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm, yarn, or pnpm

### Installation

1.  Clone the repository:
    ```bash
    git clone <your-repository-url>
    cd darlin-app 
    ```
2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```
3.  Set up environment variables:
    Create a `.env.local` file in the root directory by copying `.env.example` (if provided) or by adding your `GOOGLE_API_KEY` if you are using Google AI Studio for Genkit:
    ```env
    GOOGLE_API_KEY=your_google_ai_studio_api_key_here
    ```

### Running the Development Server

To run the Next.js development server (usually on `http://localhost:9002` as configured in `package.json`):

```bash
npm run dev
```

To run the Genkit development flow server (for local AI flow testing, usually on `http://localhost:4000`):
Open a new terminal and run:
```bash
npm run genkit:dev
```
Or, if you want it to watch for changes in your flow files:
```bash
npm run genkit:watch
```

### Building for Production

```bash
npm run build
```

### Starting the Production Server

```bash
npm run start
```

## PWA Setup

To ensure PWA functionality:
1.  **Icons**: Make sure you have the necessary icon files in the `/public/` and `/public/icons/` directories as referenced by `src/app/layout.tsx` and `public/manifest.json`. This includes:
    *   `/public/favicon.ico`
    *   `/public/apple-touch-icon.png`
    *   Icons specified in `public/manifest.json` (e.g., `icon-192x192.png`, `icon-512x512.png`). One of these should be maskable for adaptive icons on Android.
2.  **HTTPS**: PWAs require HTTPS. Deploy your application to a hosting provider that supports HTTPS.
3.  **Test**: After deployment, test the "Add to Home Screen" or "Install" functionality in your browser.

## Deployment

Deploy your application to any platform that supports Next.js (e.g., Vercel, Netlify, Firebase Hosting). Ensure your environment variables (like `GOOGLE_API_KEY`) are configured on your hosting platform.

---

This project was bootstrapped in Firebase Studio.
