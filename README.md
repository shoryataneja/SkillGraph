# SkillGraph – Team Skill Matrix

SkillGraph is an interactive web application built using Next.js and Cytoscape.js to visualize relationships between team members and their skills along with proficiency levels.

---

# Live Demo

https://skill-graph-gamma.vercel.app/

---

# How to Run the Project Locally

Follow the steps below to set up and run the project on your system.

## 1. Clone the Repository

```bash
git clone https://github.com/shoryataneja/SkillGraph.git
cd SkillGraph
```

## 2. Install Dependencies

Make sure Node.js (version 16 or higher) is installed.

```bash
npm install
```

## 3. Start the Development Server

```bash
npm run dev
```

## 4. Open the Application

Open your browser and go to:

```
http://localhost:3000
```

## 5. Build for Production (Optional)

```bash
npm run build
npm start
```

---

# Features (Assignment Requirements)

The following features are implemented as per the assignment:

* Visualization of relationships between people and skills using a graph
* Representation of proficiency levels:

  * Learning (yellow)
  * Familiar (blue)
  * Expert (green)
* Color-coded edges based on proficiency
* Ability to add:

  * Person
  * Skill
  * Connection
* Ability to edit:

  * Person details (name and role)
  * Skill details
* Ability to delete:

  * People, skills, and connections
* Interactive graph using Cytoscape.js
* Side panel displaying:

  * Total people, skills, and connections
  * Most common skill
  * Top contributor
* Preloaded dataset from provided CSV
* Data persistence using localStorage

---

# Additional Features

The following features have been implemented beyond the assignment requirements:

## Layout Controls

* Toggle between horizontal and vertical graph layouts

## Graph Interaction

* Node hover highlighting
* Connected nodes and edges are emphasized
* Unrelated elements are dimmed for better focus

## Filtering

* Filter connections based on proficiency:

  * All
  * Expert
  * Familiar
  * Learning

## Editing Enhancements

* Side panel for editing person and skill details
* Add and remove skills directly from the person panel
* Add and remove people from the skill panel

## UI Improvements

* Clean and consistent layout
* Improved spacing and readability
* Smooth transitions and hover effects

## Theming

* Dark mode and light mode support
* Consistent theming across:

  * Navbar
  * Sidebar
  * Graph
  * Buttons
  * Filters

## Data Handling

* Default dataset loaded on first visit
* All changes stored in localStorage
* Data persists after page refresh

## Graph Improvements

* Curved edges for better readability
* Edge thickness varies based on proficiency
* Improved node spacing to reduce clutter

---

# Tech Stack

* Next.js (React with TypeScript)
* Cytoscape.js for graph visualization
* Tailwind CSS for styling
* Browser localStorage for persistence

---

# Notes

* This is a frontend-only application
* No backend or database is used
* All data is stored locally in the browser

---

# Author

Shorya Taneja
