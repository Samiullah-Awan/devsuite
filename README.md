# 🛠️ DevSuite

> A premium, offline-first, browser-based workspace of essential utilities for developers. Built with high-fidelity glassmorphic design and zero external dependencies.

**DevSuite** runs entirely inside your browser. Your data never leaves your computer—making it secure, instantaneous, and fully compliant with privacy guidelines.

---

## ✨ Features & Utilities Included

| Tool | Description | Key Capabilities |
| :--- | :--- | :--- |
| 📦 **JSON Formatter** | Beautifier, validator, and minifier | Dynamic indentation selection (2/4 spaces/tab), validation syntax highlighting, error pointing |
| 🛡️ **JWT Debugger** | Complete JSON Web Token decoder | Instant decryption of Header/Payload, expiration validation with countdown, color-coded structure integrity |
| 🧪 **RegEx Sandbox** | Live testing and pattern matching sandbox | Syntax matching with alternating visual overlap highlights, capture-group calculations, position index table |
| 🔏 **Transcoder** | Base64 and URL encoding/decoding | Unicode support, single-click conversion, instant clipboard copying |
| 🔑 **Crypto Hashes** | Real-time hashing studio | Supports text or local-file hashing for **MD5**, **SHA-1**, **SHA-256**, and **SHA-512** (Web Crypto API) |
| ⏰ **Epoch Converter** | Time conversion engine | Translates Unix epoch timestamps to UTC/Local and back, includes real-time system tick timer |
| 🎨 **Color Studio** | Modern multi-space color converter | Real-time conversions for **HEX**, **RGB**, **HSL**, and **OKLCH** with native WCAG AA/AAA accessibility checks |
| 🪟 **Glass Generator** | Visual CSS code constructor | Adjust blur, opacity, borders, shadows, and tints overlaying active animation layers with clean CSS output |

---

## ⚡ Key Architecture & UX Features

*   **Keyboard Navigation & Command Palette**: Switch tools dynamically by typing `Ctrl + K` (or `Cmd + K`) to launch the workspace-wide launcher.
*   **Aesthetic Background Glows**: Modern backdrop colors and glass cards with high-quality blur variables.
*   **State Persistence**: Selected tools, active input buffers, and setting configurations are preserved inside `localStorage` across page reloads.
*   **Lightweight & Secure**: 100% Client-Side. No network requests are made, keeping your tokens, passwords, and code layouts secure.

---

## 🚀 How to Run Locally

Since DevSuite is built on vanilla web standards (HTML5, CSS3, ES6 JavaScript), there are no build steps, node_modules, or package managers required to run the core app.

1.  Clone this repository:
    ```bash
    git clone https://github.com/your-username/devsuite.git
    cd devsuite
    ```
2.  Open `index.html` directly in your browser of choice, or run a simple local web server:
    *   **Python**: `python -m http.server 3000`
    *   **Node.js**: `npx serve`
    *   **VS Code**: Open with the "Live Server" extension.

---

## 🌐 Deploy to GitHub Pages

DevSuite can be hosted for free on GitHub Pages in under a minute:

1.  Create a public repository on GitHub and push the code.
2.  Navigate to **Settings** > **Pages**.
3.  Set the source to the **main branch** (root folder `/`) and click **Save**.
4.  Your utility suite is now live at `https://<your-username>.github.io/devsuite/`.

---

## 🤝 Contributing

Contributions are welcome! If you want to add new tools (e.g., SQL Formatter, UUID Generator, CRON Parser) or suggest UI enhancements:

1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.


---

## 🌟 Credits
This workspace was designed and optimized in collaboration with [The Digit HQ](https://thedigithq.com) to provide streamlined utility tools for modern developers.