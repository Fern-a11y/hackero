
"use strict";

/* =========================================
   HELPERS
========================================= */

const $ = id => document.getElementById(id);

const $$ = selector =>
    Array.from(document.querySelectorAll(selector));

const APP = {
    startTime: Date.now(),
    activeTab: null,
    tabs: [],
    nextTabId: 1,
    username: "ADMIN",
    theme: "green",
    animations: true,
    sound: false
};

const TAB_NAMES = {
    dashboard: "Dashboard",
    terminal: "Terminal",
    browser: "Browser",
    files: "Files",
    system: "System",
    settings: "Settings"
};

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* =========================================
   TAB SYSTEM
========================================= */

function saveTabs() {
    localStorage.setItem("hacker_os_tabs", JSON.stringify({
        tabs: APP.tabs,
        activeTab: APP.activeTab,
        nextTabId: APP.nextTabId
    }));
}

function createTab(type, activate = true) {
    if (!TAB_NAMES[type]) return;

    const tab = {
        id: APP.nextTabId++,
        type
    };

    APP.tabs.push(tab);

    if (activate) {
        APP.activeTab = tab.id;
    }

    saveTabs();
    renderTabs();
}

function renderTabs() {
    const list = $("tab-list");
    if (!list) return;

    list.innerHTML = "";

    APP.tabs.forEach(tab => {
        const element = document.createElement("div");
        element.className = "tab" +
            (tab.id === APP.activeTab ? " active" : "");

        const name = document.createElement("button");
        name.className = "tab-name";
        name.textContent = TAB_NAMES[tab.type];
        name.style.color = "inherit";
        name.style.background = "transparent";
        name.style.border = "none";

        name.addEventListener("click", () => {
            activateTab(tab.id);
        });

        const close = document.createElement("button");
        close.className = "tab-close";
        close.textContent = "×";
        close.title = "Close tab";

        close.addEventListener("click", event => {
            event.stopPropagation();
            closeTab(tab.id);
        });

        element.append(name, close);
        list.appendChild(element);
    });

    $("tab-count").textContent =
        APP.tabs.length + " TABS";

    $("dashboard-tabs").textContent =
        APP.tabs.length;
}

function activateTab(id) {
    const tab = APP.tabs.find(item => item.id === id);
    if (!tab) return;

    APP.activeTab = id;

    $$(".page").forEach(page => {
        page.classList.toggle(
            "active",
            page.id === "page-" + tab.type
        );
    });

    $$(".sidebar-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.openTab === tab.type
        );
    });

    saveTabs();
    renderTabs();
}

function closeTab(id) {
    APP.tabs = APP.tabs.filter(tab => tab.id !== id);

    if (APP.activeTab === id) {
        if (APP.tabs.length) {
            APP.activeTab = APP.tabs[APP.tabs.length - 1].id;
        } else {
            createTab("dashboard");
            return;
        }
    }

    saveTabs();
    renderTabs();
    activateTab(APP.activeTab);
}

function setupTabs() {
    let saved;

    try {
        saved = JSON.parse(localStorage.getItem("hacker_os_tabs"));
    } catch {
        saved = null;
    }

    if (saved && Array.isArray(saved.tabs)) {
        APP.tabs = saved.tabs.filter(
            tab => TAB_NAMES[tab.type]
        );

        APP.nextTabId = Number(saved.nextTabId) || 1;

        if (APP.tabs.length) {
            APP.activeTab = APP.tabs.some(
                tab => tab.id === saved.activeTab
            ) ? saved.activeTab : APP.tabs[0].id;
        }
    }

    if (!APP.tabs.length) {
        createTab("dashboard", true);
    } else {
        renderTabs();
        activateTab(APP.activeTab);
    }

    $("new-tab-button").addEventListener("click", () => {
        createTab("dashboard");
    });

    $$(".sidebar-button").forEach(button => {
        button.addEventListener("click", () => {
            const type = button.dataset.openTab;

            const existing = APP.tabs.find(
                tab => tab.type === type
            );

            if (existing) {
                activateTab(existing.id);
            } else {
                createTab(type);
            }
        });
    });

    $$("[data-open-tab]").forEach(button => {
        if (button.classList.contains("sidebar-button")) return;

        button.addEventListener("click", () => {
            const type = button.dataset.openTab;
            const existing = APP.tabs.find(
                tab => tab.type === type
            );

            if (existing) {
                activateTab(existing.id);
            } else {
                createTab(type);
            }
        });
    });
}

/* =========================================
   TERMINAL
========================================= */

function terminalPrint(message, className = "") {
    const output = $("terminal-output");
    const line = document.createElement("p");

    line.className = className;
    line.textContent = message;

    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
}

function setupTerminal() {
    const input = $("terminal-input");

    input.addEventListener("keydown", event => {
        if (event.key !== "Enter") return;

        const command = input.value.trim();
        input.value = "";

        if (!command) return;

        terminalPrint("admin@hacker:~$ " + command);

        const parts = command.split(" ");
        const action = parts[0].toLowerCase();
        const argument = parts.slice(1).join(" ");

        switch (action) {
            case "help":
                terminalPrint("AVAILABLE COMMANDS:", "terminal-green");
                terminalPrint("help       - Show commands");
                terminalPrint("clear      - Clear terminal");
                terminalPrint("date       - Show current date");
                terminalPrint("time       - Show current time");
                terminalPrint("whoami     - Show username");
                terminalPrint("systeminfo - Show system information");
                terminalPrint("echo       - Print text");
                terminalPrint("open       - Open an app");
                terminalPrint("tabs       - Show open tabs");
                terminalPrint("shutdown   - Shut down Hacker OS");
                break;

            case "clear":
                $("terminal-output").innerHTML = "";
                break;

            case "date":
                terminalPrint(new Date().toLocaleDateString());
                break;

            case "time":
                terminalPrint(new Date().toLocaleTimeString());
                break;

            case "whoami":
                terminalPrint(APP.username);
                break;

            case "echo":
                terminalPrint(argument);
                break;

            case "systeminfo":
                terminalPrint("OS: Hacker OS");
                terminalPrint("Environment: Browser");
                terminalPrint("Platform: " + navigator.platform);
                terminalPrint("Language: " + navigator.language);
                break;

            case "tabs":
                APP.tabs.forEach(tab => {
                    terminalPrint(
                        tab.id + ": " + TAB_NAMES[tab.type]
                    );
                });
                break;

            case "open": {
                const type = argument.toLowerCase();
                if (TAB_NAMES[type]) {
                    const existing = APP.tabs.find(
                        tab => tab.type === type
                    );

                    if (existing) activateTab(existing.id);
                    else createTab(type);

                    terminalPrint("Opening " + type, "terminal-green");
                } else {
                    terminalPrint("Unknown app. Type help.");
                }
                break;
            }

            case "shutdown":
                shutdownSystem();
                break;

            default:
                terminalPrint("Command not found: " + action);
        }

        saveTerminalSession();
    });

    loadTerminalSession();
}

function saveTerminalSession() {
    localStorage.setItem(
        "hacker_os_terminal",
        $("terminal-output").innerHTML
    );
}

function loadTerminalSession() {
    const saved = localStorage.getItem("hacker_os_terminal");

    if (saved) {
        $("terminal-output").innerHTML = saved;
    }
}

/* =========================================
   BROWSER
========================================= */

let browserHistory = [];
let browserHistoryIndex = -1;
let currentBrowserAddress = "";

function normalizeAddress(value) {
    const input = value.trim();

    if (!input) return null;

    if (/^https?:\/\//i.test(input)) return input;

    if (input.includes(".") && !input.includes(" ")) {
        return "https://" + input;
    }

    return "https://www.google.com/search?q=" +
        encodeURIComponent(input);
}

function browserNavigate(value, addHistory = true) {
    const address = normalizeAddress(value);
    if (!address) return;

    currentBrowserAddress = address;

    $("browser-url").value = address;
    $("browser-homepage").classList.add("hidden");
    $("browser-view").classList.remove("hidden");
    $("browser-status").textContent = "LOADING";

    $("browser-frame").src = address;

    if (addHistory) {
        browserHistory = browserHistory.slice(
            0,
            browserHistoryIndex + 1
        );

        browserHistory.push(address);
        browserHistoryIndex = browserHistory.length - 1;
    }

    localStorage.setItem("hacker_os_browser_url", address);
}

function browserHome() {
    currentBrowserAddress = "";
    $("browser-homepage").classList.remove("hidden");
    $("browser-view").classList.add("hidden");
    $("browser-url").value = "";
    $("browser-status").textContent = "READY";
}

function setupBrowser() {
    $("browser-go").addEventListener("click", () => {
        browserNavigate($("browser-url").value);
    });

    $("browser-url").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            browserNavigate(event.target.value);
        }
    });

    $("browser-search-button").addEventListener("click", () => {
        browserNavigate($("browser-search-input").value);
    });

    $("browser-search-input").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            browserNavigate(event.target.value);
        }
    });

    $$("[data-browser-url]").forEach(button => {
        button.addEventListener("click", () => {
            browserNavigate(button.dataset.browserUrl);
        });
    });

    $("browser-home").addEventListener("click", browserHome);

    $("browser-back").addEventListener("click", () => {
        if (browserHistoryIndex > 0) {
            browserHistoryIndex--;
            browserNavigate(
                browserHistory[browserHistoryIndex],
                false
            );
        }
    });

    $("browser-forward").addEventListener("click", () => {
        if (browserHistoryIndex < browserHistory.length - 1) {
            browserHistoryIndex++;
            browserNavigate(
                browserHistory[browserHistoryIndex],
                false
            );
        }
    });

    $("browser-refresh").addEventListener("click", () => {
        if (currentBrowserAddress) {
            browserNavigate(currentBrowserAddress, false);
        }
    });

    $("browser-frame").addEventListener("load", () => {
        $("browser-status").textContent = "LOAD EVENT RECEIVED";
    });

    browserHome();
}

/* =========================================
   VIRTUAL FILE EXPLORER
========================================= */

const DEFAULT_FILES = {
    "welcome.txt": {
        type: "file",
        content: "Welcome to Hacker OS!\nThis is your virtual file system."
    },
    "notes.txt": {
        type: "file",
        content: "Your notes go here."
    },
    "projects": {
        type: "folder",
        content: ""
    }
};

let fileSystem = {};
let selectedFile = null;

function loadFileSystem() {
    try {
        fileSystem = JSON.parse(
            localStorage.getItem("hacker_os_files_v3")
        ) || structuredClone(DEFAULT_FILES);
    } catch {
        fileSystem = structuredClone(DEFAULT_FILES);
    }

    renderFiles();
}

function saveFileSystem() {
    localStorage.setItem(
        "hacker_os_files_v3",
        JSON.stringify(fileSystem)
    );
}

function renderFiles() {
    const list = $("file-list");
    list.innerHTML = "";

    const names = Object.keys(fileSystem);

    names.forEach(name => {
        const file = fileSystem[name];

        const item = document.createElement("div");
        item.className = "file-item" +
            (selectedFile === name ? " selected" : "");

        const icon = document.createElement("span");
        icon.textContent = file.type === "folder" ? "▰" : "▤";

        const label = document.createElement("div");
        label.textContent = name;

        item.append(icon, label);

        item.addEventListener("click", () => {
            if (file.type === "folder") {
                $("current-folder-name").textContent = name;
                selectedFile = null;
                $("file-editor").value = "";
                $("editor-filename").textContent = "Folder: " + name;
                renderFiles();
                return;
            }

            selectedFile = name;
            $("file-editor").value = file.content;
            $("editor-filename").textContent = name;
            $("editor-status").textContent = "EDITING";
            renderFiles();
        });

        list.appendChild(item);
    });

    $("file-count").textContent = names.length + " ITEMS";
}

function setupFiles() {
    loadFileSystem();

    $("file-new").addEventListener("click", () => {
        const name = prompt("Enter file name:", "new-file.txt");
        if (!name) return;

        if (fileSystem[name]) {
            alert("A file with that name already exists.");
            return;
        }

        fileSystem[name] = {
            type: "file",
            content: ""
        };

        selectedFile = name;
        saveFileSystem();
        renderFiles();

        $("file-editor").value = "";
        $("editor-filename").textContent = name;
        $("editor-status").textContent = "NEW FILE";
    });

    $("folder-new").addEventListener("click", () => {
        const name = prompt("Enter folder name:", "New Folder");
        if (!name) return;

        if (fileSystem[name]) {
            alert("That name already exists.");
            return;
        }

        fileSystem[name] = {
            type: "folder",
            content: ""
        };

        saveFileSystem();
        renderFiles();
    });

    $("file-save").addEventListener("click", () => {
        if (!selectedFile) {
            alert("Select a file first.");
            return;
        }

        fileSystem[selectedFile].content = $("file-editor").value;
        saveFileSystem();

        $("editor-status").textContent = "SAVED";
    });

    $("file-delete").addEventListener("click", () => {
        if (!selectedFile) {
            alert("Select a file first.");
            return;
        }

        if (!confirm("Delete " + selectedFile + "?")) return;

        delete fileSystem[selectedFile];
        selectedFile = null;

        $("file-editor").value = "";
        $("editor-filename").textContent = "No file selected";

        saveFileSystem();
        renderFiles();
    });

    $("file-rename").addEventListener("click", () => {
        if (!selectedFile) {
            alert("Select a file first.");
            return;
        }

        const name = prompt("New file name:", selectedFile);
        if (!name || name === selectedFile) return;

        if (fileSystem[name]) {
            alert("That name already exists.");
            return;
        }

        fileSystem[name] = fileSystem[selectedFile];
        delete fileSystem[selectedFile];

        selectedFile = name;
        $("editor-filename").textContent = name;

        saveFileSystem();
        renderFiles();
    });

    $("folder-home").addEventListener("click", () => {
        $("current-folder-name").textContent = "Home";
        renderFiles();
    });

    $("file-home-shortcut").addEventListener("click", () => {
        $("current-folder-name").textContent = "My files";
        renderFiles();
    });
}

/* =========================================
   SYSTEM MONITOR
========================================= */

function updateSystemInfo() {
    const screen = window.screen.width + " × " +
        window.screen.height;

    $("dashboard-platform").textContent = "WEB";
    $("dashboard-screen").textContent = screen;
    $("system-screen").textContent = screen;
    $("system-language").textContent = navigator.language;
    $("cpu-stat").textContent =
        navigator.hardwareConcurrency || "N/A";

    $("system-connection").textContent =
        navigator.onLine ? "ONLINE" : "OFFLINE";

    $("dashboard-network").textContent =
        navigator.onLine ? "ONLINE" : "OFFLINE";

    if (performance.memory) {
        const used = performance.memory.usedJSHeapSize;
        $("memory-stat").textContent =
            (used / 1048576).toFixed(1) + " MB";
    } else {
        $("memory-stat").textContent = "N/A";
    }
}

function updateUptime() {
    const seconds = Math.floor(
        (Date.now() - APP.startTime) / 1000
    );

    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    $("uptime-stat").textContent =
        String(hours).padStart(2, "0") + ":" +
        String(minutes % 60).padStart(2, "0") + ":" +
        String(seconds % 60).padStart(2, "0");
}

/* =========================================
   WINDOWS TASKBAR
========================================= */

function updateWindowsTray() {
    const now = new Date();

    $("tray-time").textContent =
        now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    $("tray-date").textContent =
        now.toLocaleDateString([], {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

    $("tray-network").textContent =
        navigator.onLine ? "● ONLINE" : "● OFFLINE";
}

async function setupBattery() {
    const display = $("tray-battery");

    if (!navigator.getBattery) {
        display.textContent = "BATTERY N/A";
        return;
    }

    try {
        const battery = await navigator.getBattery();

        function refresh() {
            display.textContent =
                "BATTERY " +
                Math.round(battery.level * 100) +
                "%" +
                (battery.charging ? " ⚡" : "");
        }

        refresh();

        battery.addEventListener("levelchange", refresh);
        battery.addEventListener("chargingchange", refresh);
    } catch {
        display.textContent = "BATTERY N/A";
    }
}

function setupWindowsTray() {
    updateWindowsTray();
    setupBattery();

    setInterval(updateWindowsTray, 1000);

    window.addEventListener("online", updateWindowsTray);
    window.addEventListener("offline", updateWindowsTray);
}

/* =========================================
   SETTINGS
========================================= */

function saveSettings() {
    localStorage.setItem("hacker_os_settings", JSON.stringify({
        username: APP.username,
        theme: APP.theme,
        animations: APP.animations,
        sound: APP.sound
    }));
}

function loadSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("hacker_os_settings")
        );

        if (saved) Object.assign(APP, saved);
    } catch {
        // Use default settings.
    }

    $("username-display").textContent = APP.username;
    $("setting-username").value = APP.username;
    $("setting-animations").checked = APP.animations;
    $("setting-sound").checked = APP.sound;

    applyTheme(APP.theme);

    document.body.classList.toggle(
        "no-animations",
        !APP.animations
    );
}

function applyTheme(theme) {
    const themes = {
        green: {
            accent: "#00f5a0",
            soft: "rgba(0,245,160,.10)",
            border: "rgba(0,245,160,.15)",
            strong: "rgba(0,245,160,.35)"
        },
        blue: {
            accent: "#45b7ff",
            soft: "rgba(69,183,255,.10)",
            border: "rgba(69,183,255,.15)",
            strong: "rgba(69,183,255,.35)"
        },
        purple: {
            accent: "#c084fc",
            soft: "rgba(192,132,252,.10)",
            border: "rgba(192,132,252,.15)",
            strong: "rgba(192,132,252,.35)"
        }
    };

    const selected = themes[theme] || themes.green;

    document.documentElement.style.setProperty(
        "--accent", selected.accent
    );

    document.documentElement.style.setProperty(
        "--accent-soft", selected.soft
    );

    document.documentElement.style.setProperty(
        "--border", selected.border
    );

    document.documentElement.style.setProperty(
        "--border-strong", selected.strong
    );

    APP.theme = theme;

    $$(".theme-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.theme === theme
        );
    });

    saveSettings();
}

function setupSettings() {
    $("setting-username").addEventListener("change", event => {
        APP.username = event.target.value.trim() || "ADMIN";
        $("username-display").textContent = APP.username;
        saveSettings();
    });

    $("setting-animations").addEventListener("change", event => {
        APP.animations = event.target.checked;

        document.body.classList.toggle(
            "no-animations",
            !APP.animations
        );

        saveSettings();
    });

    $("setting-sound").addEventListener("change", event => {
        APP.sound = event.target.checked;
        saveSettings();
    });

    $$("[data-theme]").forEach(button => {
        button.addEventListener("click", () => {
            applyTheme(button.dataset.theme);
        });
    });
}

/* =========================================
   SHUTDOWN
========================================= */

function shutdownSystem() {
    if (!confirm("Are you sure you want to shut down Hacker OS?")) {
        return;
    }

    saveTabs();
    saveSettings();
    saveFileSystem();
    saveTerminalSession();

    const screen = document.createElement("div");
    screen.id = "shutdown-screen";

    screen.innerHTML = `
        <div class="shutdown-content">
            <div class="shutdown-logo">H_</div>
            <h1>SYSTEM <span>OFFLINE</span></h1>
            <p>HACKER OS HAS BEEN SHUT DOWN.</p>
            <button id="restart-system-button">
                RESTART SYSTEM →
            </button>
        </div>
    `;

    document.body.appendChild(screen);

    $("restart-system-button").addEventListener("click", () => {
        location.reload();
    });
}

function setupShutdown() {
    $("shutdown-button").addEventListener(
        "click",
        shutdownSystem
    );
}

/* =========================================
   INITIALIZATION
========================================= */

function initializeHackerOS() {
    loadSettings();

    setupTabs();
    setupTerminal();
    setupBrowser();
    setupFiles();
    setupSettings();

    setupWindowsTray();
    setupShutdown();

    updateSystemInfo();
    updateUptime();

    setInterval(updateSystemInfo, 5000);
    setInterval(updateUptime, 1000);

    console.log("Hacker OS initialized.");
}

document.addEventListener(
    "DOMContentLoaded",
    initializeHackerOS
);
