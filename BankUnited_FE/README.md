# BankUnited_FE

Front-end application for BankUnited, built with [React](https://react.dev/) and [Vite](https://vite.dev/).

## Tech stack

- React 19
- Vite 8 (dev server and build)
- oxlint (linting)

## Prerequisites

- Node.js 20.19+ or 22.12+ (developed with Node 22)
- npm 10+

## Getting started

```bash
cd BankUnited_FE
npm install
npm run dev
```

The dev server starts at http://localhost:5173 with hot module reloading.

## Available scripts

| Command           | Description                                   |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the development server                  |
| `npm run build`   | Create a production build in `dist/`          |
| `npm run preview` | Serve the production build locally            |
| `npm run lint`    | Lint the source code with oxlint              |

## Project structure

```
BankUnited_FE/
├── public/            # Static files served as-is
├── src/
│   ├── assets/        # Images and other imported assets
│   ├── App.jsx        # Root component
│   ├── App.css        # Root component styles
│   ├── index.css      # Global styles
│   └── main.jsx       # Application entry point
├── index.html         # HTML template
├── vite.config.js     # Vite configuration
└── package.json
```

## Building for production

```bash
npm run build
```

The optimized output is written to `dist/`, which can be deployed to any static host.
