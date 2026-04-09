const fs = require('fs-extra');
const path = require('path');
const { spawn } = require('child_process');

// Central storage location relative to this script
const ENVS_FILE = path.join(__dirname, 'data', 'envs.json');

async function getEnvs(projectName) {
    if (!fs.existsSync(ENVS_FILE)) return { GLOBAL: {} };
    const allEnvs = await fs.readJson(ENVS_FILE);
    
    const globalEnvs = allEnvs.GLOBAL || {};
    const projectEnvs = projectName ? (allEnvs[projectName] || {}) : {};
    
    // Project envs override GLOBAL
    return { ...globalEnvs, ...projectEnvs };
}

function detectProject() {
    // Check for PROJECT.txt in the current working directory
    const projectFile = path.join(process.cwd(), 'PROJECT.txt');
    if (fs.existsSync(projectFile)) {
        try {
            // Read with UTF-8 and trim whitespace/BOM
            return fs.readFileSync(projectFile, 'utf8').replace(/^\uFEFF/, '').trim();
        } catch (e) {
            return null;
        }
    }
    return null;
}

async function runEnv() {
    const args = process.argv.slice(3); // Skip node, cli.js, and 'exec'
    let projectName = detectProject();
    let commandIndex = 0;

    if (args[0] === '-p' || args[0] === '--project') {
        projectName = args[1];
        commandIndex = 2;
    } else if (args[0] && args[0].startsWith('-p=')) {
        projectName = args[0].split('=')[1];
        commandIndex = 1;
    } else if (args[0] && args[0].startsWith('--project=')) {
        projectName = args[0].split('=')[1];
        commandIndex = 1;
    }

    const envsToInject = await getEnvs(projectName);
    const commandArgs = args.slice(commandIndex);

    if (commandArgs.length === 0) {
        console.error('Usage: env [-p project_name] <command> [args...]');
        process.exit(1);
    }

    const command = commandArgs[0];
    const restArgs = commandArgs.slice(1);

    // Merge injected envs with current process env
    const finalEnv = { ...process.env, ...envsToInject };

    const child = spawn(command, restArgs, {
        stdio: 'inherit',
        env: finalEnv,
        shell: true // Important for Windows to find executables like 'python', 'node', etc.
    });

    child.on('error', (err) => {
        console.error(`Failed to start command: ${err.message}`);
        process.exit(1);
    });

    child.on('exit', (code) => {
        process.exit(code || 0);
    });
}

async function runLoadEnv() {
    const args = process.argv.slice(3); // Skip node, cli.js, and 'load'
    let shell = 'cmd';
    let projectName = null;

    // First arg might be shell type (cmd or ps1)
    if (args[0] === 'ps1' || args[0] === 'cmd') {
        shell = args[0];
        projectName = args[1] || detectProject();
    } else {
        projectName = args[0] || detectProject();
    }

    const envsToInject = await getEnvs(projectName || 'GLOBAL');
    
    for (const [key, value] of Object.entries(envsToInject)) {
        if (shell === 'ps1') {
            // PowerShell syntax
            console.log(`$env:${key}="${value}"`);
        } else {
            // Windows CMD syntax
            console.log(`SET ${key}=${value}`);
        }
    }
}

const mode = process.argv[2];
if (mode === 'exec') {
    runEnv();
} else if (mode === 'load') {
    runLoadEnv();
}
