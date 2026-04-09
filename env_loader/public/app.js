const API_URL = ''; 
let currentProject = 'GLOBAL';
let activeEditKey = null;
let bulkFormat = 'json';
let allEnvs = {}; // Cache for global search
let projectSearchQuery = '';

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark'; // Default to dark
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
        document.getElementById('theme-sun').classList.remove('hidden');
        document.getElementById('theme-moon').classList.add('hidden');
    } else {
        document.documentElement.classList.remove('dark');
        document.getElementById('theme-sun').classList.add('hidden');
        document.getElementById('theme-moon').classList.remove('hidden');
    }
}

function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    
    document.getElementById('theme-sun').classList.toggle('hidden');
    document.getElementById('theme-moon').classList.toggle('hidden');
}

// Modal Management
function openModal(modalId) {
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById(modalId);
    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');
    setTimeout(() => {
        overlay.style.opacity = '1';
        modal.classList.add('scale-100');
    }, 10);
}

function closeActiveModal() {
    const overlay = document.getElementById('modalOverlay');
    const modals = overlay.querySelectorAll('.modal-content');
    overlay.style.opacity = '0';
    modals.forEach(m => m.classList.remove('scale-100'));
    setTimeout(() => {
        overlay.classList.add('hidden');
        modals.forEach(m => m.classList.add('hidden'));
    }, 300);
}

// Toast
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-8');
    toast.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-8');
        toast.classList.remove('opacity-100', 'translate-y-0');
    }, 2000);
}

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard');
    } catch (err) {
        showToast('Failed to copy');
    }
}

// Search Logic
function handleGlobalSearch(query) {
    const resultsContainer = document.getElementById('globalSearchResults');
    if (!query.trim()) {
        resultsContainer.classList.add('hidden');
        return;
    }

    // Clear project search when global search is used
    if (projectSearchQuery) {
        projectSearchQuery = '';
        document.getElementById('projectSearchInput').value = '';
        loadProjectEnvs();
    }

    const results = [];
    Object.entries(allEnvs).forEach(([project, envs]) => {
        Object.keys(envs).forEach(key => {
            if (key.toLowerCase().includes(query.toLowerCase())) {
                results.push({ project, key });
            }
        });
    });

    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="p-4 text-center text-gray-500 text-sm">No results found</div>';
    } else {
        resultsContainer.innerHTML = results.map(res => `
            <div onclick="navigateToVariable('${res.project}', '${res.key}')" class="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-apple-darkBorder last:border-0 flex justify-between items-center group">
                <div class="flex flex-col">
                    <span class="text-sm font-bold text-gray-800 dark:text-gray-100 font-mono">${res.key}</span>
                    <span class="text-[10px] text-gray-400 font-bold uppercase tracking-wider">${res.project}</span>
                </div>
                <i data-lucide="arrow-right" class="w-4 h-4 text-apple-blue opacity-0 group-hover:opacity-100 transition-opacity"></i>
            </div>
        `).join('');
        lucide.createIcons();
    }
    resultsContainer.classList.remove('hidden');
}

function handleProjectSearch(query) {
    projectSearchQuery = query;
    
    // Clear global search when project search is used
    const globalInput = document.getElementById('globalSearchInput');
    if (globalInput.value) {
        globalInput.value = '';
        document.getElementById('globalSearchResults').classList.add('hidden');
    }

    loadProjectEnvs();
}

async function navigateToVariable(project, key) {
    document.getElementById('globalSearchResults').classList.add('hidden');
    document.getElementById('globalSearchInput').value = '';
    
    currentProject = project;
    document.getElementById('currentProjectTitle').textContent = project;
    
    await loadProjects(); // This calls loadProjectEnvs
    
    // Wait for DOM to update
    setTimeout(() => {
        const rows = document.querySelectorAll('#envTableBody tr');
        for (let row of rows) {
            const keySpan = row.querySelector('span.font-mono');
            if (keySpan && keySpan.textContent === key) {
                row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                row.classList.add('highlight-var');
                setTimeout(() => row.classList.remove('highlight-var'), 1000);
                break;
            }
        }
    }, 100);
}

// Close global search results when clicking outside
document.addEventListener('click', (e) => {
    const results = document.getElementById('globalSearchResults');
    const input = document.getElementById('globalSearchInput');
    if (!results.contains(e.target) && e.target !== input) {
        results.classList.add('hidden');
    }
});

// Projects
async function loadProjects() {
    const res = await fetch(`${API_URL}/envs`);
    allEnvs = await res.json();
    const list = document.getElementById('projectList');
    list.innerHTML = '';
    
    Object.keys(allEnvs).forEach(project => {
        const btn = document.createElement('button');
        btn.className = `w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-all flex items-center justify-between group ${
            project === currentProject 
            ? 'bg-[#0071E3] text-white shadow-lg shadow-blue-100 dark:shadow-none' 
            : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`;
        btn.innerHTML = `<span>${project}</span><i data-lucide="chevron-right" class="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"></i>`;
        btn.onclick = () => selectProject(project);
        list.appendChild(btn);
    });
    
    // Show/hide delete/rename project buttons
    const deleteBtn = document.getElementById('deleteProjectBtn');
    const renameBtn = document.getElementById('renameProjectBtn');
    if (currentProject !== 'GLOBAL') {
        deleteBtn.classList.remove('hidden');
        renameBtn.classList.remove('hidden');
    } else {
        deleteBtn.classList.add('hidden');
        renameBtn.classList.add('hidden');
    }

    lucide.createIcons();
    loadProjectEnvs();
}

function selectProject(project) {
    currentProject = project;
    document.getElementById('currentProjectTitle').textContent = project;
    loadProjects();
}

function showNewProjectModal() {
    document.getElementById('newProjectName').value = '';
    openModal('newProjectModal');
}

async function createNewProject() {
    const name = document.getElementById('newProjectName').value.trim();
    if (!name) return;
    await fetch(`${API_URL}/projects/${encodeURIComponent(name)}`, { method: 'POST' });
    currentProject = name;
    document.getElementById('currentProjectTitle').textContent = name;
    closeActiveModal();
    loadProjects();
    showToast(`Project created`);
}

function showRenameProjectModal() {
    if (currentProject === 'GLOBAL') return;
    document.getElementById('renameProjectNewName').value = currentProject;
    openModal('renameProjectModal');
}

async function renameProject() {
    const newName = document.getElementById('renameProjectNewName').value.trim();
    if (!newName || newName === currentProject) return closeActiveModal();
    
    const res = await fetch(`${API_URL}/projects/${encodeURIComponent(currentProject)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newName })
    });
    
    if (res.ok) {
        currentProject = newName;
        document.getElementById('currentProjectTitle').textContent = newName;
        closeActiveModal();
        loadProjects();
        showToast('Project renamed');
    } else {
        const err = await res.json();
        showToast(err.message || 'Rename failed');
    }
}

function showDeleteProjectModal() {
    if (currentProject === 'GLOBAL') return;
    document.getElementById('deleteConfirmText').innerHTML = `Delete project <span class="font-mono font-bold text-gray-800 dark:text-gray-100">${currentProject}</span> and all its variables?`;
    document.getElementById('confirmDeleteBtn').onclick = async () => {
        await fetch(`${API_URL}/projects/${encodeURIComponent(currentProject)}`, { method: 'DELETE' });
        currentProject = 'GLOBAL';
        document.getElementById('currentProjectTitle').textContent = 'GLOBAL';
        closeActiveModal();
        loadProjects();
        showToast('Project deleted');
    };
    openModal('confirmDeleteModal');
}

// Variables
async function loadProjectEnvs() {
    const data = allEnvs[currentProject] || {};
    const tbody = document.getElementById('envTableBody');
    tbody.innerHTML = '';

    let entries = Object.entries(data);
    
    // Sorting
    entries.sort((a, b) => a[0].localeCompare(b[0]));

    // Filtering
    if (projectSearchQuery) {
        entries = entries.filter(([key]) => key.toLowerCase().includes(projectSearchQuery.toLowerCase()));
    }

    if (entries.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" class="px-8 py-20 text-center opacity-20"><i data-lucide="database" class="mx-auto w-12 h-12 mb-4"></i><p class="text-lg font-medium">No variables found</p></td></tr>`;
        lucide.createIcons();
        return;
    }

    entries.forEach(([key, value]) => {
        const tr = document.createElement('tr');
        tr.className = "hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group secret-row border-b border-gray-50 dark:border-apple-darkBorder last:border-0";
        const maskedValue = '••••••••••';
        const escapedValue = value.replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        tr.innerHTML = `
            <td class="px-8 py-5 text-left w-1/4">
                <div class="flex items-center gap-3">
                    <span class="text-sm font-bold text-gray-800 dark:text-gray-100 font-mono break-all">${key}</span>
                    <button onclick="copyToClipboard('${key}')" class="p-1.5 text-gray-300 hover:text-gray-600 dark:hover:text-gray-400 rounded-lg opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"><i data-lucide="copy" class="w-3.5 h-3.5"></i></button>
                </div>
            </td>
            <td class="px-8 py-5 text-left w-1/2">
                <div class="flex items-center gap-3">
                    <span class="text-sm font-mono bg-gray-100 dark:bg-apple-darkBg px-2 py-2 rounded-md transition-all secret-container">
                        <span class="secret-masked">
                            <span class="secret-value-hidden">${maskedValue}</span>
                            <span class="secret-value-reveal">${escapedValue}</span>
                        </span>
                    </span>
                    <button onclick="copyToClipboard('${escapedValue}')" class="p-1.5 text-gray-300 hover:text-gray-600 dark:hover:text-gray-400 rounded-lg opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"><i data-lucide="copy" class="w-3.5 h-3.5"></i></button>
                </div>
            </td>
            <td class="px-8 py-5 text-right w-1/4">
                <div class="flex justify-end gap-1">
                    <button onclick="showEditVarModal('${key.replace(/"/g, '&quot;').replace(/'/g, '&#39;')}', '${value.replace(/"/g, '&quot;').replace(/'/g, '&#39;')}')" class="p-2 text-gray-400 hover:text-[#0071E3] hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-xl transition-all"><i data-lucide="edit-3" class="w-4 h-4"></i></button>
                    <button onclick="showDeleteConfirmModal('${key.replace(/"/g, '&quot;').replace(/'/g, '&#39;')}')" class="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function addEnv() {
    const k = document.getElementById('newKey');
    const v = document.getElementById('newValue');
    if (!k.value.trim()) return;
    await fetch(`${API_URL}/envs/${encodeURIComponent(currentProject)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: k.value.trim(), value: v.value.trim() })
    });
    k.value = ''; v.value = '';
    await loadProjects();
    showToast('Variable added');
}

function showEditVarModal(key, value) {
    activeEditKey = key;
    document.getElementById('editVarKey').value = key;
    document.getElementById('editVarValue').value = value;
    openModal('editVarModal');
}

async function saveEditVar() {
    const newKey = document.getElementById('editVarKey').value.trim();
    const newValue = document.getElementById('editVarValue').value;
    if (!newKey) return;
    await fetch(`${API_URL}/envs/${encodeURIComponent(currentProject)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: newKey, value: newValue, oldKey: activeEditKey })
    });
    closeActiveModal();
    await loadProjects();
    showToast('Updated successfully');
}

function showDeleteConfirmModal(key) {
    document.getElementById('deleteConfirmText').innerHTML = `Delete <span class="font-mono font-bold text-gray-800 dark:text-gray-100">${key}</span>?`;
    document.getElementById('confirmDeleteBtn').onclick = async () => {
        await fetch(`${API_URL}/envs/${encodeURIComponent(currentProject)}/${encodeURIComponent(key)}`, { method: 'DELETE' });
        closeActiveModal();
        await loadProjects();
        showToast('Deleted');
    };
    openModal('confirmDeleteModal');
}

// Bulk Upload Logic
async function bulkUploadPrompt() {
    document.getElementById('bulkJson').value = '';
    const select = document.getElementById('bulkProjectSelect');

    // Fetch latest projects to populate the dropdown
    const res = await fetch(`${API_URL}/envs`);
    const data = await res.json();

    select.innerHTML = '<option value="_auto">--- Auto-detect (JSON only) ---</option>';
    select.innerHTML += '<option value="_new">+ Create New Project</option>';

    Object.keys(data).forEach(project => {
        const opt = document.createElement('option');
        opt.value = project;
        opt.textContent = project;
        if (project === currentProject) opt.selected = true;
        select.appendChild(opt);
    });

    toggleBulkNewProjectInput();
    setBulkFormat('json');
    openModal('bulkModal');
}

function toggleBulkNewProjectInput() {
    const select = document.getElementById('bulkProjectSelect');
    const input = document.getElementById('bulkNewProjectName');
    if (select.value === '_new') {
        input.classList.remove('hidden');
    } else {
        input.classList.add('hidden');
    }
}

function setBulkFormat(format) {
    bulkFormat = format;
    const jsonBtn = document.getElementById('bulkFormatJson');
    const envBtn = document.getElementById('bulkFormatEnv');
    const area = document.getElementById('bulkJson');
    const select = document.getElementById('bulkProjectSelect');
    
    if (format === 'json') {
        jsonBtn.classList.add('bg-white', 'dark:bg-apple-darkSurface', 'shadow-sm'); jsonBtn.classList.remove('text-gray-500');
        envBtn.classList.remove('bg-white', 'dark:bg-apple-darkSurface', 'shadow-sm'); envBtn.classList.add('text-gray-500');
        area.placeholder = '{ "GLOBAL": { "KEY": "VAL" } }';
    } else {
        envBtn.classList.add('bg-white', 'dark:bg-apple-darkSurface', 'shadow-sm'); envBtn.classList.remove('text-gray-500');
        jsonBtn.classList.remove('bg-white', 'dark:bg-apple-darkSurface', 'shadow-sm'); jsonBtn.classList.add('text-gray-500');
        area.placeholder = 'KEY1=VALUE1\nKEY2=VALUE2';
        // For .env, auto-detect isn't valid, default to current project if it was on auto
        if (select.value === '_auto') {
            select.value = currentProject;
            toggleBulkNewProjectInput();
        }
    }
}

function parseEnvString(str) {
    const lines = str.split(/\r?\n/);
    const result = {};
    let currentKey = null;
    let currentValue = '';
    let inMultiline = false;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];

        // Handle multiline values (continued from previous line)
        if (inMultiline) {
            if (line.trimEnd().endsWith('\\')) {
                currentValue += '\n' + line.trimEnd().slice(0, -1);
            } else {
                currentValue += '\n' + line.trimEnd();
                result[currentKey] = currentValue;
                inMultiline = false;
                currentKey = null;
                currentValue = '';
            }
            continue;
        }

        let trimmed = line.trim();

        // Skip empty lines and full-line comments
        if (!trimmed || trimmed.startsWith('#')) continue;

        // Handle export prefix
        if (trimmed.startsWith('export ')) {
            trimmed = trimmed.substring(7).trim();
        }

        // Remove inline comments (but not # inside quotes)
        const commentMatch = trimmed.match(/^([^"']*?)\s*#[^"']*$/);
        if (commentMatch && !trimmed.includes('="') && !trimmed.includes("='")) {
            trimmed = commentMatch[1].trim();
        }

        if (!trimmed) continue;

        const eqIndex = trimmed.indexOf('=');
        if (eqIndex === -1) continue;

        currentKey = trimmed.substring(0, eqIndex).trim();
        let value = trimmed.substring(eqIndex + 1).trim();

        if (!currentKey) continue;

        // Handle quoted values
        if ((value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
            (value.startsWith("'") && value.endsWith("'") && value.length >= 2)) {
            value = value.substring(1, value.length - 1);
        }

        // Handle multiline values with backslash continuation
        if (value.endsWith('\\')) {
            currentValue = value.slice(0, -1);
            inMultiline = true;
            continue;
        }

        result[currentKey] = value;
    }

    // Handle case where file ends while still in multiline
    if (inMultiline && currentKey) {
        result[currentKey] = currentValue;
    }

    return result;
}

async function saveBulk() {
    try {
        const val = document.getElementById('bulkJson').value;
        if (!val.trim()) return showToast('Please enter data to upload');

        const select = document.getElementById('bulkProjectSelect');
        let targetProject = select.value;

        if (targetProject === '_new') {
            targetProject = document.getElementById('bulkNewProjectName').value.trim();
            if (!targetProject) return showToast('Please enter new project name');
        }

        let dataToUpload = {};
        
        if (bulkFormat === 'json') {
            const parsed = JSON.parse(val);
            
            if (targetProject === '_auto') {
                const hasProjectStructure = Object.values(parsed).some(v => typeof v === 'object' && v !== null);
                
                if (hasProjectStructure) {
                    dataToUpload = parsed;
                } else {
                    dataToUpload = { GLOBAL: parsed };
                }
            } else {
                dataToUpload[targetProject] = {};
                
                const hasNestedStructure = Object.values(parsed).some(v => typeof v === 'object' && v !== null);
                
                if (hasNestedStructure) {
                    for (const [key, val] of Object.entries(parsed)) {
                        if (typeof val === 'object' && val !== null) {
                            Object.assign(dataToUpload[targetProject], val);
                        } else {
                            dataToUpload[targetProject][key] = val;
                        }
                    }
                } else {
                    Object.assign(dataToUpload[targetProject], parsed);
                }
            }
        } else {
            const parsedEnv = parseEnvString(val);
            
            if (Object.keys(parsedEnv).length === 0) {
                return showToast('No valid env variables found. Check your .env format.');
            }
            
            if (targetProject === '_auto') {
                targetProject = 'GLOBAL';
            }
            
            dataToUpload[targetProject] = parsedEnv;
        }

        const res = await fetch(`${API_URL}/envs/bulk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataToUpload)
        });

        if (res.ok) {
            closeActiveModal();
            currentProject = targetProject;
            document.getElementById('currentProjectTitle').textContent = targetProject;
            await loadProjects();
            showToast('Bulk import successful');
        } else {
            showToast('Server error during upload');
        }
    } catch (e) {
        showToast('Parse error: ' + e.message);
    }
}

// Exports
function exportAll() { window.location.href = `${API_URL}/export/all`; }
function exportEnv() { window.location.href = `${API_URL}/export/env/${encodeURIComponent(currentProject)}`; }

initTheme();
loadProjects();
