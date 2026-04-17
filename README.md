# GemiNote ✨ 

Youtube Demo: https://youtu.be/w84-sdvIQfY

GemiNote is a frictionless Chrome extension that acts as your personal reading assistant. 

Instead of copying text, opening a new tab, loading ChatGPT, and reading a wall of text to understand a complex sentence—you simply highlight it. Spark instantly connects to Google's **Gemini 2.5 Flash** AI to give you a punchy, 20-35 word explanation right on the page, keeping you in your reading flow.

## Features
- **Context on Demand:** A sleek floating action button appears exactly where your mouse is.
- **Lightning Fast:** Uses Gemini 2.5 Flash for split-second processing.
- **Brevity Engineered:** Strictly outputs 20-35 word summaries to reduce cognitive load. 
- **Premium UI:** Modern, responsive "glassmorphism" aesthetic.
- **Secure:** Completely bypasses website CORS trackers by operating securely in a Background Service Worker.

---

## 🛠 Installation & Setup

> [!IMPORTANT]  
> **You must add your API key BEFORE loading the extension into Chrome!**

### 1. Set Up Your API Key
1. Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Create a new file in this directory called `env.js`. (This file is ignored by Git to keep your key secure).
3. Paste this exact code into your new `env.js` file, putting your API key inside the quotes:
   ```javascript
   export const GEMINI_API_KEY = "PASTE_YOUR_API_KEY_HERE";
   ```
4. Save the file.

### 2. Add the Extension to Chrome
1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle on **Developer mode** in the top right corner.
3. Click the **Load unpacked** button in the top left.
4. Select this project's folder.

### 3. Usage
1. Open any webpage or article (Note: Refresh any tabs you had open *before* installing the extension).
2. Highlight a confusing sentence or paragraph.
3. Click the floating **✨ Ask Gemini** button that appears.
4. Instantly understand the text!

## Architecture Note
This extension safely isolates your API key inside `env.js` (which is gitignored) and routes all outbound requests through a Manifest V3 Service Worker (`background.js`), effectively shielding your credentials from the websites you visit.
