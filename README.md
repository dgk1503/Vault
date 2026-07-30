# Museum of Tomorrow

A cinematic, scroll-driven digital exhibition experience built with React, TanStack Router/Start, Vite, and Tailwind CSS. The experience guides visitors through immersive exhibit halls with motion, atmosphere, and a polished interactive narrative.

## Overview

This project reimagines a museum visit as a fluid, story-led web experience. It combines immersive visuals, animated transitions, and a custom cursor and loading system to create the feeling of moving through a contemporary exhibition space.

## Highlights

- Scroll-based storytelling with layered exhibit sections
- Motion-rich transitions and reveal effects
- Custom cursor and loading experience
- Responsive, modern UI with reusable design primitives
- Lightweight server-rendered setup using TanStack Start

## Tech Stack

- React 19
- TanStack Router and TanStack Start
- TypeScript
- Vite
- Tailwind CSS
- GSAP, Lenis, and custom UI components

## Project Structure

- src/routes — route definitions and page-level metadata
- src/components/museum — immersive exhibit and motion components
- src/components/ui — reusable UI primitives
- api — server-side API entry points

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000 in your browser.

## Available Scripts

- npm run dev — start the local development server
- npm run build — create a production build
- npm run preview — preview the production build locally
- npm run lint — run ESLint
- npm run format — format the project with Prettier

## Deployment

The app is set up for modern frontend deployment and works well with Vercel or similar platforms that support Vite and TanStack Start builds.

## License

This project is intended for personal or portfolio use unless otherwise stated.
