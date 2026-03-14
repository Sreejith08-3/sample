# Assignment 2

This project is a frontend portal built with React and Vite. It includes:

- A dashboard UI styled to match the provided Figma-inspired design
- A block-based editor built with TipTap
- Local page persistence using `localStorage`
- Client-side routing between dashboard and editor views

## Framework Overview

The main framework used in this project is `React`.

React is a component-based JavaScript library for building interactive user interfaces. In this project, React is used to:

- Break the UI into reusable pieces such as the dashboard, editor, sidebar, widgets, and modals
- Manage dynamic state such as editor content, modal visibility, uploaded files, and save feedback
- Render UI updates efficiently when data changes

This project uses modern React with function components and hooks such as:

- `useState` for local component state
- `useEffect` for side effects like save-message timeouts
- `useCallback` for stable event handlers
- `useMemo` for derived values

## Why Vite Was Used

The project is powered by `Vite`, which is the build tool and development server.

Vite is used because it provides:

- Fast local development startup
- Hot module replacement during UI changes
- Simple React integration
- Optimized production builds

The Vite React plugin is configured through:

- [`vite.config.js`](/Users/sreejithvm/Desktop/Assignment2%202/vite.config.js)

## Core Libraries

### React Router

`react-router-dom` is used for client-side navigation. It allows the app to switch between the dashboard and editor without reloading the page.

Current routes:

- `/dashboard` renders the dashboard
- `/editor` renders the editor
- `/` redirects to `/dashboard`

Routing is defined in:

- [`src/App.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/App.jsx)
- [`src/main.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/main.jsx)

### TipTap

The editor is built using `TipTap`, which is a headless rich-text and block editor framework built on ProseMirror.

TipTap is used here because it supports:

- Custom block nodes
- Rich editing behavior
- Drag-and-drop block insertion
- Structured JSON output

This project extends TipTap with custom nodes for:

- Paragraphs
- Headings
- Todo lists
- Calendar widgets
- File uploads
- Images
- Videos

Key editor files:

- [`src/components/Editor.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/Editor.jsx)
- [`src/components/Sidebar.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/Sidebar.jsx)
- [`src/editor/extensions/ParagraphNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/ParagraphNode.jsx)
- [`src/editor/extensions/HeadingBlockNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/HeadingBlockNode.jsx)
- [`src/editor/extensions/TodoNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/TodoNode.jsx)
- [`src/editor/extensions/CalendarNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/CalendarNode.jsx)
- [`src/editor/extensions/FileUploadNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/FileUploadNode.jsx)
- [`src/editor/extensions/ImageBlockNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/ImageBlockNode.jsx)
- [`src/editor/extensions/VideoNode.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/editor/extensions/VideoNode.jsx)

### Lucide React

`lucide-react` is used for icons throughout the UI. It provides lightweight SVG-based React icons for buttons, status indicators, navigation, and widgets.

### React Calendar

`react-calendar` is used for the calendar widget inside the editor/dashboard content blocks.

### Bootstrap

Bootstrap is installed and imported in `main.jsx`. In the current app, most styling is custom CSS, but Bootstrap remains available if needed for future layout or utility use.

## Application Structure

### Entry Point

The application starts from:

- [`src/main.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/main.jsx)

This file:

- Creates the React root
- Wraps the app with `BrowserRouter`
- Loads the global CSS

### App Shell

The main app shell is:

- [`src/App.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/App.jsx)

Responsibilities:

- Renders the top navigation/header
- Defines the main routes
- Redirects the default route to the dashboard

### Pages

The app currently has two main pages:

- [`src/pages/DashboardPage.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/pages/DashboardPage.jsx)
- [`src/pages/EditorPage.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/pages/EditorPage.jsx)

#### Dashboard Page

The dashboard is a presentational portal page based on the provided design. It includes:

- Project summary card
- Meetings card
- Next steps card
- Upload assets card
- Project timeline card

This page is primarily layout-driven and styled through the global CSS in:

- [`src/index.css`](/Users/sreejithvm/Desktop/Assignment2%202/src/index.css)

#### Editor Page

The editor page renders the block editor UI. Users can:

- Drag blocks from the sidebar
- Add content blocks to the canvas
- Insert image and video URLs
- Save the page state
- Export page JSON

## State Management Approach

This project currently uses local React state rather than a global state library like Redux or Zustand.

That choice is reasonable here because:

- Most state is scoped to a specific component
- The app is relatively small
- Cross-page state is persisted through browser storage instead of a central store

Examples:

- Modal open/close state is local to the editor
- Save messages are local to the editor
- Dashboard display content is mostly static UI

## Data Persistence

The project uses `localStorage` to persist saved editor pages in the browser.

Persistence logic lives in:

- [`src/lib/editorStorage.js`](/Users/sreejithvm/Desktop/Assignment2%202/src/lib/editorStorage.js)

This module handles:

- Creating default editor documents
- Saving snapshots
- Loading the latest page
- Loading the list of saved pages
- Updating a saved page
- Deleting a saved page
- Exporting/importing JSON

This means the app does not require a backend for basic save/load behavior.

## Styling System

The main active styling file is:

- [`src/index.css`](/Users/sreejithvm/Desktop/Assignment2%202/src/index.css)

This file contains:

- Global layout rules
- Dashboard styling
- Editor styling
- Widget styling
- Responsive breakpoints

There are also reference files added for UI exploration:

- [`src/ReviewAndSend.tsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/ReviewAndSend.tsx)
- [`src/ReviewAndSend.module.css`](/Users/sreejithvm/Desktop/Assignment2%202/src/ReviewAndSend.module.css)
- [`src/App.tsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/App.tsx)
- [`src/App.css`](/Users/sreejithvm/Desktop/Assignment2%202/src/App.css)

These TypeScript/reference files are not the current runtime entry point of the app. The live app uses `App.jsx`.

## Editor Architecture

The editor has a modular structure:

### Sidebar

The sidebar exposes draggable block types:

- Paragraph
- Heading
- Todo
- Calendar
- File Upload
- Image
- Video

File:

- [`src/components/Sidebar.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/Sidebar.jsx)

### Editor Canvas

The canvas is powered by TipTap and accepts dropped block types. It converts block definitions into TipTap node content.

Main file:

- [`src/components/Editor.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/Editor.jsx)

Main behaviors:

- Drag-and-drop block insertion
- Image/video modal prompts
- Save page snapshot
- Export JSON
- Placeholder rendering

### Widgets

Reusable widget components are stored in:

- [`src/components/widgets/TodoWidget.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/widgets/TodoWidget.jsx)
- [`src/components/widgets/CalendarWidget.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/widgets/CalendarWidget.jsx)
- [`src/components/widgets/FileUploadWidget.jsx`](/Users/sreejithvm/Desktop/Assignment2%202/src/components/widgets/FileUploadWidget.jsx)

These are used both as part of the editor experience and as renderable content blocks.

## How the Dashboard and Editor Relate

The dashboard and editor are part of the same React application, but they serve different purposes:

- The dashboard is the polished client/project portal view
- The editor is the content-building tool

In other words:

- `DashboardPage` focuses on presentation
- `EditorPage` focuses on content creation

## Scripts

Available npm scripts from [`package.json`](/Users/sreejithvm/Desktop/Assignment2%202/package.json):

- `npm run dev` starts the Vite development server
- `npm run build` creates the production build
- `npm run preview` previews the production build locally

## Installation and Run

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

4. Preview the production build:

```bash
npm run preview
```

## Design and UI Notes

The dashboard styling was implemented to match the supplied Figma-like design as closely as possible using custom CSS. The layout includes:

- Soft light background
- Rounded panels
- Minimal shadow depth
- Pill navigation
- Structured card-based content areas

The implementation favors static clarity and visual matching over a heavy design framework.

## Current Limitations

- Saved data is browser-local only
- No backend or database is connected
- Some dashboard content is currently static for design accuracy
- The production build shows a Vite chunk-size warning, but the build completes successfully

## Summary

This project is a React + Vite frontend application with a TipTap-powered block editor and a custom dashboard UI. The framework choice is appropriate because React makes it easy to build reusable interactive UI components, while Vite keeps development and build performance fast. TipTap extends the project beyond a simple form-based UI by enabling a structured, block-oriented editing experience.
# sample
