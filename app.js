/**
 * CodeReviewAI Frontend Logic
 * Handles API interactions, UI state, and history management.
 */

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// State
const state = {
    history: JSON.parse(localStorage.getItem('codeReviewHistory')) || [],
    currentCode: '',
    language: 'python',
    isAnalyzing: false
};

// DOM Elements
const elements = {
    codeInput: document.getElementById('codeInput'),
    languageSelect: document.getElementById('languageSelect'),
    reviewBtn: document.getElementById('reviewBtn'),
    rewriteBtn: document.getElementById('rewriteBtn'),
    newReviewBtn: document.getElementById('newReviewBtn'),
    toggleSidebar: document.getElementById('toggleSidebar'),
    sidebar: document.getElementById('sidebar'),
    historyList: document.getElementById('historyList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    statusIndicator: document.getElementById('statusIndicator'),
    
    // Panels
    emptyState: document.getElementById('emptyState'),
    loadingState: document.getElementById('loadingState'),
    contentState: document.getElementById('contentState'),
    loadingText: document.getElementById('loadingText'),
    
    // Content Views
    reviewView: document.getElementById('reviewView'),
    rewriteView: document.getElementById('rewriteView'),
    rawView: document.getElementById('rawView'),
    
    // Detail Elements
    reviewSummary: document.getElementById('reviewSummary'),
    issuesList: document.getElementById('issuesList'),
    issueCountBadge: document.getElementById('issueCountBadge'),
    rewrittenCodeDisplay: document.getElementById('rewrittenCodeDisplay'),
    copyCodeBtn: document.getElementById('copyCodeBtn'),
    rawOutput: document.getElementById('rawOutput'),
    
    // Tabs
    tabs: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content')
};

// Init
function init() {
    setupEventListeners();
    renderHistory();
    checkHealth();
    
    // Restore last used language
    const lastLang = localStorage.getItem('lastLanguage');
    if (lastLang) elements.languageSelect.value = lastLang;
}

// Event Listeners
function setupEventListeners() {
    elements.reviewBtn.addEventListener('click', () => handleAction('review'));
    elements.rewriteBtn.addEventListener('click', () => handleAction('rewrite'));
    elements.newReviewBtn.addEventListener('click', resetView);
    elements.clearHistoryBtn.addEventListener('click', clearHistory);
    elements.copyCodeBtn.addEventListener('click', copyRewrittenCode);
    
    elements.languageSelect.addEventListener('change', (e) => {
        state.language = e.target.value;
        localStorage.setItem('lastLanguage', state.language);
    });
    
    elements.toggleSidebar.addEventListener('click', () => {
        elements.sidebar.classList.toggle('hidden');
        elements.sidebar.classList.toggle('absolute');
        elements.sidebar.classList.toggle('z-50');
        elements.sidebar.classList.toggle('h-full');
    });
    
    // Tab Switching
    elements.tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Reset tabs
            elements.tabs.forEach(t => {
                t.classList.remove('text-blue-500', 'border-blue-500');
                t.classList.add('text-gray-400', 'border-transparent');
            });
            elements.tabContents.forEach(c => c.classList.add('hidden'));
            
            // Activate selected
            tab.classList.remove('text-gray-400', 'border-transparent');
            tab.classList.add('text-blue-500', 'border-blue-500');
            
            const targetId = tab.dataset.tab + 'View';
            document.getElementById(targetId).classList.remove('hidden');
        });
    });
}

// Actions
async function handleAction(type) {
    const code = elements.codeInput.value.trim();
    if (!code) {
        alert('Please enter some code first.');
        return;
    }
    
    state.currentCode = code;
    state.language = elements.languageSelect.value;
    
    // Get focus areas
    const focusAreas = Array.from(document.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
    
    setLoading(true, type === 'review' ? 'Analyzing code quality...' : 'Rewriting code...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/${type}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                code,
                language: state.language,
                focus_areas: focusAreas
            })
        });
        
        const data = await response.json();
        
        if (!data.success) throw new Error(data.error || 'Operation failed');
        
        // Save to history
        addToHistory({
            type,
            language: state.language,
            timestamp: new Date().toISOString(),
            summary: type === 'review' ? data.summary : 'Code Rewrite',
            data: data
        });
        
        renderResults(type, data);
        
    } catch (error) {
        console.error(error);
        alert(`Error: ${error.message}`);
        setLoading(false);
    }
}

// Rendering
function renderResults(type, data) {
    setLoading(false);
    
    // Show content area
    elements.emptyState.classList.add('hidden');
    elements.contentState.classList.remove('hidden');
    
    // Activate correct tab
    const tabName = type === 'review' ? 'review' : 'rewrite';
    elements.tabs.forEach(t => {
        if (t.dataset.tab === tabName) t.click();
    });
    
    // Populate Review Tab
    if (data.issues) {
        elements.reviewSummary.textContent = data.summary;
        elements.issueCountBadge.textContent = data.issues.length;
        renderIssues(data.issues);
    }
    
    // Populate Rewrite Tab
    if (data.rewritten_code) {
        // Simple escape for HTML
        const safeCode = data.rewritten_code
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
            
        elements.rewrittenCodeDisplay.innerHTML = safeCode;
        elements.rewrittenCodeDisplay.className = `language-${state.language}`;
        hljs.highlightElement(elements.rewrittenCodeDisplay);
    } else {
        elements.rewrittenCodeDisplay.textContent = "// No rewrite generated or available in this view.";
    }
    
    // Populate Raw Tab
    elements.rawOutput.textContent = JSON.stringify(data, null, 2);
}

function renderIssues(issues) {
    elements.issuesList.innerHTML = '';
    
    if (issues.length === 0) {
        elements.issuesList.innerHTML = `
            <div class="p-4 bg-green-900/20 border border-green-800 rounded-lg text-green-400 text-center text-sm">
                No issues found! Your code looks great.
            </div>
        `;
        return;
    }
    
    const severityColors = {
        critical: 'red',
        high: 'orange',
        medium: 'yellow',
        low: 'blue'
    };
    
    issues.forEach(issue => {
        const color = severityColors[issue.severity.toLowerCase()] || 'gray';
        const card = document.createElement('div');
        card.className = `bg-gray-800 border-l-4 border-${color}-500 rounded-r-lg p-4 shadow-sm hover:bg-gray-750 transition`;
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <span class="text-xs font-bold text-${color}-400 uppercase tracking-wide">
                    ${issue.severity} &bull; ${issue.category} &bull; Line ${issue.line || 'General'}
                </span>
            </div>
            <p class="text-gray-300 text-sm mb-2">${issue.description}</p>
            ${issue.suggestion ? `<div class="text-xs text-gray-400 bg-gray-900 p-2 rounded mt-2 border border-gray-700 font-mono">💡 ${issue.suggestion}</div>` : ''}
        `;
        elements.issuesList.appendChild(card);
    });
}

function renderHistory() {
    elements.historyList.innerHTML = '';
    
    if (state.history.length === 0) {
        elements.historyList.innerHTML = '<div class="text-center text-gray-600 text-sm mt-10 italic">No recent history</div>';
        return;
    }
    
    state.history.slice().reverse().forEach((item, index) => {
        const el = document.createElement('div');
        el.className = 'p-3 hover:bg-gray-800 rounded cursor-pointer transition border border-transparent hover:border-gray-700 group';
        el.onclick = () => loadHistoryItem(item);
        
        const date = new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        el.innerHTML = `
            <div class="flex justify-between items-center mb-1">
                <span class="text-xs font-bold text-gray-400 uppercase">${item.language}</span>
                <span class="text-xs text-gray-600">${date}</span>
            </div>
            <div class="text-xs text-gray-300 truncate">${item.summary || 'Review'}</div>
        `;
        elements.historyList.appendChild(el);
    });
}

function loadHistoryItem(item) {
    if (confirm('Load this history item? Current work will be replaced.')) {
        renderResults(item.type, item.data);
    }
}

function addToHistory(item) {
    state.history.push(item);
    if (state.history.length > 20) state.history.shift(); // Keep last 20
    localStorage.setItem('codeReviewHistory', JSON.stringify(state.history));
    renderHistory();
}

function clearHistory() {
    if (confirm('Create history?')) {
        state.history = [];
        localStorage.removeItem('codeReviewHistory');
        renderHistory();
    }
}

// UI Helpers
function setLoading(loading, text) {
    state.isAnalyzing = loading;
    if (loading) {
        elements.emptyState.classList.add('hidden');
        elements.contentState.classList.add('hidden');
        elements.loadingState.classList.remove('hidden');
        elements.loadingText.textContent = text;
    } else {
        elements.loadingState.classList.add('hidden');
    }
}

function resetView() {
    elements.codeInput.value = '';
    elements.emptyState.classList.remove('hidden');
    elements.contentState.classList.add('hidden');
    elements.loadingState.classList.add('hidden');
}

function copyRewrittenCode() {
    const code = elements.rewrittenCodeDisplay.innerText;
    navigator.clipboard.writeText(code).then(() => {
        const originalText = elements.copyCodeBtn.innerHTML;
        elements.copyCodeBtn.innerHTML = 'Copied!';
        setTimeout(() => elements.copyCodeBtn.innerHTML = originalText, 2000);
    });
}

async function checkHealth() {
    try {
        const res = await fetch(`${API_BASE_URL}/health`);
        const data = await res.json();
        if (data.status === 'healthy') {
            elements.statusIndicator.innerHTML = '<span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>Online';
        }
    } catch (e) {
        elements.statusIndicator.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>Offline';
    }
}

// Run
init();