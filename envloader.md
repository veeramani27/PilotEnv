You are a senior systems engineer. Build a lightweight, fully local centralized environment variable manager with CLI tools and an optional UI. The system must be simple, dependency-light, and NOT use Docker, databases, or external services.

---

# 🎯 Goal

Create a tool similar to a minimal local version of Infisical, but:

* No encryption
* No cloud
* No heavy infra
* Fully local JSON-based storage
* CLI-first usage
* Optional UI (runs only on demand)

The System is focused to run in windows cmd and powershell.

---

# 📁 Folder Structure

The project must follow this exact structure:

cmd_tools/
│
├── loadenv              # windows cmd executable
├── env                  # windows cmd executable
├── envui                # windows cmd executable
│
└── env_loader/
    ├── server.js        # express backend
    ├── routes/
    ├── controllers/
    ├── utils/
    ├── data/
    │   └── envs.json    # central env storage
    ├── public/
    │   ├── index.html   # UI (HTML + Tailwind)
    │   └── app.js
    └── package.json

---

# 📦 Data Format

envs.json must follow:

{
"GLOBAL": {
"KEY": "value"
},
"project_name": {
"KEY": "value"
}
}

---

# ⚙️ CLI Requirements

All CLI commands must work from ANY directory globally (assume cmd_tools is added to PATH).
The server should start only when envui command is executed.

---

## 1. loadenv

Usage:

loadenv
loadenv project_name

Behavior:

* Loads environment variables into current shell session
* If project_name is not provided:

  * Auto-detect from PROJECT.txt in current directory
  * Fallback to GLOBAL
* Must export variables using windows-compatible syntax


---

## 2. env

Usage:

env python main.py
env node server.js
env uvicorn main:app --reload

env -p="project_name" python main.py
env --project project_name python main.py

Behavior:

* Loads env variables (GLOBAL + project-specific)
* Executes the given command with injected env
* Must support ANY executable (python, node, java, etc.)
* Must forward arguments correctly

---

## 3. envui

Usage:

envui

Behavior:

* Starts Express server
* Serves UI
* Runs only while process is active
* Stops cleanly on Ctrl+C

---

# 🧠 Logic Requirements

## Project Detection

* If PROJECT.txt exists in cwd:
  * Read project name from file
* Else:
  * Use GLOBAL only

---

## Env Resolution Order

1. GLOBAL
2. Project-specific (override GLOBAL)

---

# 🌐 Backend (Node.js + Express)

## Requirements

* No database (only JSON file)
* Read/write envs.json
* REST API

---

## API Endpoints

GET /
* serves the web page for UI

GET /envs
* Return all envs

GET /envs/:project
* Return specific project env

POST /envs/:project
* Add/update keys

DELETE /envs/:project/:key
* Delete a key

POST /envs/bulk
* Bulk upload JSON

GET /export/json
* Download envs.json

GET /export/env/:project
* Export as .env format

---

# 🎨 Frontend (HTML + Tailwind)

## Requirements

* Pure HTML + Tailwind (CDN)
* Vanilla JS (no frameworks)

---

## Features

* Select project (dropdown)
* View env variables
* Add / edit / delete variables
* Create new project
* Bulk JSON upload
* Export:

  * JSON
  * .env
* Clean UI (table-based)
* Responsive layout

---

# 🛠️ Implementation Details

## windows cmd/powershell Scripts

### loadenv

* Reads JSON
* Outputs:
  export KEY=value

---

### env

* Parse flags:
  * -p or --project
* Load env
* Execute command using:
  exec or env VAR=... command

---

### envui

* cd into env_loader
* run:
  npm install (only first time if needed)
  node server.js

---

# ⚡ Constraints

* No Docker
* No Redis
* No Postgres
* No authentication
* No encryption
* Minimal dependencies
* Fast startup

---

# ✅ Deliverables

1. Fully working CLI tools
2. Express backend
3. Tailwind UI
4. Sample envs.json
5. Instructions to:
   * Add cmd_tools to PATH
   * Run commands globally

---

# 💡 Bonus Features

* Search/filter env variables
* Copy-to-clipboard button
* Import/Export .env file support
* Auto-reload UI after changes

---

Build this as a clean, maintainable, production-quality local developer tool which is focused to run in windows cmd and powershell.
