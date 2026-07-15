/* ==========================================
   DEVSUITE APPLICATION LOGIC (app.js)
========================================== */

// 1. DEVSUITE TOOL REGISTRY
const TOOLS = [
    { id: 'json', title: 'JSON Formatter', desc: 'Beautify, validate, and minify JSON strings' },
    { id: 'jwt', title: 'JWT Debugger', desc: 'Decode JSON Web Tokens and inspect payload headers' },
    { id: 'regex', title: 'RegEx Sandbox', desc: 'Test regular expressions with group matching highlight' },
    { id: 'transcoder', title: 'Base64 & URL', desc: 'Encode and decode Base64 and URL formats' },
    { id: 'hash', title: 'Crypto Hashes', desc: 'Generate MD5, SHA-1, SHA-256, SHA-512 hashes' },
    { id: 'epoch', title: 'Epoch Converter', desc: 'Convert Unix epoch timestamps to dates and back' },
    { id: 'color', title: 'Color Studio', desc: 'Convert HSL, HEX, RGB, OKLCH and verify WCAG contrast' },
    { id: 'glass', title: 'Glass Generator', desc: 'Interactively build glassmorphic CSS layouts' }
];

// Active State
let activeTool = localStorage.getItem('devsuite_active_tool') || 'json';

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCommandPalette();
    initClipboardCopy();
    
    // Initialize Individual Tools
    initJsonTool();
    initJwtTool();
    initRegexTool();
    initTranscoderTool();
    initHashTool();
    initEpochTool();
    initColorTool();
    initGlassTool();

    // Select initially active tool
    switchTool(activeTool);
});

// ==================== NAVIGATION AND SIDEBAR ====================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const toolId = item.getAttribute('data-tool');
            switchTool(toolId);
            
            // Close mobile sidebar
            if (window.innerWidth <= 992) {
                sidebar.classList.remove('active');
            }
        });
    });

    // Mobile sidebar toggle
    if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('active');
        });
    }

    // Close sidebar on outer tap
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 992 && sidebar.classList.contains('active')) {
            if (!sidebar.contains(e.target) && e.target !== toggleBtn) {
                sidebar.classList.remove('active');
            }
        }
    });
}

function switchTool(toolId) {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return;

    activeTool = toolId;
    localStorage.setItem('devsuite_active_tool', toolId);

    // Update active nav button
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.getAttribute('data-tool') === toolId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Update active panel
    document.querySelectorAll('.tool-panel').forEach(panel => {
        if (panel.id === `panel-${toolId}`) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    });

    // Update page header
    document.getElementById('activeToolTitle').textContent = tool.title;
    document.getElementById('activeToolDescription').textContent = tool.desc;
}

// ==================== COMMAND PALETTE (CTRL + K) ====================
function initCommandPalette() {
    const overlay = document.getElementById('cmdPalette');
    const input = document.getElementById('cmdSearchInput');
    const resultsContainer = document.getElementById('cmdResultsList');
    const openBtn = document.getElementById('openCmdPaletteBtn');
    
    let selectedIndex = 0;
    let filteredTools = [...TOOLS];

    function openPalette() {
        overlay.classList.add('active');
        input.value = '';
        selectedIndex = 0;
        renderResults();
        setTimeout(() => input.focus(), 50);
    }

    function closePalette() {
        overlay.classList.remove('active');
    }

    // Shortcut Trigger
    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            openPalette();
        }
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closePalette();
        }
    });

    openBtn.addEventListener('click', openPalette);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closePalette();
    });

    // Handle Input Search
    input.addEventListener('input', () => {
        const query = input.value.toLowerCase().trim();
        filteredTools = TOOLS.filter(t => 
            t.title.toLowerCase().includes(query) || 
            t.desc.toLowerCase().includes(query)
        );
        selectedIndex = 0;
        renderResults();
    });

    // Key Nav inside palette
    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % filteredTools.length;
            highlightItem();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + filteredTools.length) % filteredTools.length;
            highlightItem();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredTools[selectedIndex]) {
                switchTool(filteredTools[selectedIndex].id);
                closePalette();
            }
        }
    });

    function renderResults() {
        resultsContainer.innerHTML = '';
        if (filteredTools.length === 0) {
            resultsContainer.innerHTML = `<div class="detail-placeholder">No tools found matching "${input.value}"</div>`;
            return;
        }

        filteredTools.forEach((tool, index) => {
            const item = document.createElement('div');
            item.className = `cmd-item ${index === selectedIndex ? 'selected' : ''}`;
            item.innerHTML = `
                <div class="left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    <span>${tool.title}</span>
                </div>
                <span class="shortcut">Jump</span>
            `;
            
            item.addEventListener('click', () => {
                switchTool(tool.id);
                closePalette();
            });
            resultsContainer.appendChild(item);
        });
    }

    function highlightItem() {
        const items = resultsContainer.querySelectorAll('.cmd-item');
        items.forEach((item, index) => {
            if (index === selectedIndex) {
                item.classList.add('selected');
                item.scrollIntoView({ block: 'nearest' });
            } else {
                item.classList.remove('selected');
            }
        });
    }
}

// ==================== CLIPBOARD COPY ROUTINES ====================
function initClipboardCopy() {
    const toast = document.getElementById('toastNotification');
    let toastTimeout;

    function showToast(message = "Copied to clipboard!") {
        toast.textContent = message;
        toast.classList.remove('hidden');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 2200);
    }

    document.addEventListener('click', (e) => {
        const copyBtn = e.target.closest('[data-copy]');
        if (!copyBtn) return;

        const targetId = copyBtn.getAttribute('data-copy');
        let textToCopy = "";

        // Determine if targetId matches a DOM element or dynamic code output
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            textToCopy = targetElement.value || targetElement.textContent || "";
        } else {
            // Check if it's dynamic hash or custom source
            textToCopy = copyBtn.getAttribute('data-copy-val') || "";
        }

        if (!textToCopy || textToCopy === '-') {
            showToast("Nothing to copy!");
            return;
        }

        navigator.clipboard.writeText(textToCopy)
            .then(() => showToast())
            .catch(err => console.error("Failed to copy text: ", err));
    });

    // Share toast utility globally
    window.showToast = showToast;
}

// ==================== 1. JSON TOOL ====================
function initJsonTool() {
    const input = document.getElementById('json-input');
    const output = document.getElementById('json-output');
    const tabSizeSelect = document.getElementById('json-tab-size');
    const errorBadge = document.getElementById('json-error');

    // LocalStorage restore
    input.value = localStorage.getItem('devsuite_json_input') || '';

    function processJson(minify = false) {
        errorBadge.classList.add('hidden');
        const rawVal = input.value.trim();
        if (!rawVal) {
            output.value = '';
            return;
        }

        try {
            const parsed = JSON.parse(rawVal);
            if (minify) {
                output.value = JSON.stringify(parsed);
            } else {
                const tabVal = tabSizeSelect.value;
                const spacer = tabVal === 'tab' ? '\t' : parseInt(tabVal);
                output.value = JSON.stringify(parsed, null, spacer);
            }
            localStorage.setItem('devsuite_json_input', rawVal);
        } catch (e) {
            output.value = '';
            errorBadge.textContent = `JSON Parse Error: ${e.message}`;
            errorBadge.classList.remove('hidden');
        }
    }

    document.getElementById('btn-json-format').addEventListener('click', () => processJson(false));
    document.getElementById('btn-json-minify').addEventListener('click', () => processJson(true));
    document.getElementById('btn-json-clear').addEventListener('click', () => {
        input.value = '';
        output.value = '';
        errorBadge.classList.add('hidden');
        localStorage.removeItem('devsuite_json_input');
    });

    input.addEventListener('input', () => {
        localStorage.setItem('devsuite_json_input', input.value);
    });
}

// ==================== 2. JWT TOOL ====================
function initJwtTool() {
    const input = document.getElementById('jwt-input');
    const headerOut = document.getElementById('jwt-header');
    const payloadOut = document.getElementById('jwt-payload');
    const badge = document.getElementById('jwt-status-badge');
    let timerInterval;

    input.value = localStorage.getItem('devsuite_jwt_input') || '';
    if (input.value) decodeJwt();

    input.addEventListener('input', () => {
        localStorage.setItem('devsuite_jwt_input', input.value);
        decodeJwt();
    });

    function decodeBase64Url(str) {
        str = str.replace(/-/g, '+').replace(/_/g, '/');
        while (str.length % 4) str += '=';
        return decodeURIComponent(atob(str).split('').map(c => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
    }

    function decodeJwt() {
        clearInterval(timerInterval);
        const token = input.value.trim();
        badge.className = 'jwt-badge hidden';
        badge.textContent = '';
        
        if (!token) {
            headerOut.value = '';
            payloadOut.value = '';
            return;
        }

        const parts = token.split('.');
        if (parts.length !== 3) {
            headerOut.value = 'Invalid JWT Structure\n\nTokens must contain exactly 3 dot-separated parts: Header, Payload, and Signature.';
            payloadOut.value = '';
            badge.className = 'jwt-badge invalid';
            badge.textContent = 'Malformed JWT';
            return;
        }

        try {
            const headerDec = decodeBase64Url(parts[0]);
            const payloadDec = decodeBase64Url(parts[1]);

            const headerObj = JSON.parse(headerDec);
            const payloadObj = JSON.parse(payloadDec);

            headerOut.value = JSON.stringify(headerObj, null, 2);
            payloadOut.value = JSON.stringify(payloadObj, null, 2);

            // Set Up Expiry Validation
            if (payloadObj.exp) {
                validateExpiration(payloadObj.exp);
            } else {
                badge.className = 'jwt-badge valid';
                badge.textContent = 'Decoded (No Expiry)';
            }
        } catch (e) {
            headerOut.value = `Decoding Failure: ${e.message}`;
            payloadOut.value = '';
            badge.className = 'jwt-badge invalid';
            badge.textContent = 'Decode Error';
        }
    }

    function validateExpiration(expSeconds) {
        function updateTimer() {
            const now = Math.floor(Date.now() / 1000);
            const diff = expSeconds - now;

            if (diff <= 0) {
                badge.className = 'jwt-badge expired';
                badge.textContent = `Expired (${Math.abs(diff)}s ago)`;
            } else {
                badge.className = 'jwt-badge valid';
                const hrs = Math.floor(diff / 3600);
                const mins = Math.floor((diff % 3600) / 60);
                const secs = diff % 60;
                badge.textContent = `Active (Expires in: ${hrs > 0 ? hrs + 'h ' : ''}${mins}m ${secs}s)`;
            }
        }
        updateTimer();
        timerInterval = setInterval(updateTimer, 1000);
    }
}

// ==================== 3. REGEX SANDBOX ====================
function initRegexTool() {
    const patternInput = document.getElementById('regex-pattern');
    const textInput = document.getElementById('regex-text');
    const previewBox = document.getElementById('regex-highlighted-preview');
    const detailsBox = document.getElementById('regex-match-details');
    const flagG = document.getElementById('flag-g');
    const flagI = document.getElementById('flag-i');
    const flagM = document.getElementById('flag-m');

    // Persistence
    textInput.value = localStorage.getItem('devsuite_regex_text') || 'Contact developer support at support@devsuite.io or admin@workspace.com for assistance.';
    patternInput.value = localStorage.getItem('devsuite_regex_pattern') || '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';

    function runRegex() {
        const text = textInput.value;
        const pattern = patternInput.value;

        localStorage.setItem('devsuite_regex_text', text);
        localStorage.setItem('devsuite_regex_pattern', pattern);

        if (!pattern) {
            previewBox.textContent = text;
            detailsBox.innerHTML = '<div class="detail-placeholder">Enter a regex pattern to analyze matches.</div>';
            return;
        }

        let flags = '';
        if (flagG.checked) flags += 'g';
        if (flagI.checked) flags += 'i';
        if (flagM.checked) flags += 'm';

        try {
            const regex = new RegExp(pattern, flags);
            
            // Generate details & highlighted spans
            let htmlText = '';
            let detailsHtml = '';
            let matches = [];

            if (flags.includes('g')) {
                let match;
                let lastIndex = 0;
                let count = 0;
                
                // Safety loop for zero-width infinite matches
                while ((match = regex.exec(text)) !== null && count < 500) {
                    if (match.index === regex.lastIndex) {
                        regex.lastIndex++; // Prevent infinite loops
                    }
                    
                    const matchVal = match[0];
                    matches.push({
                        index: count + 1,
                        text: matchVal,
                        start: match.index,
                        end: match.index + matchVal.length
                    });

                    // append text preceding the match
                    htmlText += escapeHtml(text.substring(lastIndex, match.index));
                    const isOdd = count % 2 !== 0;
                    htmlText += `<span class="regex-match-mark ${isOdd ? 'regex-match-mark-odd' : ''}">${escapeHtml(matchVal)}</span>`;
                    
                    lastIndex = regex.lastIndex - (match.index === regex.lastIndex - 1 ? 0 : matchVal.length);
                    lastIndex = match.index + matchVal.length;
                    count++;
                }
                htmlText += escapeHtml(text.substring(lastIndex));
            } else {
                const match = text.match(regex);
                if (match) {
                    matches.push({ index: 1, text: match[0], start: match.index, end: match.index + match[0].length });
                    htmlText += escapeHtml(text.substring(0, match.index));
                    htmlText += `<span class="regex-match-mark">${escapeHtml(match[0])}</span>`;
                    htmlText += escapeHtml(text.substring(match.index + match[0].length));
                } else {
                    htmlText = escapeHtml(text);
                }
            }

            previewBox.innerHTML = htmlText;

            // Render Matches Details
            if (matches.length > 0) {
                detailsHtml = matches.map(m => `
                    <div class="regex-match-item">
                        <div><span class="index">#${m.index}</span> <span class="val">${escapeHtml(m.text)}</span></div>
                        <div class="text-muted">Pos: ${m.start}-${m.end} (${m.text.length} chars)</div>
                    </div>
                `).join('');
            } else {
                detailsHtml = '<div class="detail-placeholder">No matches found.</div>';
            }
            detailsBox.innerHTML = detailsHtml;

        } catch (err) {
            previewBox.innerHTML = `<span class="error" style="color: var(--error)">Malformed Regular Expression: ${err.message}</span>`;
            detailsBox.innerHTML = `<div class="error-badge">Error details: ${err.message}</div>`;
        }
    }

    [patternInput, textInput, flagG, flagI, flagM].forEach(el => {
        el.addEventListener('input', runRegex);
        el.addEventListener('change', runRegex);
    });

    runRegex();
}

function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ==================== 4. BASE64 & URL TRANSCODER ====================
function initTranscoderTool() {
    const input = document.getElementById('transcoder-input');
    const output = document.getElementById('transcoder-output');

    input.value = localStorage.getItem('devsuite_transcoder_input') || '';

    input.addEventListener('input', () => {
        localStorage.setItem('devsuite_transcoder_input', input.value);
    });

    function cleanTransform(fn) {
        const val = input.value;
        if (!val) {
            output.value = '';
            return;
        }
        try {
            output.value = fn(val);
        } catch (e) {
            output.value = `Conversion Error: ${e.message}`;
        }
    }

    document.getElementById('btn-transcoder-enc-b64').addEventListener('click', () => {
        cleanTransform((str) => btoa(unescape(encodeURIComponent(str))));
    });

    document.getElementById('btn-transcoder-dec-b64').addEventListener('click', () => {
        cleanTransform((str) => decodeURIComponent(escape(atob(str.trim()))));
    });

    document.getElementById('btn-transcoder-enc-url').addEventListener('click', () => {
        cleanTransform(encodeURIComponent);
    });

    document.getElementById('btn-transcoder-dec-url').addEventListener('click', () => {
        cleanTransform(decodeURIComponent);
    });

    document.getElementById('btn-transcoder-clear').addEventListener('click', () => {
        input.value = '';
        output.value = '';
        localStorage.removeItem('devsuite_transcoder_input');
    });
}

// ==================== 5. CRYPTO HASHES TOOL ====================
// Pure JS MD5 utility (Fast, Offline-first)
function calcMd5(string) {
    function rotateLeft(lValue, iShiftBits) {
        return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
    }
    
    var r = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21],
        s = [0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501, 0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
             0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8, 0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
             0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70, 0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
             0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1, 0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391],
        a = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476],
        x = [], i, j;

    var utf8 = [];
    for (i = 0; i < string.length; i++) {
        var c = string.charCodeAt(i);
        if (c < 128) utf8.push(c);
        else if (c < 2048) utf8.push((c >> 6) | 192, (c & 63) | 128);
        else utf8.push((c >> 12) | 224, ((c >> 6) & 63) | 128, (c & 63) | 128);
    }
    var len = utf8.length;
    utf8.push(0x80);
    while (utf8.length % 64 !== 56) utf8.push(0);
    var bits = len * 8;
    for (i = 0; i < 8; i++) utf8.push((bits >> (i * 8)) & 0xff);
    
    for (i = 0; i < utf8.length; i += 64) {
        var block = [];
        for (j = 0; j < 16; j++) {
            block[j] = utf8[i + j*4] | (utf8[i + j*4 + 1] << 8) | (utf8[i + j*4 + 2] << 16) | (utf8[i + j*4 + 3] << 24);
        }
        var A = a[0], B = a[1], C = a[2], D = a[3];
        for (j = 0; j < 64; j++) {
            var F, g;
            if (j < 16) { F = (B & C) | (~B & D); g = j; }
            else if (j < 32) { F = (D & B) | (~D & C); g = (5*j + 1) % 16; }
            else if (j < 48) { F = B ^ C ^ D; g = (3*j + 5) % 16; }
            else { F = C ^ (B | ~D); g = (7*j) % 16; }
            var temp = D;
            D = C;
            C = B;
            B = B + rotateLeft((A + F + s[j] + block[g]) | 0, r[((j>>2)<<2) + (j%4)]);
            A = temp;
        }
        a[0] = (a[0] + A) | 0;
        a[1] = (a[1] + B) | 0;
        a[2] = (a[2] + C) | 0;
        a[3] = (a[3] + D) | 0;
    }
    
    var res = "";
    for (i = 0; i < 4; i++) {
        for (j = 0; j < 4; j++) {
            var hex = ((a[i] >> (j * 8)) & 0xff).toString(16);
            res += (hex.length === 1 ? "0" : "") + hex;
        }
    }
    return res;
}

function initHashTool() {
    const textInput = document.getElementById('hash-text-input');
    const fileInput = document.getElementById('hash-file-input');
    const fileDropzone = document.getElementById('fileDropzone');
    const fileNameLabel = document.getElementById('fileNameLabel');
    const tabBtns = document.querySelectorAll('.hash-tab-btn');
    const containers = document.querySelectorAll('.hash-mode-container');
    
    const md5El = document.getElementById('hash-md5');
    const sha1El = document.getElementById('hash-sha1');
    const sha256El = document.getElementById('hash-sha256');
    const sha512El = document.getElementById('hash-sha512');

    let hashMode = 'text';

    // Tab switcher
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            containers.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            hashMode = btn.getAttribute('data-hash-mode');
            document.getElementById(`hash-${hashMode}-container`).classList.add('active');
            resetHashValues();
            if (hashMode === 'text') updateTextHashes();
        });
    });

    // Real-time Text Hashes
    textInput.value = localStorage.getItem('devsuite_hash_text') || '';
    textInput.addEventListener('input', () => {
        localStorage.setItem('devsuite_hash_text', textInput.value);
        updateTextHashes();
    });
    if (textInput.value) updateTextHashes();

    // Hashing functions
    async function updateTextHashes() {
        const val = textInput.value;
        if (!val) {
            resetHashValues();
            return;
        }
        
        // MD5 - Custom JS
        md5El.textContent = calcMd5(val);
        setCopyVal('hash-md5', md5El.textContent);

        // SHA
        const encoder = new TextEncoder();
        const data = encoder.encode(val);

        calculateSubtleHash(data, 'SHA-1', sha1El);
        calculateSubtleHash(data, 'SHA-256', sha256El);
        calculateSubtleHash(data, 'SHA-512', sha512El);
    }

    async function calculateSubtleHash(data, algorithm, element) {
        try {
            const hashBuffer = await crypto.subtle.digest(algorithm, data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            element.textContent = hashHex;
            setCopyVal(`hash-${algorithm.toLowerCase().replace('-', '')}`, hashHex);
        } catch (e) {
            element.textContent = 'Hash error';
        }
    }

    function setCopyVal(btnId, val) {
        const copyBtn = document.querySelector(`[data-copy="${btnId}"]`);
        if (copyBtn) copyBtn.setAttribute('data-copy-val', val);
    }

    function resetHashValues() {
        [md5El, sha1El, sha256El, sha512El].forEach(el => el.textContent = '-');
    }

    // Dropzone Actions
    fileDropzone.addEventListener('click', () => fileInput.click());
    fileDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileDropzone.classList.add('dragover');
    });
    fileDropzone.addEventListener('dragleave', () => {
        fileDropzone.classList.remove('dragover');
    });
    fileDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        fileDropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            handleFileSelect(fileInput.files[0]);
        }
    });

    function handleFileSelect(file) {
        fileNameLabel.textContent = `${file.name} (${formatBytes(file.size)})`;
        const reader = new FileReader();
        
        resetHashValues();
        md5El.textContent = 'Reading & calculating...';
        
        reader.onload = async function() {
            const buffer = reader.result;
            
            // Web Crypto SHA
            calculateSubtleHash(buffer, 'SHA-1', sha1El);
            calculateSubtleHash(buffer, 'SHA-256', sha256El);
            calculateSubtleHash(buffer, 'SHA-512', sha512El);

            // MD5 - calculate chunk-by-chunk or conversion (read as string for compact MD5 engine)
            const binaryString = new Uint8Array(buffer).reduce((acc, val) => acc + String.fromCharCode(val), '');
            md5El.textContent = calcMd5(binaryString);
            setCopyVal('hash-md5', md5El.textContent);
        };

        reader.readAsArrayBuffer(file);
    }

    function formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// ==================== 6. EPOCH CONVERTER TOOL ====================
function initEpochTool() {
    const liveDisplay = document.getElementById('current-epoch-val');
    const epochInput = document.getElementById('epoch-input-val');
    const dateInput = document.getElementById('date-input-val');
    
    const toDateLocal = document.getElementById('epoch-to-date-local');
    const toDateUtc = document.getElementById('epoch-to-date-utc');
    const toEpochSec = document.getElementById('date-to-epoch-sec');
    const toEpochMs = document.getElementById('date-to-epoch-ms');

    // Live updating clock
    setInterval(() => {
        liveDisplay.textContent = Math.floor(Date.now() / 1000);
    }, 1000);

    // Initial value setup
    epochInput.value = Math.floor(Date.now() / 1000);
    
    // Set local date input default
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dateInput.value = now.toISOString().slice(0, 16);

    document.getElementById('btn-epoch-copy-now').addEventListener('click', () => {
        const val = liveDisplay.textContent;
        navigator.clipboard.writeText(val);
        window.showToast(`Copied current epoch: ${val}`);
    });

    // Epoch -> Date
    function convertEpoch() {
        const val = parseInt(epochInput.value);
        if (isNaN(val)) return;

        const ms = val * 1000;
        const d = new Date(ms);
        if (isNaN(d.getTime())) {
            toDateLocal.textContent = 'Invalid Timestamp';
            toDateUtc.textContent = '-';
            return;
        }

        toDateLocal.textContent = d.toString();
        toDateUtc.textContent = d.toUTCString();
    }
    document.getElementById('btn-epoch-to-date').addEventListener('click', convertEpoch);
    convertEpoch();

    // Date -> Epoch
    function convertDate() {
        const val = dateInput.value;
        if (!val) return;

        const d = new Date(val);
        const ms = d.getTime();
        if (isNaN(ms)) {
            toEpochSec.textContent = 'Invalid Date';
            toEpochMs.textContent = '-';
            return;
        }

        const sec = Math.floor(ms / 1000);
        toEpochSec.textContent = sec;
        toEpochMs.textContent = ms;

        // Copy buttons triggers
        setupClickToCopy(toEpochSec, sec.toString(), "Seconds timestamp copied!");
        setupClickToCopy(toEpochMs, ms.toString(), "Milliseconds timestamp copied!");
    }
    document.getElementById('btn-date-to-epoch').addEventListener('click', convertDate);
    convertDate();

    function setupClickToCopy(element, textVal, message) {
        element.onclick = () => {
            navigator.clipboard.writeText(textVal);
            window.showToast(message);
        };
    }
}

// ==================== 7. COLOR STUDIO TOOL ====================
function initColorTool() {
    const hexInput = document.getElementById('color-hex');
    const rgbInput = document.getElementById('color-rgb');
    const hslInput = document.getElementById('color-hsl');
    const oklchInput = document.getElementById('color-oklch');
    const pickerInput = document.getElementById('color-picker-input');

    const previewBlock = document.getElementById('color-preview-block');
    const ratioBadge = document.getElementById('contrast-ratio-val');
    const aaNormal = document.getElementById('contrast-aa-normal');
    const aaaNormal = document.getElementById('contrast-aaa-normal');
    const aaLarge = document.getElementById('contrast-aa-large');

    pickerInput.addEventListener('input', () => {
        const hex = pickerInput.value;
        updateColorsFromHex(hex);
    });

    hexInput.addEventListener('input', () => {
        const val = hexInput.value.trim();
        if (/^#[0-9A-F]{6}$/i.test(val) || /^#[0-9A-F]{3}$/i.test(val)) {
            updateColorsFromHex(val);
        }
    });

    rgbInput.addEventListener('input', () => {
        const val = rgbInput.value.trim();
        const match = val.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*\d+(?:\.\d+)?)?\)$/i);
        if (match) {
            const r = parseInt(match[1]), g = parseInt(match[2]), b = parseInt(match[3]);
            if (r <= 255 && g <= 255 && b <= 255) {
                updateColorsFromRgb(r, g, b);
            }
        }
    });

    hslInput.addEventListener('input', () => {
        const val = hslInput.value.trim();
        const match = val.match(/^hsla?\((\d+),\s*(\d+)%,\s*(\d+)%(?:,\s*\d+(?:\.\d+)?)?\)$/i);
        if (match) {
            const h = parseInt(match[1]), s = parseInt(match[2]), l = parseInt(match[3]);
            if (h <= 360 && s <= 100 && l <= 100) {
                const rgb = hslToRgb(h, s, l);
                updateColorsFromRgb(rgb.r, rgb.g, rgb.b);
            }
        }
    });

    oklchInput.addEventListener('input', () => {
        const val = oklchInput.value.trim();
        const match = val.match(/^oklch\((\d*(?:\.\d+)?)\s*(\d*(?:\.\d+)?)\s*(\d+)\)$/i);
        if (match) {
            const l = parseFloat(match[1]), c = parseFloat(match[2]), h = parseInt(match[3]);
            if (l <= 1 && c <= 0.4 && h <= 360) {
                const rgb = oklchToRgb(l, c, h);
                updateColorsFromRgb(rgb.r, rgb.g, rgb.b);
            }
        }
    });

    // Color converters
    function hexToRgb(hex) {
        hex = hex.replace(/^#/, '');
        if (hex.length === 3) {
            hex = hex.split('').map(x => x + x).join('');
        }
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        return { r, g, b };
    }

    function rgbToHex(r, g, b) {
        return "#" + [r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? "0" + hex : hex;
        }).join("");
    }

    function rgbToHsl(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    function hslToRgb(h, s, l) {
        h /= 360; s /= 100; l /= 100;
        let r, g, b;
        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }
        return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
    }

    // OKLCH Conversion (Matrix Transform)
    function rgbToOklch(r, g, b) {
        let rL = r / 255, gL = g / 255, bL = b / 255;
        rL = rL > 0.04045 ? Math.pow((rL + 0.055) / 1.055, 2.4) : rL / 12.92;
        gL = gL > 0.04045 ? Math.pow((gL + 0.055) / 1.055, 2.4) : gL / 12.92;
        bL = bL > 0.04045 ? Math.pow((bL + 0.055) / 1.055, 2.4) : bL / 12.92;

        const x = rL * 0.4124 + gL * 0.3576 + bL * 0.1805;
        const y = rL * 0.2126 + gL * 0.7152 + bL * 0.0722;
        const z = rL * 0.0193 + gL * 0.1192 + bL * 0.9505;

        const l_ = x * 0.8189330101 + y * 0.3670668720 + z * -0.1518060825;
        const m_ = x * 0.0329845436 + y * 0.9293118715 + z * 0.0743516911;
        const s_ = x * 0.0482003018 + y * 0.2643662691 + z * 0.6338517070;

        const l = Math.cbrt(Math.max(0, l_));
        const m = Math.cbrt(Math.max(0, m_));
        const s = Math.cbrt(Math.max(0, s_));

        const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
        const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
        const b = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

        const C = Math.sqrt(a * a + b * b);
        let h = Math.atan2(b, a) * (180 / Math.PI);
        if (h < 0) h += 360;

        return { l: parseFloat(L.toFixed(3)), c: parseFloat(C.toFixed(3)), h: Math.round(h) };
    }

    function oklchToRgb(L, C, h) {
        const hRad = h * (Math.PI / 180);
        const a = C * Math.cos(hRad);
        const b = C * Math.sin(hRad);

        const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
        const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
        const s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);

        const x = l * 4.0767416621 - m * 3.3077115913 + s * 0.2309699292;
        const y = l * -1.2684380046 + m * 2.6097574011 - s * 0.3413193965;
        const z = l * -0.0041960863 - m * 0.7034186147 + s * 1.7076147010;

        let rL = x * 3.2404542 - y * 1.5371385 - z * 0.4985314;
        let gL = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
        let bL = x * 0.0556434 - y * 0.2040259 + z * 1.0572252;

        const clip = (v) => {
            v = Math.max(0, Math.min(1, v));
            return v > 0.0031308 ? 1.055 * Math.pow(v, 1 / 2.4) - 0.055 : 12.92 * v;
        };
        return { r: Math.round(clip(rL) * 255), g: Math.round(clip(gL) * 255), b: Math.round(clip(bL) * 255) };
    }

    function updateColorsFromHex(hex) {
        const rgb = hexToRgb(hex);
        if (rgb) updateColorsFromRgb(rgb.r, rgb.g, rgb.b);
    }

    function updateColorsFromRgb(r, g, b) {
        const hex = rgbToHex(r, g, b);
        const hsl = rgbToHsl(r, g, b);
        const oklch = rgbToOklch(r, g, b);

        // Update Inputs
        hexInput.value = hex;
        rgbInput.value = `rgb(${r}, ${g}, ${b})`;
        hslInput.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        oklchInput.value = `oklch(${oklch.l} ${oklch.c} ${oklch.h})`;
        pickerInput.value = hex;

        // Visual Card Preview background
        previewBlock.style.backgroundColor = hex;

        // Perform contrast check
        // Check relative contrast of foreground (white vs black) against background
        const lightContrast = getContrastRatio({ r, g, b }, { r: 255, g: 255, b: 255 });
        const darkContrast = getContrastRatio({ r, g, b }, { r: 22, g: 28, b: 45 });
        
        let targetTextRgb = { r: 255, g: 255, b: 255 }; // White text default
        let contrastRatio = lightContrast;

        if (darkContrast > lightContrast) {
            targetTextRgb = { r: 22, g: 28, b: 45 };
            contrastRatio = darkContrast;
            previewBlock.style.color = 'oklch(0.12 0.02 245)';
        } else {
            previewBlock.style.color = '#ffffff';
        }

        ratioBadge.textContent = `${contrastRatio.toFixed(1)}:1`;

        // AA Normal Text - 4.5:1
        toggleBadge(aaNormal, contrastRatio >= 4.5);
        // AAA Normal Text - 7:1
        toggleBadge(aaaNormal, contrastRatio >= 7.0);
        // AA Large Text - 3:1
        toggleBadge(aaLarge, contrastRatio >= 3.0);
    }

    function toggleBadge(element, pass) {
        if (pass) {
            element.className = 'status-indicator pass';
        } else {
            element.className = 'status-indicator fail';
        }
    }

    // Relative Luminance
    function getRelativeLuminance(r, g, b) {
        const a = [r, g, b].map(v => {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }

    function getContrastRatio(rgb1, rgb2) {
        const l1 = getRelativeLuminance(rgb1.r, rgb1.g, rgb1.b);
        const l2 = getRelativeLuminance(rgb2.r, rgb2.g, rgb2.b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    // Initial Trigger
    updateColorsFromHex('#6366f1');
}

// ==================== 8. GLASSMORPHISM GENERATOR ====================
function initGlassTool() {
    const blurSlider = document.getElementById('glass-blur');
    const opacitySlider = document.getElementById('glass-opacity');
    const borderOpacitySlider = document.getElementById('glass-border-opacity');
    const shadowSlider = document.getElementById('glass-shadow');
    const hueSlider = document.getElementById('glass-hue');
    const saturationSlider = document.getElementById('glass-saturation');

    const blurVal = document.getElementById('val-glass-blur');
    const opacityVal = document.getElementById('val-glass-opacity');
    const borderOpacityVal = document.getElementById('val-glass-border-opacity');
    const shadowVal = document.getElementById('val-glass-shadow');
    const hueVal = document.getElementById('val-glass-hue');
    const saturationVal = document.getElementById('val-glass-saturation');

    const previewCard = document.getElementById('glass-card');
    const cssOutput = document.getElementById('glass-css-output');

    function updateGlass() {
        const blur = blurSlider.value;
        const opacity = opacitySlider.value / 100;
        const borderOpacity = borderOpacitySlider.value / 100;
        const shadow = shadowSlider.value / 100;
        const hue = hueSlider.value;
        const saturation = saturationSlider.value;

        // Label update
        blurVal.textContent = `${blur}px`;
        opacityVal.textContent = opacity;
        borderOpacityVal.textContent = borderOpacity;
        shadowVal.textContent = shadow;
        hueVal.textContent = `${hue}°`;
        saturationVal.textContent = `${saturation}%`;

        // CSS calculations
        const backgroundStyle = `hsla(${hue}, ${saturation}%, 70%, ${opacity})`;
        const borderStyle = `1px solid hsla(${hue}, ${saturation}%, 100%, ${borderOpacity})`;
        const backdropFilterStyle = `blur(${blur}px)`;
        const shadowStyle = `0 8px 32px 0 rgba(0, 0, 0, ${shadow})`;

        // Apply styles to card preview
        previewCard.style.background = backgroundStyle;
        previewCard.style.border = borderStyle;
        previewCard.style.backdropFilter = backdropFilterStyle;
        previewCard.style.webkitBackdropFilter = backdropFilterStyle;
        previewCard.style.boxShadow = shadowStyle;

        // Format output css string
        const cssCode = `background: ${backgroundStyle};
backdrop-filter: ${backdropFilterStyle};
-webkit-backdrop-filter: ${backdropFilterStyle};
border: ${borderStyle};
box-shadow: ${shadowStyle};
border-radius: 16px;`;

        cssOutput.textContent = cssCode;

        // Update clipboard trigger val
        const copyBtn = document.querySelector('[data-copy="glass-css-output"]');
        if (copyBtn) copyBtn.setAttribute('data-copy-val', cssCode);
    }

    [blurSlider, opacitySlider, borderOpacitySlider, shadowSlider, hueSlider, saturationSlider].forEach(slider => {
        slider.addEventListener('input', updateGlass);
    });

    updateGlass();
}
