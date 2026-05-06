// Student Helper Script - Basic JS Only
// Supports HTML, CSS, and JS Preview + Console + Persistence + Download + Live Update

// Elements
var htmlInput = document.getElementById('html-input');
var cssInput = document.getElementById('css-input');
var jsInput = document.getElementById('js-input');
var runBtn = document.getElementById('run-btn');
var clearBtn = document.getElementById('clear-btn');
var downloadBtn = document.getElementById('download-btn');
var downloadCssBtn = document.getElementById('download-css-btn');
var downloadJsBtn = document.getElementById('download-js-btn');
var autoRunCheck = document.getElementById('autorun-check');
var outputBox = document.getElementById('output');
var previewFrame = document.getElementById('preview-frame');

// Page Elements
var landingPage = document.getElementById('landing-page');
var consolePage = document.getElementById('console-page');
var startBtn = document.getElementById('start-btn');
var homeBtn = document.getElementById('home-btn');

// Tab Elements
var htmlTab = document.getElementById('html-tab');
var cssTab = document.getElementById('css-tab');
var jsTab = document.getElementById('js-tab');
var htmlEditor = document.getElementById('html-editor');
var cssEditor = document.getElementById('css-editor');
var jsEditor = document.getElementById('js-editor');

// --- Tab Switching Logic ---
function setActiveTab(tab) {
    htmlTab.className = 'tab-btn';
    cssTab.className = 'tab-btn';
    jsTab.className = 'tab-btn';
    htmlEditor.className = 'editor-box hidden';
    cssEditor.className = 'editor-box hidden';
    jsEditor.className = 'editor-box hidden';

    if (tab === 'html') {
        htmlTab.className = 'tab-btn active';
        htmlEditor.className = 'editor-box';
    } else if (tab === 'css') {
        cssTab.className = 'tab-btn active';
        cssEditor.className = 'editor-box';
    } else if (tab === 'js') {
        jsTab.className = 'tab-btn active';
        jsEditor.className = 'editor-box';
    }
}

htmlTab.addEventListener('click', function() { setActiveTab('html'); });
cssTab.addEventListener('click', function() { setActiveTab('css'); });
jsTab.addEventListener('click', function() { setActiveTab('js'); });

// --- Navigation Logic ---
function goToConsole() {
    landingPage.className = 'page hidden';
    consolePage.className = 'page';
    runCode(); // Initial run when entering
}

function goToLanding() {
    consolePage.className = 'page hidden';
    landingPage.className = 'page';
}

startBtn.addEventListener('click', goToConsole);
homeBtn.addEventListener('click', goToLanding);

// --- Persistence Logic (Feature 1) ---
function saveData() {
    localStorage.setItem('student-helper-html', htmlInput.value);
    localStorage.setItem('student-helper-css', cssInput.value);
    localStorage.setItem('student-helper-js', jsInput.value);
}

function loadData() {
    htmlInput.value = localStorage.getItem('student-helper-html') || "";
    cssInput.value = localStorage.getItem('student-helper-css') || "";
    jsInput.value = localStorage.getItem('student-helper-js') || "";
}

// --- Download Logic (Feature 2) ---
function downloadCode() {
    var html = htmlInput.value;
    var css = cssInput.value;
    var js = jsInput.value;
    var fullCode = "<!DOCTYPE html>\n<html>\n<head>\n<meta charset='UTF-8'>\n<title>My Project</title>\n<style>\n" + css + "\n</style>\n</head>\n<body>\n" + html + "\n<script>\n" + js + "\n<\/script>\n</body>\n</html>";
    
    var blob = new Blob([fullCode], {type: 'text/html'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'student-helper-project.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function downloadCSS() {
    var css = cssInput.value;
    var blob = new Blob([css], {type: 'text/css'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'style.css';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function downloadJS() {
    var js = jsInput.value;
    var blob = new Blob([js], {type: 'text/javascript'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'script.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// --- Copy Logic (Feature 6) ---
window.copyCode = function(id) {
    var el = document.getElementById(id);
    el.select();
    document.execCommand('copy');
    // Simple visual feedback
    var btn = el.previousElementSibling.querySelector('.small-btn');
    var oldText = btn.innerText;
    btn.innerText = 'Copied!';
    setTimeout(function() { btn.innerText = oldText; }, 1500);
};

// --- Console Logging Logic ---
function logToScreen(type, args) {
    var div = document.createElement('div');
    div.className = 'log-entry ' + type;
    var prefix = '[LOG] ';
    if (type === 'log-warn') prefix = '[WARN] ';
    if (type === 'log-error') prefix = '[ERROR] ';
    
    var message = "";
    for (var i = 0; i < args.length; i++) {
        var arg = args[i];
        if (typeof arg === 'object' && arg !== null) {
            try { message += JSON.stringify(arg); } catch (e) { message += "[Object]"; }
        } else { message += arg; }
        if (i < args.length - 1) message += " ";
    }
    
    div.innerText = prefix + message;
    outputBox.appendChild(div);
    outputBox.scrollTop = outputBox.scrollHeight;
}

// --- Run Code Logic ---
function runCode() {
    var html = htmlInput.value;
    var css = cssInput.value;
    var js = jsInput.value;
    
    // Safety check
    if (js.indexOf('while(true)') !== -1 || js.indexOf('while (true)') !== -1 || 
        js.indexOf('for(;;)') !== -1 || js.indexOf('for (;;)') !== -1) {
        logToScreen('log-error', ["Safety Check: Infinite loop detected!"]);
        return;
    }

    // Syntax Check
    if (js.trim() !== "") {
        try { new Function(js); } catch (e) {
            logToScreen('log-error', ["SyntaxError: " + e.message]);
            js = ""; 
        }
    }

    var scriptToInject = 
        '<script>' +
        'window.onerror = function(msg, url, line) { ' +
        '  window.parent.postMessage({type: "error", msg: msg, line: line}, "*"); ' +
        '}; ' +
        'console.log = function() { ' +
        '  window.parent.postMessage({type: "log", args: Array.prototype.slice.call(arguments)}, "*"); ' +
        '}; ' +
        'console.warn = function() { ' +
        '  window.parent.postMessage({type: "warn", args: Array.prototype.slice.call(arguments)}, "*"); ' +
        '}; ' +
        'console.error = function() { ' +
        '  window.parent.postMessage({type: "error-log", args: Array.prototype.slice.call(arguments)}, "*"); ' +
        '}; ' +
        'try { ' + js + '\n//# sourceURL=userCode.js' +
        '} catch(e) { ' +
        '  var line = "unknown"; ' +
        '  if (e.stack) { ' +
        '    var match = e.stack.match(/userCode\\.js:(\\d+)/); ' +
        '    if (match) line = match[1]; ' +
        '  } ' +
        '  window.parent.postMessage({type: "error", msg: e.name + ": " + e.message, line: line}, "*"); ' +
        '}' +
        '<\/script>';

    var content = '<!DOCTYPE html><html><head><style>' + css + '</style></head><body>' + html + scriptToInject + '</body></html>';
    previewFrame.srcdoc = content;
}

// Listen for messages from iframe
window.addEventListener('message', function(event) {
    if (!event.data) return;
    if (event.data.type === 'log') logToScreen('log-info', event.data.args);
    else if (event.data.type === 'warn') logToScreen('log-warn', event.data.args);
    else if (event.data.type === 'error-log') logToScreen('log-error', event.data.args);
    else if (event.data.type === 'error') {
        var msg = event.data.msg;
        if (event.data.line && event.data.line !== "unknown") msg += " (Line " + event.data.line + ")";
        logToScreen('log-error', [msg]);
    }
});

// --- Events ---
runBtn.addEventListener('click', runCode);
clearBtn.addEventListener('click', function() { outputBox.innerHTML = ''; });
downloadBtn.addEventListener('click', downloadCode);
downloadCssBtn.addEventListener('click', downloadCSS);
downloadJsBtn.addEventListener('click', downloadJS);

// Live Update & Auto-Save (Feature 1 & 4)
function handleInput() {
    saveData();
    if (autoRunCheck.checked) {
        runCode();
    }
}

htmlInput.addEventListener('input', handleInput);
cssInput.addEventListener('input', handleInput);
jsInput.addEventListener('input', handleInput);

// Keyboard Shortcut
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') runCode();
});

// Initialization
loadData();
logToScreen('log-info', ["FLUX is ready. Your code is auto-saved."]);
if (htmlInput.value || cssInput.value || jsInput.value) {
    runCode();
}
