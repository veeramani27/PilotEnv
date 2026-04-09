# PilotEnv

A lightweight, fully local centralized environment variable manager with CLI tools and an optional web UI. Designed for Windows (CMD & PowerShell) with zero cloud, zero databases, and zero external services.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)
![Node](https://img.shields.io/badge/node-%3E%3D14-green.svg)

---

## 🎯 Features

- **Centralized Management** — Store and manage all your project environment variables in one place
- **CLI-First Design** — Load variables directly into CMD or PowerShell sessions
- **Command Execution** — Run any command with injected environment variables (`env node server.js`)
- **Web UI** — Optional on-demand UI for visual management of variables
- **Project Scoping** — Organize variables by project with a `GLOBAL` fallback
- **Bulk Import/Export** — Import and export in both JSON and `.env` formats
- **Auto-Detection** — Automatically detects the current project via `PROJECT.txt`
- **Zero Cloud / Zero DB** — All data stored locally in a single JSON file

---

## 📁 Project Structure

```
PilotEnv/
├── loadenv.bat          # CMD script to load env vars into current session
├── loadenv.ps1          # PowerShell script to load env vars into current session
├── env.bat              # CMD wrapper to execute commands with injected env
├── envui.bat            # CMD script to start the web UI server
├── env_loader/
│   ├── server.js        # Express backend + REST API
│   ├── cli.js           # CLI engine (exec & load modes)
│   ├── package.json     # Node.js dependencies
│   ├── data/
│   │   ├── envs.json          # Central environment variable storage (gitignored)
│   │   └── envs.example.json  # Template for envs.json
│   ├── public/
│   │   ├── index.html   # Web UI (Tailwind CSS)
│   │   └── app.js       # Frontend logic
│   ├── controllers/     # API route controllers
│   ├── routes/          # API route definitions
│   └── utils/           # Utility helpers
```

---

## 🚀 Quick Start

### Prerequisites

- **Windows** (CMD or PowerShell)
- **Node.js** >= 14.0.0

### Installation

1. **Clone the repository:**

   ```cmd
   git clone https://github.com/veeramani27/PilotEnv.git
   cd PilotEnv
   ```

2. **Install dependencies:**

   ```cmd
   cd env_loader
   npm install
   cd ..
   ```

3. **Set up the environment data file:**

   ```cmd
   copy env_loader\data\envs.example.json env_loader\data\envs.json
   ```

   This creates your local environment data file from the template. The `envs.json` file is gitignored to protect your secrets.

4. **Add to PATH (optional but recommended):**

   Add the `PilotEnv` directory to your system `PATH` so that `loadenv`, `env`, and `envui` are available from any location:

   **Via GUI:**
   - Open **System Properties** → **Environment Variables**
   - Edit the **Path** variable and add the full path to the `PilotEnv` folder

   **Via PowerShell (admin):**
   ```powershell
   [Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\path\to\PilotEnv", "Machine")
   ```

---

## 📸 Screenshots

### CLI — Load & Execute

![Terminal](screenshots/terminal-1.png)

### Web UI — Manage Variables

![Web UI](screenshots/UI.png)

---

## 📦 Usage

### 1. `loadenv` — Load Variables Into Your Session

Injects environment variables into your **current** shell session.

```cmd
:: Load GLOBAL variables
loadenv

:: Load a specific project's variables
loadenv myproject
```

**Resolution Order:**

1. Reads `PROJECT.txt` in the current directory (if present)
2. Falls back to `GLOBAL` if no project is specified or file is missing
3. Project-specific variables override `GLOBAL` variables

---

### 2. `env` — Execute Commands with Injected Variables

Runs any command with environment variables loaded on-the-fly.

```cmd
env node server.js
env python main.py
env uvicorn main:app --reload

:: Specify a project
env -p=myproject node server.js
env --project myproject python main.py
```

**Supported flags:**

| Flag              | Description                     |
|-------------------|---------------------------------|
| `-p <project>`    | Load variables from a project   |
| `--project <name>`| Same as `-p`                    |

---

### 3. `envui` — Start the Web UI

Launches the optional web interface for visual management.

```cmd
envui
```

Then open **[http://localhost:3000](http://localhost:3000)** in your browser.

- Installs `npm` dependencies automatically on first run
- Server stops cleanly when you press `Ctrl+C`

---

## 🌐 Web UI Features

| Feature              | Description                                          |
|----------------------|------------------------------------------------------|
| **Project Manager**  | Create, rename, and delete projects                  |
| **Variable CRUD**    | Add, edit, delete, and search variables              |
| **Global Search**    | Search across all projects simultaneously            |
| **Bulk Import**      | Paste JSON or `.env` formatted data for import       |
| **Export**           | Download individual projects or all as `.env` files  |
| **Dark / Light Mode**| Toggle between themes (preference saved locally)     |
| **Copy to Clipboard**| One-click copy for variable names and values         |
| **Secret Masking**   | Values are masked by default, revealed on hover      |

---

## 📋 Data Format

All environment variables are stored in a single JSON file at `env_loader/data/envs.json`.

> **Note:** `envs.json` is excluded from version control. On first setup, copy the template file:
> ```cmd
> copy env_loader\data\envs.example.json env_loader\data\envs.json
> ```

Example structure:

```json
{
  "GLOBAL": {
    "API_URL": "http://localhost:3000",
    "DEBUG": "true"
  },
  "myproject": {
    "DATABASE_URL": "postgres://localhost:5432/mydb",
    "SECRET_KEY": "mysecret123"
  }
}
```

---

## 🔌 REST API

The Express server exposes the following endpoints:

| Method   | Endpoint                        | Description                     |
|----------|---------------------------------|---------------------------------|
| `GET`    | `/envs`                         | Return all environments         |
| `GET`    | `/envs/:project`                | Return specific project env     |
| `POST`   | `/envs/:project`                | Add/update a key-value pair     |
| `DELETE` | `/envs/:project/:key`           | Delete a key                    |
| `POST`   | `/projects/:project`            | Create an empty project         |
| `DELETE` | `/projects/:project`            | Delete a project                |
| `PUT`    | `/projects/:oldProject`         | Rename a project (body: `newName`) |
| `POST`   | `/envs/bulk`                    | Bulk upload (JSON body)         |
| `GET`    | `/export/all`                   | Download all as combined `.env` |
| `GET`    | `/export/env/:project`          | Download project as `.env`      |

---

## 🔧 Configuration

### `PROJECT.txt` Auto-Detection

Create a `PROJECT.txt` file in your project root containing the project name. When you run `loadenv` or `env` from that directory, the tool will automatically load the correct project's variables.

```
myproject
```

### Default Data

The `envs.example.json` file serves as a template. Copy it to `envs.json` to get started, then modify or extend it as needed. The `envs.json` file is automatically created by the server if it doesn't exist, but using the example file ensures you start with a known structure.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Inspired by [Infisical](https://infisical.com/) — but built to be lightweight and fully local
- Built with [Express.js](https://expressjs.com/), [Tailwind CSS](https://tailwindcss.com/), and [Lucide Icons](https://lucide.dev/)
