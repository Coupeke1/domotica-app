# Domotica App

A modern and extensible home automation web application built with **React + TypeScript**, designed for managing scenes, devices, floor plans, and logging within a smart-home environment. The focus lies on usability, modularity, and clean software architecture.

## About the Project

The Domotica App was developed as part of an academic project and simulates a full smart-home management system. Users can:

* Configure scenes (e.g., "Movie Night", "Sleep Mode", "Cooking Mode")
* Control devices such as lights, switches, sensors, thermostats, and more
* Use an interactive floor plan to spatially manage devices
* View live logs of system actions and hardware interactions
* Apply automations and conditions (e.g., "if temperature > 23°C, turn on the fan")

## Features

### Scenes

* Create, update, and delete scenes
* Link actions to multiple devices at once
* Instantly activate scenes from the UI

### Device Management

* Realtime status display for lights, switches, sensors, etc.
* Grouping by room
* Support for mock-data and API integration

### FloorPlan

* Interactive SVG-based map
* Clickable devices
* Live visualization of state changes
* Drag and drop resizing of rooms

### Logging

* Timelines with filterable logs
* Debug and system-level events
* Clear timestamping and categorization

### Architecture

* **React + TypeScript** with component-based structure
* **Custom Hooks** for data fetching and state management
* **React Query** for caching and synchronization
* **Zustand Stores** for global state
* **Tailwind CSS** for consistent UI styling
* Clear separation between UI, domain logic, and service layers

## Technologies

* React (Vite)
* TypeScript
* Tailwind CSS
* React Query
* Zustand
* ESLint + Prettier
* ShadCn component library

## Project Structure

```
src/
  components/
    scenes/
    devices/
    floorplan/
    logging/
  hooks/
  services/
  types/
  store/
  pages/
  App.tsx
```

## Installation

```bash
git clone <repo-url>
cd ./domotica/
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Purpose of This Project

This project demonstrates front-end architectural principles such as modularity, scalability, error handling, data-layer separation, and performance optimization. It is used as a showcase for both academic evaluation and professional portfolio purposes.

## License

This project is free to use for educational and showcase purposes.
