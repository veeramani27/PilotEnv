const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');

const app = express();
const PORT = 3000;
const ENVS_FILE = path.join(__dirname, 'data', 'envs.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read envs
async function readEnvs() {
  try {
    if (!await fs.pathExists(ENVS_FILE)) {
      await fs.writeJson(ENVS_FILE, { GLOBAL: {} }, { spaces: 2 });
    }
    return await fs.readJson(ENVS_FILE);
  } catch (error) {
    console.error('Error reading envs file:', error);
    return { GLOBAL: {} };
  }
}

// Helper to write envs
async function writeEnvs(envs) {
  try {
    await fs.writeJson(ENVS_FILE, envs, { spaces: 2 });
  } catch (error) {
    console.error('Error writing envs file:', error);
    throw error;
  }
}

// GET /envs - Return all envs
app.get('/envs', async (req, res) => {
  const envs = await readEnvs();
  res.json(envs);
});

// POST /projects/:project - Create empty project
app.post('/projects/:project', async (req, res) => {
  const { project } = req.params;
  const envs = await readEnvs();
  if (!envs[project]) {
    envs[project] = {};
    await writeEnvs(envs);
  }
  res.json({ message: 'Project created', project });
});

// DELETE /projects/:project - Delete a project
app.delete('/projects/:project', async (req, res) => {
  const { project } = req.params;
  const envs = await readEnvs();
  if (envs[project]) {
    delete envs[project];
    await writeEnvs(envs);
    res.json({ message: 'Project deleted', project });
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

// PUT /projects/:oldProject - Rename a project
app.put('/projects/:oldProject', async (req, res) => {
  const { oldProject } = req.params;
  const { newName } = req.body;
  const envs = await readEnvs();
  
  if (!envs[oldProject]) {
    return res.status(404).json({ message: 'Project not found' });
  }
  if (envs[newName]) {
    return res.status(400).json({ message: 'New project name already exists' });
  }

  envs[newName] = envs[oldProject];
  delete envs[oldProject];
  
  await writeEnvs(envs);
  res.json({ message: 'Project renamed', oldProject, newName });
});

// POST /envs/bulk - Bulk upload JSON or .env data
app.post('/envs/bulk', async (req, res) => {
  const bulkData = req.body;
  const envs = await readEnvs();

  // Deep merge
  for (const [proj, vars] of Object.entries(bulkData)) {
    if (!envs[proj]) envs[proj] = {};
    Object.assign(envs[proj], vars);
  }

  await writeEnvs(envs);
  res.json({ message: 'Bulk update successful' });
});


// GET /envs/:project - Return specific project env
app.get('/envs/:project', async (req, res) => {
  const { project } = req.params;
  const envs = await readEnvs();
  res.json(envs[project] || {});
});

// POST /envs/:project - Add/update keys (supports rename via oldKey)
app.post('/envs/:project', async (req, res) => {
  const { project } = req.params;
  const { key, value, oldKey } = req.body;
  const envs = await readEnvs();
  
  if (!envs[project]) envs[project] = {};
  
  // Handle rename
  if (oldKey && oldKey !== key) {
    delete envs[project][oldKey];
  }
  
  envs[project][key] = value;
  
  await writeEnvs(envs);
  res.json({ message: 'Updated', project, key, value });
});

// DELETE /envs/:project/:key - Delete a key
app.delete('/envs/:project/:key', async (req, res) => {
  const { project, key } = req.params;
  const envs = await readEnvs();
  
  if (envs[project] && envs[project][key] !== undefined) {
    delete envs[project][key];
    await writeEnvs(envs);
    res.json({ message: 'Deleted', project, key });
  } else {
    res.status(404).json({ message: 'Key not found' });
  }
});

// GET /export/all - Export all as combined .env
app.get('/export/all', async (req, res) => {
  const envs = await readEnvs();
  let content = '# EnvLoader Combined Export\n\n';
  
  for (const [project, vars] of Object.entries(envs)) {
    content += `### ${project} ###\n`;
    for (const [key, value] of Object.entries(vars)) {
      content += `${key}=${value}\n`;
    }
    content += '\n';
  }
  
  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Content-Disposition', 'attachment; filename=all_envs.env');
  res.send(content);
});

// GET /export/env/:project - Export as .env format
app.get('/export/env/:project', async (req, res) => {
  const { project } = req.params;
  const envs = await readEnvs();
  const projectEnvs = envs[project] || {};
  
  let envContent = `# Project: ${project}\n`;
  for (const [key, value] of Object.entries(projectEnvs)) {
    envContent += `${key}=${value}\n`;
  }
  
  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Content-Disposition', `attachment; filename=${project}.env`);
  res.send(envContent);
});

app.listen(PORT, () => {
  console.log(`EnvLoader UI Server running at http://localhost:${PORT}`);
});
