# TaskFlow

A clean, responsive task manager built with React, TypeScript, and Vite. TaskFlow is designed to make everyday planning feel simple and focused.

## Features

- Create tasks with a priority and due date
- Mark tasks as complete and remove tasks
- Browse Today, Upcoming, All tasks, and Completed views
- Search tasks and filter by priority
- Automatically save tasks in browser local storage
- Responsive layout for desktop, tablet, and mobile

## Getting started

### Requirements

- Node.js 20.19+ or 22.12+
- npm

### Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### Production build

```bash
npm run build
npm run preview
```

## Project structure

```text
src/
  App.tsx       Main application and task interactions
  main.tsx      React entry point
  styles.css    Responsive application styles
index.html      HTML entry point
vite.config.ts Vite configuration
```

## Data and privacy

Tasks are stored in the browser's local storage on the device where they were created. This first version does not send task data to a server or sync it between devices. Clearing this site's browser storage will remove locally saved tasks.

## Roadmap

- [ ] Add task editing
- [ ] Add keyboard shortcuts
- [ ] Add automated tests
- [ ] Add optional cloud sync

## Contributing

Ideas, bug reports, and pull requests are welcome. Please open an issue to discuss larger changes before starting work.

## License

No license has been added yet. Until a license is chosen, normal copyright applies and reuse is not automatically permitted.
