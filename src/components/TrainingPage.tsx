import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MM_LESSON_CONTENT } from './trainingContentMM';

/* ─────────────────────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────────────────────── */
interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: 'theory' | 'exercise' | 'quiz';
  content: string;
  codeExample?: string;
  exercise?: { prompt: string; starterCode: string; solution: string };
  quiz?: { question: string; options: string[]; answer: number }[];
}

interface TrainingModule {
  id: string;
  emoji: string;
  label: string;
  desc: string;
  color: string;
  colorBg: string;
  colorBorder: string;
  icon: string;
  tags: string[];
  available: boolean;
  lessons: Lesson[];
}

/* ─────────────────────────────────────────────────────────────────────────────
   Progress (localStorage)
───────────────────────────────────────────────────────────────────────────── */
const STORAGE_KEY = 'inno_js_training_progress';
function loadProgress(): Record<string, boolean> {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch { return {}; }
}
function saveProgress(p: Record<string, boolean>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

/* ─────────────────────────────────────────────────────────────────────────────
   Lesson type meta
───────────────────────────────────────────────────────────────────────────── */
const TYPE_META = {
  theory:   { icon: 'pi pi-book',           label: 'Theory',   color: '#00D2FF' },
  exercise: { icon: 'pi pi-code',           label: 'Exercise', color: '#FF6B35' },
  quiz:     { icon: 'pi pi-question-circle', label: 'Quiz',     color: '#A855F7' },
};

/* ─────────────────────────────────────────────────────────────────────────────
   Section type theme (mirrors DataHub CARD_TYPE_THEME)
───────────────────────────────────────────────────────────────────────────── */
const SECTION_THEME = {
  javascript: {
    label: 'JavaScript',
    icon: 'pi-code',
    bg:     'rgba(247,223,30,0.1)',
    border: 'rgba(247,223,30,0.32)',
    text:   '#F7DF1E',
    dot:    '#F7DF1E',
  },
  'coming-soon': {
    label: 'Coming Soon',
    icon: 'pi-clock',
    bg:     'rgba(255,255,255,0.05)',
    border: 'rgba(255,255,255,0.12)',
    text:   'rgba(255,255,255,0.35)',
    dot:    'rgba(255,255,255,0.2)',
  },
} as const;
type SectionType = keyof typeof SECTION_THEME;

/* ─────────────────────────────────────────────────────────────────────────────
   Module catalog
───────────────────────────────────────────────────────────────────────────── */
const TRAINING_MODULES: (TrainingModule & { section: SectionType })[] = [
  /* ── JS Fundamentals ─────────────────── */
  {
    id: 'js-basics', section: 'javascript',
    emoji: '⭐', label: 'JavaScript Foundation Course',
    desc: 'A complete JavaScript foundation: from variables to async/await, DOM, APIs and beyond — 14 chapters, 16 lessons',
    color: '#F7DF1E', colorBg: 'rgba(247,223,30,0.1)', colorBorder: 'rgba(247,223,30,0.25)',
    icon: 'pi-star', tags: ['Variables', 'Types', 'Functions', 'Arrays', 'DOM', 'async/await', 'APIs'],
    available: true,
    lessons: [
      {
        id: 'basics-1', title: 'What is JavaScript?', duration: '5 min', type: 'theory',
        content: `## What is JavaScript? (Deep Explanation)\n\nJavaScript is a **high-level, interpreted, dynamic programming language** mainly used to create interactive and dynamic behavior on websites and applications. It runs inside the **browser** and also on **servers** (via Node.js and other runtimes).\n\nIt was created in **1995 by Brendan Eich** at **Netscape** and is now standardized by **ECMA International** as **ECMAScript**.\n\n---\n\n### 🔍 Breaking Down the Definition\n\n#### 1. High-Level Language\nJavaScript abstracts away complex low-level details like memory management, CPU registers, and hardware interaction. You write human-readable code without worrying about what the machine is doing underneath.\n\n> Compared to C or Assembly, JavaScript lets you focus on **what** to do, not **how** the machine does it.\n\n#### 2. Interpreted Language\nJavaScript is **interpreted at runtime** — your code is read and executed line by line by the JavaScript engine (e.g., V8 in Chrome, SpiderMonkey in Firefox). There is no separate compile step before running.\n\n> Modern engines use **JIT (Just-In-Time) compilation** to speed things up — they compile frequently-run code to machine code on the fly.\n\n#### 3. Dynamic Language\nIn JavaScript, **types are determined at runtime**, not at write time. A variable can hold a number, then a string, then an object — the engine figures it out as the code runs.\n\nThis is called **dynamic typing** and makes JavaScript very flexible — but also requires care to avoid unexpected bugs.\n\n---\n\n### 🌐 Where Does JavaScript Run?\n\n| Environment | How | Example Use |\n|-------------|-----|-------------|\n| **Browser** | Built-in JS engine | Button clicks, form validation, animations |\n| **Server** | Node.js runtime | REST APIs, file systems, databases |\n| **Desktop** | Electron framework | VS Code, Slack, Discord |\n| **Mobile** | React Native | iOS & Android apps |\n| **IoT / Embedded** | Johnny-Five, Espruino | Smart devices, hardware control |\n\n---\n\n### 📜 A Brief History\n\n| Year | Event |\n|------|-------|\n| **1995** | Brendan Eich creates JavaScript at Netscape in just **10 days** |\n| **1996** | Microsoft releases JScript (IE 3) — a JavaScript clone |\n| **1997** | Standardized as **ECMAScript 1 (ES1)** by ECMA International |\n| **1999** | ES3 released — widely adopted baseline |\n| **2009** | **Node.js** launches — JavaScript leaves the browser |\n| **2015** | **ES6 / ES2015** — the modern JavaScript era begins (arrow functions, classes, modules, Promises) |\n| **2020+** | Annual ES releases; JS powers the entire web stack |\n\n> 💡 **ECMAScript** is the official specification. **JavaScript** is the most well-known implementation of that spec.\n\n---\n\n### 🧱 The Three Pillars of the Web\n\n| Language | Role |\n|----------|------|\n| **HTML** | Structure — the skeleton of a page |\n| **CSS** | Presentation — styles, colors, layout |\n| **JavaScript** | Behaviour — logic, interactivity, data |\n\nThink of a website like a human body:\n- HTML is the **bones** (structure)\n- CSS is the **skin & clothes** (appearance)\n- JavaScript is the **muscles & brain** (action & intelligence)\n\n---\n\n### ⚙️ Key Characteristics\n\n| Trait | What It Means |\n|-------|---------------|\n| **Interpreted** | Runs line by line; no compile step needed |\n| **Dynamically typed** | Types are resolved at runtime |\n| **Prototype-based OOP** | Objects inherit from other objects via prototype chains |\n| **Event-driven** | Responds to user and browser events (clicks, keypresses, timers) |\n| **Multi-paradigm** | Supports procedural, object-oriented, and functional styles |\n| **Single-threaded + async** | One thread, but the Event Loop handles concurrency via callbacks, Promises, and async/await |\n| **Garbage-collected** | Memory is automatically freed when no longer needed |\n\n---\n\n### 🆚 JavaScript vs Other Languages\n\n| Feature | JavaScript | Python | Java |\n|---------|-----------|--------|------|\n| Typing | Dynamic | Dynamic | Static |\n| Execution | Interpreted/JIT | Interpreted | Compiled (JVM) |\n| Primary Use | Web / Full-stack | Data Science / Scripts | Enterprise / Android |\n| Syntax Style | C-like | Indentation-based | C-like / verbose |\n| Browser Support | ✅ Native | ❌ No | ❌ No |\n\n---\n\n### 💡 Why Learn JavaScript?\n\n- **It's the only language that runs natively in the browser** — no plugin needed\n- **Huge ecosystem** — npm has over 2 million packages\n- **Full-stack capable** — one language for both frontend and backend\n- **Most in-demand** — consistently ranked #1 in developer surveys (Stack Overflow)\n- **Gateway language** — once you know JS, learning TypeScript, React, Node.js, and more becomes much easier`,
        codeExample: `// JavaScript runs directly in the browser console\n// Open DevTools (F12) → Console tab and try this:\n\nconsole.log("Hello, World!"); // Hello, World!\n\n// Dynamically update a web page\ndocument.title = "My First JS Page";\n\n// Respond to a user action\ndocument.addEventListener("click", () => {\n  console.log("Page clicked!");\n});\n\n// Fetch data from an API — no page reload needed\nfetch("https://jsonplaceholder.typicode.com/posts/1")\n  .then(res => res.json())\n  .then(post => console.log(post.title));\n\n// Also runs in Node.js (server / terminal)\nconst msg = "JavaScript runs everywhere!";\nconsole.log(msg);`,
      },
      {
        id: 'basics-2', title: 'Core Definition', duration: '10 min', type: 'theory',
        content: `## 1. Core Definition\n\nJavaScript is a **multi-paradigm programming language** — meaning it supports multiple styles of writing code. It is used across virtually every area of software development.\n\n### What Is JavaScript Used For?\n\n| Use Case | Description |\n|----------|-------------|\n| **Web Development** | Adding interactivity, animations, and dynamic content to websites |\n| **Server-Side Applications** | Building back-end services and APIs using **Node.js** |\n| **Mobile Apps** | Creating cross-platform mobile apps with **React Native** or **Ionic** |\n| **Desktop Apps** | Building native desktop applications with **Electron** (e.g., VS Code, Slack, Discord) |\n| **APIs** | Designing RESTful and GraphQL APIs for data exchange |\n| **Game Development** | Building browser-based 2D/3D games with **Phaser**, **Three.js**, or **WebGL** |\n| **AI Tools** | Powering AI-driven apps and integrating ML models via **TensorFlow.js**, **OpenAI API**, and more |\n\n---\n\n### 🌐 JavaScript Is the Core Language of the Web\n\nEvery website is built on three foundational technologies that work together:\n\n| Layer | Technology | Role |\n|-------|-----------|------|\n| Structure | HTML | Defines the content and layout skeleton |\n| Styling | CSS | Controls visual appearance, colors, fonts, spacing |\n| Behavior | JavaScript | Adds logic, interaction, and dynamic behavior |\n\n> Think of a website as a building: HTML is the **bricks and walls**, CSS is the **paint and decoration**, JavaScript is the **electricity and plumbing** — the part that makes things actually *work*.\n\n---\n\n### 💡 JavaScript Adds Interaction to a Webpage\n\nWithout JavaScript, web pages are **static** — they just display content and do nothing. JavaScript transforms them into interactive experiences:\n\n- A button that opens a popup\n- A form that validates your input before submitting\n- A dropdown menu that responds to hover\n- Real-time content updates without refreshing the page\n- Fetching live data from an API and displaying it instantly\n\n**Live Example:**\n\nWhen you click a button on a webpage, JavaScript runs a function:\n\n> The HTML creates the button. JavaScript defines what happens — a popup with "Hello World" appears. **JavaScript adds interaction to a webpage.**\n\n---\n\n### 🧠 Multi-Paradigm: What Does That Mean?\n\nJavaScript supports **three major programming paradigms**:\n\n**1. Procedural (Imperative)** — Write step-by-step instructions, tell the computer exactly what to do.\n\n**2. Object-Oriented (OOP)** — Model real-world entities as objects with properties and methods.\n\n**3. Functional (FP)** — Treat functions as first-class values, compose and pass them around.\n\n> JavaScript's flexibility is one of its greatest strengths — you can mix these styles.\n\n---\n\n### 🔗 How HTML, CSS & JavaScript Work Together\n\n- **HTML** creates the page structure (buttons, headings, forms)\n- **CSS** styles everything to look attractive and polished\n- **JavaScript** listens for events and updates content without reloading\n\nThis separation of concerns is the foundation of modern web development.\n\n---\n\n### 🌍 JavaScript Beyond the Browser\n\n| Platform | Tool / Framework | Real-World Example |\n|----------|-----------------|--------------------|\n| Browser | Vanilla JS, React, Vue | Gmail, YouTube, Facebook |\n| Server | Node.js, Express | Netflix backend, REST APIs |\n| Mobile | React Native | Instagram, Airbnb apps |\n| Desktop | Electron | VS Code, Figma desktop |\n| AI / ML | TensorFlow.js | In-browser image recognition |\n| Games | Phaser, Three.js | Browser-based 3D games |\n| IoT | Johnny-Five | Controlling Arduino with JS |\n\n---\n\n### ✅ Summary\n\n- JavaScript is a **high-level, interpreted, dynamic, multi-paradigm** language\n- It is the **only language that runs natively in the browser**\n- It works alongside **HTML** (structure) and **CSS** (styling)\n- It powers **web, mobile, desktop, server, games, and AI** applications\n- It supports **procedural, OOP, and functional** programming styles`,
        codeExample: `// 1. JavaScript adds behavior to HTML\nfunction sayHello() {\n  alert("Hello World!");\n}\n\n// 2. Update page content without reload\nfunction changeMessage() {\n  document.getElementById("title").textContent = "Updated by JavaScript!";\n}\n\n// ─── Multi-Paradigm Examples ───\n\n// Procedural\nlet sum = 0;\nfor (let i = 1; i <= 10; i++) sum += i;\nconsole.log("Sum 1-10:", sum); // 55\n\n// OOP\nclass WebApp {\n  constructor(name) { this.name = name; }\n  greet() { return "Welcome to " + this.name + "!"; }\n}\nconst app = new WebApp("InnoScript");\nconsole.log(app.greet()); // Welcome to InnoScript!\n\n// Functional\nconst langs = ["HTML", "CSS", "JavaScript"];\nconst roles = langs.map((l, i) => ["Structure","Styling","Behavior"][i]);\nconsole.log(roles); // ["Structure", "Styling", "Behavior"]`,
      },
      {
        id: 'basics-3', title: 'Operators', duration: '6 min', type: 'exercise',
        content: `## Operators in JavaScript\n\n### Arithmetic Operators\n\`+\` \`-\` \`*\` \`/\` \`%\` \`**\` \`++\` \`--\`\n\n### Comparison Operators\n| Operator | Meaning |\n|----------|----------|\n| \`==\` | Equal (loose) |\n| \`===\` | Strict equal |\n| \`!=\` | Not equal |\n| \`!==\` | Strict not equal |\n| \`>\`, \`<\` | Greater/less than |\n\n### Logical Operators\n- \`&&\` — AND\n- \`||\` — OR\n- \`!\` — NOT\n- \`??\` — Nullish coalescing`,
        codeExample: `// Arithmetic\nlet a = 10, b = 3;\nconsole.log(a + b);   // 13\nconsole.log(a % b);   // 1\nconsole.log(a ** b);  // 1000\n\n// Always use ===\nconsole.log(1 == "1");   // true  (loose)\nconsole.log(1 === "1");  // false (strict)\n\n// Nullish coalescing\nlet user = null;\nlet displayName = user ?? "Guest";\nconsole.log(displayName); // "Guest"`,
        exercise: {
          prompt: 'Calculate the area of a circle (π × r²) for radius 7. Log the result rounded to 2 decimal places.',
          starterCode: `// Hint: use Math.PI and the ** operator\nconst radius = 7;\n// Write your solution below\n`,
          solution: `const radius = 7;\nconst area = Math.PI * radius ** 2;\nconsole.log(area.toFixed(2)); // "153.94"`,
        },
      },
      {
        id: 'basics-4', title: 'Control Flow', duration: '12 min', type: 'theory',
        content: `## Control Flow\n\n### Conditional Statements\n\n**if / else if / else** — executes code based on conditions.\n\n**Ternary Operator** — compact inline: \`condition ? valueIfTrue : valueIfFalse\`\n\n**Switch** — compare one value against many cases.\n\n### Loops\n| Loop | Best for |\n|------|---------|\n| \`for\` | Known iteration count |\n| \`while\` | Condition-based, unknown count |\n| \`do...while\` | Run body at least once |\n| \`for...of\` | Arrays, strings, iterables |\n| \`for...in\` | Object keys |\n\n### Break & Continue\n- \`break\` — exits the loop entirely\n- \`continue\` — skips to the next iteration`,
        codeExample: `// if / else if / else\nconst score = 82;\nif (score >= 90) console.log("A");\nelse if (score >= 80) console.log("B"); // runs\nelse console.log("C or below");\n\n// Ternary\nconst pass = score >= 60 ? "Pass" : "Fail";\n\n// Switch\nswitch (new Date().getDay()) {\n  case 0: case 6: console.log("Weekend"); break;\n  default: console.log("Weekday");\n}\n\n// for...of\nconst colors = ["red","green","blue"];\nfor (const c of colors) console.log(c);\n\n// break & continue\nfor (let i = 0; i < 10; i++) {\n  if (i === 3) continue; // skip 3\n  if (i === 6) break;    // stop at 6\n  console.log(i); // 0,1,2,4,5\n}`,
      },
      {
        id: 'basics-5', title: 'Control Flow Quiz', duration: '5 min', type: 'quiz',
        content: 'Test your understanding of conditionals and loops.',
        quiz: [
          { question: 'Which loop is guaranteed to run at least once?', options: ['for', 'while', 'do...while', 'for...of'], answer: 2 },
          { question: 'What does `continue` do inside a loop?', options: ['Exits the loop', 'Skips the current iteration', 'Restarts the loop', 'Throws an error'], answer: 1 },
          { question: 'Which keyword exits a switch case?', options: ['exit', 'return', 'break', 'stop'], answer: 2 },
          { question: '`for...in` iterates over what?', options: ['Array values', 'Object keys', 'Iterable items', 'Prototype chain'], answer: 1 },
        ],
      },
      {
        id: 'basics-6', title: 'Functions', duration: '10 min', type: 'theory',
        content: `## Functions\n\nFunctions are **reusable blocks of code** that perform a task and optionally return a value.\n\n### Declaration vs Expression\n| Style | Hoisted? | Syntax |\n|-------|---------|--------|\n| Declaration | Yes | \`function name() {}\` |\n| Expression | No | \`const f = function() {}\` |\n| Arrow | No | \`const f = () => {}\` |\n\n### Arrow Functions\n- Concise syntax: \`const double = x => x * 2\`\n- No own \`this\` binding — inherits lexically\n- Implicit return for single-expression bodies\n\n### Parameters\n- **Default**: \`function greet(name = "World")\`\n- **Rest**: \`function sum(...nums)\` — collects into array\n- **Destructured**: \`function render({ title, color })\`\n\n### Callback Functions\nFunctions passed as arguments — the core of array methods, event listeners, and async patterns.`,
        codeExample: `// Declaration (hoisted)\nfunction square(n) { return n * n; }\n\n// Arrow — implicit return\nconst cube = n => n ** 3;\n\n// Default parameters\nfunction greet(name = "World", greeting = "Hello") {\n  return \`\${greeting}, \${name}!\`;\n}\nconsole.log(greet());         // "Hello, World!"\nconsole.log(greet("Alice"));  // "Hello, Alice!"\n\n// Rest parameters\nconst sum = (...nums) => nums.reduce((a, b) => a + b, 0);\nconsole.log(sum(1, 2, 3, 4)); // 10\n\n// Callback\n[1, 2, 3].forEach(n => console.log(n * 2)); // 2 4 6`,
      },
      {
        id: 'basics-7', title: 'Arrays', duration: '10 min', type: 'theory',
        content: `## Arrays\n\nOrdered, zero-indexed collections that can hold any type.\n\n### Creating & Accessing\n\`const arr = [1, 2, 3];\` — \`arr[0]\` gives \`1\`, \`arr.length\` gives \`3\`\n\n### Mutating Methods (modify original)\n| Method | Action |\n|--------|--------|\n| \`push(x)\` | Add to end |\n| \`pop()\` | Remove from end |\n| \`unshift(x)\` | Add to start |\n| \`shift()\` | Remove from start |\n| \`splice(i,n)\` | Remove/insert anywhere |\n\n### Functional Methods (return new array)\n| Method | Purpose |\n|--------|--------|\n| \`map(fn)\` | Transform each item |\n| \`filter(fn)\` | Keep matching items |\n| \`reduce(fn,init)\` | Accumulate a single value |\n| \`find(fn)\` | First matching item |\n| \`includes(x)\` | Check existence |\n\n### Looping\n- \`for...of\` — iterate values\n- \`forEach\` — iterate with index callback`,
        codeExample: `const nums = [3, 1, 4, 1, 5, 9, 2, 6];\n\n// Mutating\nnums.push(7);    // [..., 6, 7]\nnums.pop();      // removes 7\n\n// map — new array\nconst doubled = nums.map(n => n * 2);\n\n// filter — keep evens\nconst evens = nums.filter(n => n % 2 === 0); // [4,2,6]\n\n// reduce — sum\nconst total = nums.reduce((acc, n) => acc + n, 0);\n\n// find\nconst firstBig = nums.find(n => n > 4); // 5\n\n// Spread to sort non-mutating\nconst sorted = [...nums].sort((a, b) => a - b);\nconsole.log(sorted); // [1,1,2,3,4,5,6,9]`,
      },
      {
        id: 'basics-8', title: 'Objects', duration: '9 min', type: 'theory',
        content: `## Objects\n\nKey-value collections. Keys are strings (or Symbols), values can be anything including functions.\n\n### Creating Objects\n- **Literal**: \`{ key: value }\`\n- **Factory function**: returns a plain object\n- **Class / Constructor**: \`new Person(...)\`\n\n### Properties & Methods\n- Dot notation: \`obj.name\`\n- Bracket notation: \`obj["name"]\` for dynamic keys\n- Method shorthand: \`{ greet() { ... } }\`\n\n### Destructuring\n\`const { name, age = 0 } = user;\` — rename: \`const { name: n } = user\`\n\n### Spread & Rest\n- Merge: \`const merged = { ...a, ...b }\`\n- Rest: \`const { id, ...rest } = obj\`\n\n### Nested Objects\nObjects can contain other objects: \`user.address.city\`\n\n### JSON Basics\n- \`JSON.stringify(obj)\` — object to JSON string\n- \`JSON.parse(str)\` — JSON string to object`,
        codeExample: `const user = {\n  name: "Alice",\n  age: 28,\n  address: { city: "Yangon", country: "MM" },\n  greet() { return \`Hi, I'm \${this.name}\`; },\n};\n\nconsole.log(user.greet());       // "Hi, I'm Alice"\nconsole.log(user.address.city);  // "Yangon"\n\n// Destructuring with rename + default\nconst { name, age, role = "viewer" } = user;\n\n// Dynamic key\nconst field = "score";\nconst data = { [field]: 95 }; // { score: 95 }\n\n// Spread — merge\nconst settings = { theme: "dark" };\nconst updated  = { ...settings, lang: "en" };\n\n// JSON round-trip\nconst json = JSON.stringify(user);\nconst copy = JSON.parse(json);\nconsole.log(copy.name); // "Alice"`,
      },
      {
        id: 'basics-9', title: 'DOM Manipulation', duration: '10 min', type: 'theory',
        content: `## The Document Object Model (DOM)\n\nThe DOM is a **tree representation** of an HTML page. JavaScript can read and modify every node dynamically.\n\n### Selecting Elements\n| Method | Returns |\n|--------|--------|\n| \`getElementById("id")\` | Single element |\n| \`querySelector(".class")\` | First match |\n| \`querySelectorAll("p")\` | NodeList |\n\n### Modifying Content\n- \`element.textContent = "..."\` — safe text\n- \`element.innerHTML = "<b>...</b>"\` — HTML (XSS risk)\n- \`element.setAttribute("href", url)\`\n\n### Styles & Classes\n- \`element.style.color = "red"\`\n- \`element.classList.add("active")\`\n- \`element.classList.toggle("open")\`\n\n### Creating & Removing Elements\n- \`document.createElement("div")\`\n- \`parent.appendChild(child)\`\n- \`element.remove()\``,
        codeExample: `// Select\nconst heading = document.querySelector("h1");\nconst items   = document.querySelectorAll(".item");\n\n// Modify\nheading.textContent = "Hello DOM!";\nheading.style.color = "cyan";\nheading.classList.add("highlight");\n\n// Create & append\nconst card = document.createElement("div");\ncard.className = "card";\ncard.innerHTML = \`<h3>New Card</h3><p>Dynamic!</p>\`;\ndocument.body.appendChild(card);\n\n// Loop NodeList\nitems.forEach((item, i) => {\n  item.textContent = \`Item \${i + 1}\`;\n});\n\n// Remove\ncard.remove();`,
      },
      {
        id: 'basics-10', title: 'Events in JavaScript', duration: '8 min', type: 'theory',
        content: `## Events\n\nEvents let JavaScript respond to **user actions** and browser notifications.\n\n### addEventListener\n\`element.addEventListener(type, handler)\` — always prefer this over inline HTML \`onclick=...\`.\n\n### Common Event Types\n| Category | Events |\n|----------|--------|\n| Mouse | \`click\`, \`dblclick\`, \`mouseover\`, \`mouseout\` |\n| Keyboard | \`keydown\`, \`keyup\` |\n| Form | \`submit\`, \`change\`, \`input\`, \`focus\`, \`blur\` |\n| Window | \`load\`, \`resize\`, \`scroll\` |\n\n### The Event Object\n- \`e.target\` — element that triggered the event\n- \`e.currentTarget\` — element with the listener\n- \`e.preventDefault()\` — stop default behavior\n- \`e.stopPropagation()\` — stop bubbling\n\n### Event Delegation\nAdd ONE listener to a parent, use \`e.target\` to detect which child fired. Efficient for dynamic lists.`,
        codeExample: `const btn = document.querySelector("#btn");\nbtn.addEventListener("click", (e) => {\n  console.log("Clicked:", e.target.id);\n});\n\n// Prevent form submit page reload\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  console.log("Submitted without reload");\n});\n\n// Keyboard shortcuts\ndocument.addEventListener("keydown", (e) => {\n  if (e.key === "Escape") closeModal();\n  if (e.ctrlKey && e.key === "s") saveFile();\n});\n\n// Event delegation — one listener for all <li>\nconst list = document.querySelector("ul");\nlist.addEventListener("click", (e) => {\n  if (e.target.tagName === "LI") {\n    e.target.classList.toggle("done");\n  }\n});`,
      },
      {
        id: 'basics-11', title: 'Modern JavaScript (ES6+)', duration: '10 min', type: 'theory',
        content: `## Modern JavaScript (ES6+)\n\nES6 (2015) and beyond introduced powerful syntax improvements.\n\n### Template Literals\nBacktick strings with embedded expressions: \`Hello \${name}!\` — support multi-line text naturally.\n\n### Destructuring\n- Array: \`const [a, b] = [1, 2];\`\n- Object: \`const { x, y } = point;\`\n- With defaults: \`const { role = "viewer" } = user;\`\n\n### Spread Operator \`...\`\n- Copy/merge arrays: \`[...a, ...b]\`\n- Copy/merge objects: \`{ ...obj1, ...obj2 }\`\n- Pass array as function args: \`Math.max(...nums)\`\n\n### Rest Parameters \`...\`\nCollect remaining arguments: \`function(a, b, ...rest)\`\n\n### ES Modules\n- \`export const x = 1;\` / \`export default fn\`\n- \`import { x } from './module'\`\n\n### Optional Chaining \`?.\`\n\`user?.address?.city\` — returns \`undefined\` instead of throwing if any link is null/undefined.\n\n### Nullish Coalescing \`??\`\n\`value ?? "default"\` — uses default only if value is \`null\` or \`undefined\`.`,
        codeExample: `// Template literals\nconst user = { name: "Alice", score: 95 };\nconsole.log(\`\${user.name} scored \${user.score}%\`);\n\n// Destructuring\nconst [first, , third] = [10, 20, 30]; // skip 20\nconst { name, score: pts = 0 } = user; // rename + default\n\n// Spread\nconst a = [1, 2], b = [3, 4];\nconst all = [...a, ...b]; // [1,2,3,4]\nconst theme = { ...{ color: "blue" }, size: 14 };\n\n// Rest\nfunction log(level, ...msgs) {\n  msgs.forEach(m => console.log(\`[\${level}]\`, m));\n}\n\n// Optional chaining + nullish coalescing\nconst city = user?.address?.city ?? "Unknown";\nconsole.log(city); // "Unknown" (no error)`,
      },
      {
        id: 'basics-12', title: 'Asynchronous JavaScript', duration: '12 min', type: 'theory',
        content: `## Asynchronous JavaScript\n\nJS is **single-threaded** but handles async operations through the Event Loop without blocking.\n\n### Sync vs Async\n- **Sync** — code runs line by line; each line waits for the previous\n- **Async** — operations start; JS continues and comes back when the result is ready\n\n### Callbacks (old pattern)\nPass a function to run when async work completes. Deeply nested callbacks create **callback hell**.\n\n### Promises\nAn object representing a future value.  \nStates: **pending → fulfilled / rejected**\n\n### async / await (modern)\nMakes async code read like synchronous code.\n- \`async function\` always returns a Promise\n- \`await\` pauses execution until the Promise settles\n- Use \`try/catch\` for error handling\n\n### Fetch API\nBuilt-in browser API for HTTP requests — returns a Promise.`,
        codeExample: `// setTimeout callback\nsetTimeout(() => console.log("After 1s"), 1000);\n\n// Promise chain\nfetch("https://jsonplaceholder.typicode.com/posts/1")\n  .then(res => res.json())\n  .then(post => console.log(post.title))\n  .catch(err => console.error(err));\n\n// async / await — cleaner syntax\nasync function loadPost(id) {\n  try {\n    const res = await fetch(\n      \`https://jsonplaceholder.typicode.com/posts/\${id}\`\n    );\n    if (!res.ok) throw new Error("Not found");\n    const post = await res.json();\n    return post.title;\n  } catch (err) {\n    return "Error: " + err.message;\n  }\n}\n\n// Parallel with Promise.all\nasync function loadMany() {\n  const [a, b] = await Promise.all([loadPost(1), loadPost(2)]);\n  console.log(a, b);\n}`,
      },
      {
        id: 'basics-13', title: 'Error Handling', duration: '7 min', type: 'theory',
        content: `## Error Handling\n\nHandle runtime errors gracefully so your app doesn't crash unexpectedly.\n\n### try / catch / finally\n- **try** — code that might throw\n- **catch(err)** — handle the error\n- **finally** — always runs (cleanup code)\n\n### Throwing Errors\n- \`throw new Error("message")\` — generic\n- \`throw new TypeError("...")\` — wrong type\n- \`throw new RangeError("...")\` — value out of range\n\n### Error Object Properties\n- \`err.message\` — human-readable description\n- \`err.name\` — error type ("TypeError", "RangeError"…)\n- \`err.stack\` — full stack trace\n\n### Debugging Techniques\n- \`console.log\` / \`console.error\` / \`console.table\`\n- \`console.time\` / \`console.timeEnd\` — performance measurement\n- Chrome DevTools → **Sources** → set breakpoints visually\n- \`debugger;\` statement — pauses execution in DevTools`,
        codeExample: `function divide(a, b) {\n  if (b === 0) throw new Error("Division by zero");\n  return a / b;\n}\n\ntry {\n  console.log(divide(10, 2)); // 5\n  console.log(divide(10, 0)); // throws!\n} catch (err) {\n  console.error(err.name + ":", err.message);\n  // Error: Division by zero\n} finally {\n  console.log("Cleanup — always runs");\n}\n\n// Custom validation\nfunction createUser(name) {\n  if (typeof name !== "string") throw new TypeError("Name must be a string");\n  if (name.length < 2)          throw new RangeError("Name too short");\n  return { name, id: Date.now() };\n}\n\n// Async error handling\nasync function load(url) {\n  try {\n    const res = await fetch(url);\n    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n    return await res.json();\n  } catch (err) {\n    console.error("Fetch failed:", err.message);\n    return null;\n  }\n}`,
      },
      {
        id: 'basics-14', title: 'JavaScript and APIs', duration: '8 min', type: 'theory',
        content: `## JavaScript and APIs\n\n### What is an API?\nAn **Application Programming Interface** is a contract that lets two systems communicate. REST APIs use HTTP to exchange JSON data.\n\n### REST API Methods\n| Method | Action |\n|--------|--------|\n| GET | Read data |\n| POST | Create new record |\n| PUT / PATCH | Update record |\n| DELETE | Remove record |\n\n**HTTP Status Codes**: \`200\` OK · \`201\` Created · \`400\` Bad Request · \`401\` Unauthorized · \`404\` Not Found · \`500\` Server Error\n\n### Making Requests with Fetch\n1. Call \`fetch(url, options)\`\n2. Await the Response object\n3. Check \`res.ok\` before parsing\n4. Parse with \`await res.json()\`\n\n### Working with JSON\n- Receiving: \`await res.json()\` parses the body\n- Sending: \`JSON.stringify(data)\` for the request body\n\n### Google Sheets as an API\nPublish a Sheet and access rows as JSON via the Sheets API v4 — no backend required.`,
        codeExample: `// GET request\nasync function getUsers() {\n  const res = await fetch(\n    "https://jsonplaceholder.typicode.com/users"\n  );\n  const users = await res.json();\n  return users.map(u => u.name);\n}\n\n// POST request\nasync function createPost(title, body) {\n  const res = await fetch(\n    "https://jsonplaceholder.typicode.com/posts",\n    {\n      method: "POST",\n      headers: { "Content-Type": "application/json" },\n      body: JSON.stringify({ title, body, userId: 1 }),\n    }\n  );\n  return await res.json(); // { id: 101, title, ... }\n}\n\n// Always check res.ok\nasync function safeFetch(url) {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return res.json();\n}`,
      },
      {
        id: 'basics-15', title: 'Mini Projects', duration: '15 min', type: 'exercise',
        content: `## Mini Projects\n\nApply what you've learned in small, focused real-world projects.\n\n### Project Ideas\n1. **To-Do List App** — add, complete, delete tasks; persist with localStorage\n2. **Calculator** — arithmetic with a clean button UI\n3. **Weather API App** — fetch weather data by city name using a public API\n4. **Form Validation** — validate email, password, required fields in real-time\n5. **Dynamic UI** — render cards/lists from a data array\n\n### Key Concepts Used\n- DOM manipulation — create, update, remove elements\n- Event listeners — click, input, submit events\n- fetch + async/await — live API calls\n- localStorage — persist data across sessions\n- Array methods — map, filter, find\n\n### Build Tips\n1. Start with the HTML structure first\n2. Add CSS for basic layout\n3. Wire up JS in small, testable increments\n4. Test each feature before moving on`,
        exercise: {
          prompt: 'Build a `TodoManager` class with `add(text)`, `complete(id)`, `remove(id)`, and `getActive()` methods. Store todos internally as `{id, text, done}` objects with auto-incrementing IDs.',
          starterCode: `class TodoManager {\n  constructor() {\n    this.todos = [];\n    this._nextId = 1;\n  }\n\n  add(text) {\n    // Add a todo with auto-incrementing id, text, done: false\n  }\n\n  complete(id) {\n    // Mark matching todo as done: true\n  }\n\n  remove(id) {\n    // Remove todo with matching id\n  }\n\n  getActive() {\n    // Return todos where done === false\n  }\n}\n\n// Test:\nconst tm = new TodoManager();\ntm.add("Buy groceries");\ntm.add("Read JS book");\ntm.complete(1);\nconsole.log(tm.getActive());\n// [{id:2, text:"Read JS book", done:false}]`,
          solution: `class TodoManager {\n  constructor() {\n    this.todos = [];\n    this._nextId = 1;\n  }\n\n  add(text) {\n    this.todos.push({ id: this._nextId++, text, done: false });\n  }\n\n  complete(id) {\n    const todo = this.todos.find(t => t.id === id);\n    if (todo) todo.done = true;\n  }\n\n  remove(id) {\n    this.todos = this.todos.filter(t => t.id !== id);\n  }\n\n  getActive() {\n    return this.todos.filter(t => !t.done);\n  }\n}\n\nconst tm = new TodoManager();\ntm.add("Buy groceries");\ntm.add("Read JS book");\ntm.complete(1);\nconsole.log(tm.getActive());`,
        },
      },
      {
        id: 'basics-16', title: 'Final Project', duration: '20 min', type: 'exercise',
        content: `## Final Project\n\nCombine everything you've learned to build a complete web application.\n\n### Project: API Dashboard\nBuild a mini dashboard that:\n1. **Fetches** posts from a public API\n2. **Displays** them as cards (title + body)\n3. **Filters** by search term in real-time\n4. **Shows** loading and error states\n5. **Persists** a favorites list in localStorage\n\n### Skills Demonstrated\n- async / await + Fetch API\n- DOM manipulation — dynamic card creation\n- Event listeners — search input\n- Error handling — try/catch\n- localStorage — favorites\n- Array methods — filter, map\n\n### Alternative Project Ideas\n- **Task Manager** — full CRUD with categories and due dates\n- **Notes App** — write, edit, delete notes with localStorage\n- **Small E-commerce Front-end** — product grid, cart, checkout form`,
        exercise: {
          prompt: 'Write `fetchAndRender(searchTerm)` that: (1) fetches the first 10 posts from jsonplaceholder.typicode.com/posts?_limit=10, (2) filters by searchTerm in the title (case-insensitive), (3) returns `[{id, title}]`. Return `[]` on any error.',
          starterCode: `async function fetchAndRender(searchTerm = "") {\n  // 1. Fetch posts (limit 10)\n  // 2. Filter by searchTerm in title (case-insensitive)\n  // 3. Return [{id, title}] array\n  // 4. Return [] on any error\n}\n\n// Test:\nfetchAndRender("qui").then(posts => {\n  console.log(posts.length);\n  console.log(posts[0]?.title);\n});`,
          solution: `async function fetchAndRender(searchTerm = "") {\n  try {\n    const res = await fetch(\n      "https://jsonplaceholder.typicode.com/posts?_limit=10"\n    );\n    if (!res.ok) throw new Error("Fetch failed");\n    const posts = await res.json();\n    return posts\n      .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))\n      .map(p => ({ id: p.id, title: p.title }));\n  } catch {\n    return [];\n  }\n}\n\nfetchAndRender("qui").then(posts => {\n  console.log(posts.length);\n  console.log(posts[0]?.title);\n});`,
        },
      },
    ],
  },

  /* ── Control Flow ────────────────────── */
  {
    id: 'js-control', section: 'javascript',
    emoji: '🔀', label: 'Control Flow',
    desc: 'Conditionals, loops and switch statements to control program execution',
    color: '#FF6B35', colorBg: 'rgba(255,107,53,0.1)', colorBorder: 'rgba(255,107,53,0.25)',
    icon: 'pi-sitemap', tags: ['if/else', 'Switch', 'for/while', 'Ternary'],
    available: true,
    lessons: [
      {
        id: 'cf-1', title: 'If / Else & Switch', duration: '7 min', type: 'theory',
        content: `## Conditional Statements\n\n### if / else if / else\nThe most fundamental control structure. Executes code based on whether a condition is truthy or falsy.\n\n### Ternary Operator\nA compact one-liner: \`condition ? valueIfTrue : valueIfFalse\`\n\n### Switch Statement\nUseful when comparing one value against many possibilities.\n\n### Truthy & Falsy Values\n**Falsy**: \`false\`, \`0\`, \`""\`, \`null\`, \`undefined\`, \`NaN\`\n\n**Truthy**: Everything else, including \`[]\`, \`{}\`, \`"0"\``,
        codeExample: `// if / else\nlet score = 75;\nif (score >= 90) {\n  console.log("A grade");\n} else if (score >= 75) {\n  console.log("B grade"); // ← runs\n} else {\n  console.log("Below B");\n}\n\n// Ternary\nconst status = score >= 60 ? "Pass" : "Fail";\n\n// Switch\nlet day = "Monday";\nswitch (day) {\n  case "Monday":\n  case "Tuesday":\n    console.log("Weekday"); break;\n  case "Saturday":\n    console.log("Weekend"); break;\n  default:\n    console.log("Midweek");\n}`,
      },
      {
        id: 'cf-2', title: 'Loops', duration: '8 min', type: 'theory',
        content: `## JavaScript Loops\n\n### for loop\nClassic iteration with initializer, condition and increment.\n\n### while loop\nRuns while a condition is true. Careful of infinite loops!\n\n### for...of (ES6+)\nIterate over **iterable** values — arrays, strings, Maps, Sets.\n\n### for...in\nIterate over **enumerable property keys** of an object.\n\n### Array methods (preferred)\n- \`forEach\` — iterate\n- \`map\` — transform\n- \`filter\` — select\n- \`reduce\` — accumulate`,
        codeExample: `// for loop\nfor (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}\n\n// for...of (arrays)\nconst fruits = ["apple", "banana", "cherry"];\nfor (const fruit of fruits) {\n  console.log(fruit);\n}\n\n// Array methods (modern)\nconst doubled = [1,2,3].map(n => n * 2);      // [2,4,6]\nconst evens   = [1,2,3,4].filter(n => n%2===0); // [2,4]\nconst sum     = [1,2,3].reduce((a,n) => a+n,0); // 6`,
      },
      {
        id: 'cf-3', title: 'Control Flow Quiz', duration: '5 min', type: 'quiz',
        content: 'Test your understanding of conditionals and loops.',
        quiz: [
          { question: 'Which value is TRUTHY in JavaScript?', options: ['0', '""', '[]', 'null'], answer: 2 },
          { question: 'What does `for...of` iterate over?', options: ['Object keys', 'Iterable values', 'Object entries', 'Prototype chain'], answer: 1 },
          { question: 'Output of: `console.log(1 == "1")`?', options: ['false', 'TypeError', 'true', 'undefined'], answer: 2 },
        ],
      },
    ],
  },

  /* ── Functions ───────────────────────── */
  {
    id: 'js-functions', section: 'javascript',
    emoji: '📦', label: 'Functions',
    desc: 'Declarations, expressions, arrow functions, closures and higher-order patterns',
    color: '#A855F7', colorBg: 'rgba(168,85,247,0.1)', colorBorder: 'rgba(168,85,247,0.25)',
    icon: 'pi-box', tags: ['Arrow Functions', 'Closures', 'HOF', 'Default Params'],
    available: true,
    lessons: [
      {
        id: 'fn-1', title: 'Function Basics', duration: '8 min', type: 'theory',
        content: `## Functions in JavaScript\n\nFunctions are **first-class citizens** — stored in variables, passed as arguments, returned from other functions.\n\n### Function Declaration\nHoisted — can be called before defined.\n\n### Arrow Functions (ES6+)\nConcise syntax. Does **not** have its own \`this\` binding.\n\n### Default Parameters\nProvide fallback values when arguments are not passed.\n\n### Rest Parameters\n\`...rest\` collects remaining arguments into an array.`,
        codeExample: `// Declaration (hoisted)\nfunction greet(name) {\n  return \`Hello, \${name}!\`;\n}\n\n// Arrow Function\nconst cube = x => x ** 3;\nconst add  = (a, b) => a + b;\n\n// Default Parameters\nfunction createUser(name, role = "viewer") {\n  return { name, role };\n}\nconsole.log(createUser("Alice")); // {name:"Alice",role:"viewer"}\n\n// Rest Parameters\nfunction sum(...nums) {\n  return nums.reduce((acc, n) => acc + n, 0);\n}\nconsole.log(sum(1, 2, 3, 4)); // 10`,
      },
      {
        id: 'fn-2', title: 'Closures & Scope', duration: '10 min', type: 'theory',
        content: `## Scope & Closures\n\n### Lexical Scope\nA function's scope is determined by where it's **defined**, not called.\n\n### Closure\nAn inner function **retains access** to its outer function's variables even after the outer function returns.\n\n### Why closures matter\n- **Data privacy** — private variables\n- **Factory functions** — generate customized functions\n- **Memoization** — cache results\n- **Event handlers** — preserve state`,
        codeExample: `// Counter factory (closure)\nfunction makeCounter(start = 0) {\n  let count = start; // private!\n\n  return {\n    increment() { return ++count; },\n    decrement() { return --count; },\n    value()     { return count;  },\n  };\n}\n\nconst counter = makeCounter(10);\nconsole.log(counter.increment()); // 11\nconsole.log(counter.increment()); // 12\nconsole.log(counter.value());     // 12\n// count is not directly accessible outside`,
      },
      {
        id: 'fn-3', title: 'Higher-Order Functions', duration: '9 min', type: 'exercise',
        content: `## Higher-Order Functions\n\nA **higher-order function** either:\n1. Takes a function as argument\n2. Returns a function as result\n\n### Built-in HOFs\n- \`Array.map()\` — transform each element\n- \`Array.filter()\` — keep matching elements\n- \`Array.reduce()\` — accumulate a value\n- \`Array.find()\` — find first match\n- \`Array.every()\` / \`Array.some()\` — test conditions`,
        codeExample: `const prices = [10, 20, 30];\n\n// map\nconst withTax = prices.map(p => p * 1.1); // [11,22,33]\n\n// filter\nconst users = [\n  { name: "Alice", active: true  },\n  { name: "Bob",   active: false },\n];\nconst active = users.filter(u => u.active); // 1 user\n\n// reduce\nconst total = prices.reduce((s, p) => s + p, 0); // 60\n\n// Chaining\nconst result = [1,2,3,4,5,6]\n  .filter(n => n % 2 === 0) // [2,4,6]\n  .map(n => n ** 2)          // [4,16,36]\n  .reduce((a, b) => a + b); // 56`,
        exercise: {
          prompt: 'Given products with `name` and `price`, return the total price of only products costing more than $20.',
          starterCode: `const products = [\n  { name: "Pen",    price: 5   },\n  { name: "Book",   price: 25  },\n  { name: "Laptop", price: 999 },\n  { name: "Eraser", price: 2   },\n  { name: "Tablet", price: 150 },\n];\n\n// Use .filter() and .reduce()\nconst total = // your code here\n\nconsole.log(total); // Expected: 1174`,
          solution: `const products = [\n  { name: "Pen",    price: 5   },\n  { name: "Book",   price: 25  },\n  { name: "Laptop", price: 999 },\n  { name: "Eraser", price: 2   },\n  { name: "Tablet", price: 150 },\n];\n\nconst total = products\n  .filter(p => p.price > 20)\n  .reduce((sum, p) => sum + p.price, 0);\n\nconsole.log(total); // 1174`,
        },
      },
    ],
  },

  /* ── Arrays & Objects ────────────────── */
  {
    id: 'js-arrays', section: 'javascript',
    emoji: '🗂️', label: 'Arrays & Objects',
    desc: 'Destructuring, spread/rest, object shorthand and powerful array methods',
    color: '#00E5A0', colorBg: 'rgba(0,229,160,0.1)', colorBorder: 'rgba(0,229,160,0.25)',
    icon: 'pi-th-large', tags: ['Destructuring', 'Spread', 'Array Methods', 'Optional Chaining'],
    available: true,
    lessons: [
      {
        id: 'ao-1', title: 'Array Methods Deep Dive', duration: '10 min', type: 'theory',
        content: `## Array Methods\n\n### Mutating (change the original)\n- \`push\` / \`pop\` — end\n- \`unshift\` / \`shift\` — start\n- \`splice\` — anywhere\n- \`sort\` / \`reverse\`\n\n### Non-mutating (return new arrays)\n- \`slice\` — extract portion\n- \`concat\` — combine\n- \`flat\` / \`flatMap\` — flatten\n- \`map\`, \`filter\`, \`reduce\`\n- \`find\`, \`findIndex\`\n- \`includes\`, \`indexOf\``,
        codeExample: `const arr = [3,1,4,1,5,9,2,6];\n\n// Searching\nconsole.log(arr.includes(5));       // true\nconsole.log(arr.find(n => n > 4));  // 5\n\n// Slicing (non-mutating)\nconsole.log(arr.slice(2,5)); // [4,1,5]\n\n// Sort — provide comparator for numbers!\nconst sorted = [...arr].sort((a,b) => a-b);\nconsole.log(sorted); // [1,1,2,3,4,5,6,9]\n\n// FlatMap\nconst sentences = ["Hello World", "JS is cool"];\nconst words = sentences.flatMap(s => s.split(" "));\nconsole.log(words); // ["Hello","World","JS","is","cool"]`,
      },
      {
        id: 'ao-2', title: 'Objects & Destructuring', duration: '9 min', type: 'theory',
        content: `## Objects\n\nObjects are **key-value stores**. Keys are strings (or Symbols), values can be anything.\n\n### Shorthand (ES6)\n\`{ name }\` instead of \`{ name: name }\`\n\n### Destructuring\nUnpack values from arrays or objects into distinct variables.\n\n### Spread & Rest\n- **Spread** \`{...obj}\` — shallow copy / merge\n- **Rest** \`{key, ...rest}\` — collect remaining\n\n### Optional Chaining \`?.\`\nSafely access deeply nested properties.\n\n### Nullish Coalescing \`??\`\nReturn right-hand only if left is \`null\`/\`undefined\`.`,
        codeExample: `// Shorthand\nconst x = 10, y = 20;\nconst point = { x, y }; // {x:10,y:20}\n\n// Object destructuring\nconst { x: px, y: py, z = 0 } = point;\nconsole.log(px, py, z); // 10 20 0\n\n// Spread — merge\nconst defaults = { theme:"dark", lang:"en" };\nconst overrides = { lang:"mm", size:14 };\nconst config = { ...defaults, ...overrides };\nconsole.log(config); // {theme:"dark",lang:"mm",size:14}\n\n// Optional chaining\nconst user = { profile: { avatar: "img.png" } };\nconsole.log(user?.address?.city ?? "N/A"); // "N/A"`,
      },
    ],
  },

  /* ── Async JavaScript ────────────────── */
  {
    id: 'js-async', section: 'javascript',
    emoji: '⚡', label: 'Async JavaScript',
    desc: 'Event loop, Promises, async/await and the fetch API explained clearly',
    color: '#00D2FF', colorBg: 'rgba(0,210,255,0.1)', colorBorder: 'rgba(0,210,255,0.25)',
    icon: 'pi-sync', tags: ['Promises', 'async/await', 'fetch', 'Event Loop'],
    available: true,
    lessons: [
      {
        id: 'async-1', title: 'The Event Loop', duration: '8 min', type: 'theory',
        content: `## How JavaScript Handles Async\n\nJavaScript is **single-threaded** yet handles async without blocking through the Event Loop.\n\n### Components\n1. **Call Stack** — where code executes (LIFO)\n2. **Web APIs** — browser: \`setTimeout\`, \`fetch\`, DOM events\n3. **Callback Queue** (macro-task) — completed callbacks wait here\n4. **Microtask Queue** — Promise callbacks, higher priority\n5. **Event Loop** — moves tasks to stack when stack is empty\n\n### Execution Order\n1. Synchronous code first\n2. Microtasks (Promises) next\n3. Macro-tasks (setTimeout) last`,
        codeExample: `console.log("1 - Start");\n\nsetTimeout(() => console.log("4 - setTimeout"), 0);\n\nPromise.resolve()\n  .then(() => console.log("2 - Promise microtask"))\n  .then(() => console.log("3 - Chained microtask"));\n\nconsole.log("1.5 - End of sync");\n\n// Output:\n// 1 - Start\n// 1.5 - End of sync\n// 2 - Promise microtask\n// 3 - Chained microtask\n// 4 - setTimeout`,
      },
      {
        id: 'async-2', title: 'Promises', duration: '10 min', type: 'theory',
        content: `## Promises\n\nA \`Promise\` represents a value that may be available **now, later, or never**.\n\n### States\n- **Pending** — initial\n- **Fulfilled** — resolved with a value\n- **Rejected** — rejected with a reason\n\n### Methods\n- \`.then()\` — handle result\n- \`.catch()\` — handle error\n- \`.finally()\` — always runs\n\n### Static Helpers\n- \`Promise.all()\` — wait for ALL\n- \`Promise.allSettled()\` — wait regardless\n- \`Promise.race()\` — first wins\n- \`Promise.any()\` — first fulfilled wins`,
        codeExample: `function fetchUser(id) {\n  return new Promise((resolve, reject) => {\n    if (id <= 0) reject(new Error("Invalid ID"));\n    else resolve({ id, name: "Alice" });\n  });\n}\n\n// Chaining\nfetchUser(1)\n  .then(user => {\n    console.log(user.name); // "Alice"\n    return user.id * 2;\n  })\n  .then(n => console.log(n)) // 2\n  .catch(err => console.error(err))\n  .finally(() => console.log("Done"));\n\n// Promise.all — parallel\nPromise.all([fetchUser(1), fetchUser(2)])\n  .then(users => console.log(users.length)); // 2`,
      },
      {
        id: 'async-3', title: 'async / await', duration: '10 min', type: 'exercise',
        content: `## async / await\n\nSyntactic sugar over Promises — async code that reads like sync.\n\n### Rules\n- A function marked \`async\` **always returns a Promise**\n- \`await\` pauses inside async until the Promise settles\n- \`await\` only works inside \`async\` functions\n\n### Error Handling\nUse \`try/catch\` for synchronous-looking error handling.\n\n### Parallel\nDon't \`await\` sequentially when independent — use \`Promise.all\`.`,
        codeExample: `async function loadUser(id) {\n  try {\n    const res = await fetch(\`/api/users/\${id}\`);\n    if (!res.ok) throw new Error("Not found");\n    return await res.json();\n  } catch (err) {\n    console.error("Failed:", err.message);\n    return null;\n  }\n}\n\n// Sequential (slow)\nasync function slow() {\n  const a = await loadUser(1); // wait...\n  const b = await loadUser(2); // then wait...\n}\n\n// Parallel (fast)\nasync function fast() {\n  const [a, b] = await Promise.all([\n    loadUser(1), loadUser(2),\n  ]);\n}`,
        exercise: {
          prompt: 'Write `getPostTitle(id)` that fetches from jsonplaceholder.typicode.com/posts/{id} and returns the title. Return "Error loading post" on failure.',
          starterCode: `async function getPostTitle(id) {\n  // Your code here\n}\n\ngetPostTitle(1).then(t => console.log(t));`,
          solution: `async function getPostTitle(id) {\n  try {\n    const res = await fetch(\`https://jsonplaceholder.typicode.com/posts/\${id}\`);\n    if (!res.ok) throw new Error();\n    const post = await res.json();\n    return post.title;\n  } catch {\n    return "Error loading post";\n  }\n}\n\ngetPostTitle(1).then(t => console.log(t));`,
        },
      },
    ],
  },

  /* ── DOM & Events ────────────────────── */
  {
    id: 'js-dom', section: 'javascript',
    emoji: '🌐', label: 'DOM & Events',
    desc: 'Selecting elements, manipulating content, and handling user events',
    color: '#FF3CAC', colorBg: 'rgba(255,60,172,0.1)', colorBorder: 'rgba(255,60,172,0.25)',
    icon: 'pi-globe', tags: ['querySelector', 'addEventListener', 'Event Delegation', 'DOM Manipulation'],
    available: true,
    lessons: [
      {
        id: 'dom-1', title: 'DOM Manipulation', duration: '9 min', type: 'theory',
        content: `## The Document Object Model\n\nThe DOM is a **tree-like representation** of an HTML document. JavaScript can read and modify it dynamically.\n\n### Selecting Elements\n| Method | Returns |\n|--------|--------|\n| \`getElementById\` | Single element |\n| \`querySelector\` | First match |\n| \`querySelectorAll\` | NodeList |\n\n### Modifying\n- \`textContent\` — safe text\n- \`innerHTML\` — HTML string ⚠️ XSS risk\n- \`style.property\` — inline CSS\n- \`classList.add/remove/toggle\` — CSS classes\n- \`setAttribute\` — HTML attributes`,
        codeExample: `// Select\nconst title = document.querySelector("h1");\nconst btns  = document.querySelectorAll(".btn");\n\n// Modify\ntitle.textContent = "New Title";\ntitle.style.color = "cyan";\ntitle.classList.add("highlighted");\n\n// Create & append\nconst card = document.createElement("div");\ncard.className = "card";\ncard.innerHTML = \`<h2>Dynamic</h2><p>JS made this!</p>\`;\ndocument.body.appendChild(card);\n\n// Remove\ncard.remove();`,
      },
      {
        id: 'dom-2', title: 'Event Handling', duration: '8 min', type: 'theory',
        content: `## Events\n\nEvents respond to **user actions** and browser notifications.\n\n### addEventListener\nThe modern way — avoid inline HTML event attributes.\n\n### Event Object\n- \`e.target\` — element that triggered the event\n- \`e.currentTarget\` — element with the listener\n- \`e.preventDefault()\` — stop default behavior\n- \`e.stopPropagation()\` — stop bubbling\n\n### Event Delegation\nAdd ONE listener to a parent and use \`e.target\` to detect which child was clicked. Efficient for dynamic lists.`,
        codeExample: `const btn = document.querySelector("#myBtn");\nbtn.addEventListener("click", (e) => {\n  console.log("Clicked!", e.target);\n});\n\n// Prevent default\nlink.addEventListener("click", (e) => {\n  e.preventDefault(); // no navigation\n});\n\n// Event delegation\nconst list = document.querySelector("ul");\nlist.addEventListener("click", (e) => {\n  if (e.target.tagName === "LI") {\n    e.target.classList.toggle("selected");\n  }\n});`,
      },
    ],
  },

  /* ── ES6+ Modern JS ──────────────────── */
  {
    id: 'js-es6', section: 'javascript',
    emoji: '✨', label: 'ES6+ Modern JS',
    desc: 'Classes, ES modules, iterators, generators and the latest JS syntax',
    color: '#784BA0', colorBg: 'rgba(120,75,160,0.1)', colorBorder: 'rgba(120,75,160,0.25)',
    icon: 'pi-sparkles', tags: ['Classes', 'Modules', 'import/export', 'Private Fields'],
    available: true,
    lessons: [
      {
        id: 'es6-1', title: 'Classes & OOP', duration: '10 min', type: 'theory',
        content: `## Classes in JavaScript\n\nES6 classes provide cleaner syntax for prototype-based inheritance. Under the hood they're still prototypes.\n\n### Features\n- \`constructor\` — initialization\n- Instance & **static** methods\n- **Getters / Setters** — computed properties\n- \`extends\` + \`super\` — inheritance\n\n### Private Fields (ES2022)\nPrefix with \`#\` for truly private: \`#balance\``,
        codeExample: `class BankAccount {\n  #balance;\n\n  constructor(owner, initial = 0) {\n    this.owner = owner;\n    this.#balance = initial;\n  }\n\n  deposit(amount) {\n    this.#balance += amount;\n    return this; // chainable\n  }\n\n  get balance() { return this.#balance; }\n\n  static create(owner) {\n    return new BankAccount(owner);\n  }\n}\n\nconst acc = BankAccount.create("Alice");\nacc.deposit(1000).deposit(500);\nconsole.log(acc.balance); // 1500`,
      },
      {
        id: 'es6-2', title: 'Modules (import / export)', duration: '7 min', type: 'theory',
        content: `## ES Modules\n\nModules split code into files and explicitly share what's needed.\n\n### Exporting\n- **Named** — multiple exports per file\n- **Default** — one primary export per file\n\n### Importing\n- \`import { name } from './module'\` — named\n- \`import Default from './module'\` — default\n- \`import * as ns from './module'\` — namespace\n- \`import('./module')\` — dynamic (lazy)\n\n### Benefits\n- **Encapsulation** — private details stay private\n- **Tree-shaking** — bundlers remove unused code`,
        codeExample: `// math.js\nexport const PI = 3.14159;\nexport const add = (a,b) => a+b;\n\n// user.js\nexport default class User {\n  constructor(name) { this.name = name; }\n}\n\n// main.js\nimport User from './user.js';\nimport { PI, add } from './math.js';\nimport * as Math from './math.js';\n\nconsole.log(PI);             // 3.14159\nconsole.log(add(2, 3));      // 5\nconsole.log(Math.PI);        // 3.14159\n\n// Dynamic import\nasync function load() {\n  const { heavy } = await import('./heavy.js');\n  heavy();\n}`,
      },
    ],
  },

  /* ── Coming Soon cards ───────────────── */
  {
    id: 'ts-coming', section: 'coming-soon',
    emoji: '🔷', label: 'TypeScript',
    desc: 'Static types, interfaces, generics and advanced type patterns for large-scale JS apps',
    color: '#3B82F6', colorBg: 'rgba(59,130,246,0.08)', colorBorder: 'rgba(59,130,246,0.15)',
    icon: 'pi-code', tags: ['Types', 'Interfaces', 'Generics', 'Type Guards'],
    available: false,
    lessons: [],
  },
  {
    id: 'react-coming', section: 'coming-soon',
    emoji: '⚛️', label: 'React',
    desc: 'Components, hooks, state management, context and performance optimization patterns',
    color: '#61DAFB', colorBg: 'rgba(97,218,251,0.08)', colorBorder: 'rgba(97,218,251,0.15)',
    icon: 'pi-cog', tags: ['Hooks', 'State', 'Context', 'Performance'],
    available: false,
    lessons: [],
  },
  {
    id: 'node-coming', section: 'coming-soon',
    emoji: '🟩', label: 'Node.js',
    desc: 'Server-side JavaScript — modules, file system, HTTP servers, Express and REST APIs',
    color: '#68A063', colorBg: 'rgba(104,160,99,0.08)', colorBorder: 'rgba(104,160,99,0.15)',
    icon: 'pi-server', tags: ['Node', 'Express', 'REST API', 'File System'],
    available: false,
    lessons: [],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   Lightweight Markdown renderer (mirrors DataHub's minimal inline rendering)
───────────────────────────────────────────────────────────────────────────── */
function MarkdownContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const els: React.ReactNode[] = [];
  let i = 0;

  const inline = (text: string): React.ReactNode[] =>
    text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((p, j) => {
      if (p.startsWith('`') && p.endsWith('`'))
        return <code key={j} style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 6px', borderRadius: '5px', fontSize: '12px', fontFamily: 'monospace', color: '#F7DF1E' }}>{p.slice(1, -1)}</code>;
      if (p.startsWith('**') && p.endsWith('**'))
        return <strong key={j} style={{ color: '#fff', fontWeight: 700 }}>{p.slice(2, -2)}</strong>;
      return p;
    });

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('## ')) {
      els.push(<h2 key={i} style={{ color: '#fff', fontSize: '15px', fontWeight: 800, margin: '0 0 10px', borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: '8px', marginTop: els.length ? '20px' : 0 }}>{line.slice(3)}</h2>);
    } else if (line.startsWith('### ')) {
      els.push(<h3 key={i} style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12.5px', fontWeight: 700, margin: '14px 0 6px' }}>{line.slice(4)}</h3>);
    } else if (line.startsWith('| ')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!lines[i].startsWith('|---')) rows.push(lines[i].split('|').filter(Boolean).map(c => c.trim()));
        i++;
      }
      els.push(
        <div key={`t${i}`} style={{ overflowX: 'auto', margin: '8px 0 12px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead><tr>{rows[0]?.map((h, hi) => <th key={hi} style={{ padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)', fontWeight: 700 }}>{h}</th>)}</tr></thead>
            <tbody>{rows.slice(1).map((row, ri) => <tr key={ri} style={{ background: ri % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>{row.map((cell, ci) => <td key={ci} style={{ padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>{inline(cell)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      continue;
    } else if (line.startsWith('- ')) {
      els.push(<li key={i} style={{ color: 'rgba(255,255,255,0.55)', fontSize: '13px', lineHeight: 1.7, marginLeft: '16px', listStyleType: 'disc' }}>{inline(line.slice(2))}</li>);
    } else if (line.trim()) {
      els.push(<p key={i} style={{ color: 'rgba(255,255,255,0.55)', fontSize: '13px', lineHeight: 1.75, margin: '0 0 6px' }}>{inline(line)}</p>);
    }
    i++;
  }
  return <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>{els}</div>;
}

/* ─────────────────────────────────────────────────────────────────────────────
   Lesson Panel  (analogous to CountriesPanel / CurrenciesPanel)
───────────────────────────────────────────────────────────────────────────── */
const LessonPanel: React.FC<{ mod: TrainingModule; progress: Record<string, boolean>; onProgress: (id: string) => void }> = ({
  mod, progress, onProgress,
}) => {
  const [activeLessonId, setActiveLessonId] = useState(mod.lessons[0]?.id ?? '');
  const [activeTab, setActiveTab]           = useState<'content' | 'code' | 'exercise' | 'quiz'>('content');
  const [userCode, setUserCode]             = useState('');
  const [showSolution, setShowSolution]     = useState(false);
  const [quizAnswers, setQuizAnswers]       = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted]   = useState(false);
  const [logs, setLogs]                     = useState<string[]>([]);
  const [running, setRunning]               = useState(false);
  const [typeFilter, setTypeFilter]         = useState<'all' | 'theory' | 'exercise' | 'quiz'>('all');
  const [lang, setLang]                     = useState<'en' | 'mm'>('en');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lesson = mod.lessons.find(l => l.id === activeLessonId) ?? mod.lessons[0];

  const filtered = mod.lessons.filter(l => typeFilter === 'all' || l.type === typeFilter);

  const completedCount = mod.lessons.filter(l => progress[l.id]).length;
  const pct = mod.lessons.length ? Math.round((completedCount / mod.lessons.length) * 100) : 0;

  useEffect(() => {
    setUserCode(lesson?.exercise?.starterCode ?? lesson?.codeExample ?? '');
    setActiveTab('content');
    setShowSolution(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setLogs([]);
    setLang('en');
  }, [activeLessonId]);

  const selectLesson = (id: string) => setActiveLessonId(id);

  const runCode = () => {
    setRunning(true);
    setLogs([]);
    const out: string[] = [];
    const fake = {
      log:   (...a: unknown[]) => out.push(a.map(String).join(' ')),
      error: (...a: unknown[]) => out.push('❌ ' + a.map(String).join(' ')),
      warn:  (...a: unknown[]) => out.push('⚠️ ' + a.map(String).join(' ')),
    };
    try {
      // eslint-disable-next-line no-new-func
      new Function('console', userCode)(fake);
      out.push('✅ Ran successfully');
    } catch (e: any) {
      out.push(`❌ ${e.message}`);
    }
    setTimeout(() => { setLogs(out); setRunning(false); }, 280);
  };

  const quizScore = lesson?.quiz?.filter((q, i) => quizAnswers[i] === q.answer).length ?? 0;
  const quizTotal = lesson?.quiz?.length ?? 0;

  const tabs = [
    { key: 'content', icon: 'pi pi-align-left', label: 'Content' },
    ...(lesson?.codeExample || lesson?.exercise ? [{ key: 'code', icon: 'pi pi-code', label: 'Playground' }] : []),
    ...(lesson?.exercise ? [{ key: 'exercise', icon: 'pi pi-pencil', label: 'Exercise' }] : []),
    ...(lesson?.quiz ? [{ key: 'quiz', icon: 'pi pi-question-circle', label: 'Quiz' }] : []),
  ] as { key: string; icon: string; label: string }[];

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

      {/* ── Left: Lesson list ─────────────────────────────────────────── */}
      <div style={{ width: '240px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Module progress bar */}
        <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px' }}>{completedCount}/{mod.lessons.length} completed</span>
            <span style={{ padding: '1px 7px', borderRadius: '5px', background: `${mod.color}15`, border: `1px solid ${mod.color}30`, color: mod.color, fontSize: '10px', fontWeight: 800 }}>{pct}%</span>
          </div>
          <div style={{ height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: [0.16,1,0.3,1] }}
              style={{ height: '100%', borderRadius: '2px', background: `linear-gradient(90deg, ${mod.color}, ${mod.color}99)` }} />
          </div>
        </div>

        {/* Type filter tabs */}
        <div style={{ padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {(['all', 'theory', 'exercise', 'quiz'] as const).map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              style={{ padding: '3px 8px', borderRadius: '6px', border: `1px solid ${typeFilter === t ? (t === 'all' ? mod.color : TYPE_META[t as keyof typeof TYPE_META]?.color ?? mod.color) + '50' : 'rgba(255,255,255,0.08)'}`, background: typeFilter === t ? `${t === 'all' ? mod.color : TYPE_META[t as keyof typeof TYPE_META]?.color ?? mod.color}18` : 'transparent', color: typeFilter === t ? (t === 'all' ? mod.color : TYPE_META[t as keyof typeof TYPE_META]?.color ?? mod.color) : 'rgba(255,255,255,0.3)', fontSize: '10px', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' }}
            >{t}</button>
          ))}
        </div>

        {/* Lesson list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}>
          {filtered.map(l => {
            const isActive = l.id === activeLessonId;
            const isDone = progress[l.id];
            const meta = TYPE_META[l.type];
            return (
              <button key={l.id} onClick={() => selectLesson(l.id)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 10px', borderRadius: '9px', border: `1px solid ${isActive ? mod.color + '40' : 'transparent'}`, background: isActive ? `${mod.color}12` : 'transparent', cursor: 'pointer', textAlign: 'left', marginBottom: '2px', transition: 'all 0.15s' }}
              >
                <div style={{ width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isDone ? '#00E5A020' : `${meta.color}12`, border: `1px solid ${isDone ? '#00E5A040' : meta.color + '35'}` }}>
                  {isDone
                    ? <i className="pi pi-check" style={{ fontSize: '8px', color: '#00E5A0' }} />
                    : <i className={meta.icon} style={{ fontSize: '7px', color: meta.color }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '11.5px', fontWeight: isActive ? 700 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.title}</div>
                  <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}>{l.duration}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Right: Lesson content ────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Lesson header bar */}
        <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, background: 'rgba(255,255,255,0.01)' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '2px' }}>
              <span style={{ padding: '1px 7px', borderRadius: '5px', background: `${TYPE_META[lesson.type].color}18`, border: `1px solid ${TYPE_META[lesson.type].color}30`, color: TYPE_META[lesson.type].color, fontSize: '10px', fontWeight: 700 }}>
                <i className={TYPE_META[lesson.type].icon} style={{ marginRight: '4px', fontSize: '9px' }} />{TYPE_META[lesson.type].label}
              </span>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }}><i className="pi pi-clock" style={{ marginRight: '3px', fontSize: '9px' }} />{lesson.duration}</span>
            </div>
            <div style={{ color: '#fff', fontSize: '13px', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lesson.title}</div>
          </div>
          {progress[lesson.id] ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', background: '#00E5A015', border: '1px solid #00E5A030', color: '#00E5A0', fontSize: '11px', fontWeight: 700, flexShrink: 0 }}>
              <i className="pi pi-check-circle" style={{ fontSize: '11px' }} /> Completed
            </span>
          ) : (
            <button onClick={() => onProgress(lesson.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 11px', borderRadius: '8px', background: `${mod.color}0F`, border: `1px solid ${mod.color}35`, color: mod.color, fontSize: '11px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
              onMouseEnter={e => (e.currentTarget.style.background = `${mod.color}20`)}
              onMouseLeave={e => (e.currentTarget.style.background = `${mod.color}0F`)}
            >
              <i className="pi pi-check" style={{ fontSize: '11px' }} /> Mark Done
            </button>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0 18px', flexShrink: 0 }}>
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as typeof activeTab)}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '9px 13px', border: 'none', background: 'transparent', cursor: 'pointer', borderBottom: `2px solid ${activeTab === tab.key ? mod.color : 'transparent'}`, color: activeTab === tab.key ? '#fff' : 'rgba(255,255,255,0.35)', fontSize: '12px', fontWeight: activeTab === tab.key ? 700 : 400, transition: 'all 0.15s' }}
            >
              <i className={tab.icon} style={{ fontSize: '11px' }} />{tab.label}
            </button>
          ))}
        </div>

        {/* Tab body */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
          <AnimatePresence mode="wait">

            {/* ── Content ──────────────────────────────────────────── */}
            {activeTab === 'content' && (
              <motion.div key="content" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}>
                {/* Language toolbar */}
                {(() => {
                  const hasMM = !!MM_LESSON_CONTENT[lesson.id];
                  const displayContent = lang === 'mm' && hasMM ? MM_LESSON_CONTENT[lesson.id] : lesson.content;
                  return (
                    <>
                      {/* ── Row 1: Language selector ── */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                        <i className="pi pi-globe" style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }} />
                        <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', flex: 1 }}>Language</span>
                        <div style={{ display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '3px' }}>
                          {(['en', 'mm'] as const).map(l => {
                            const isActive = lang === l;
                            const isDisabled = l === 'mm' && !hasMM;
                            return (
                              <button key={l} onClick={() => { if (!isDisabled) setLang(l); }} disabled={isDisabled}
                                style={{ padding: '3px 10px', borderRadius: '6px', border: 'none', cursor: isDisabled ? 'not-allowed' : 'pointer', fontSize: '10.5px', fontWeight: isActive ? 700 : 500, transition: 'all 0.15s', background: isActive ? (l === 'mm' ? '#E5800020' : `${mod.color}20`) : 'transparent', color: isActive ? (l === 'mm' ? '#E58000' : mod.color) : isDisabled ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.4)', boxShadow: isActive ? `0 0 0 1px ${l === 'mm' ? '#E580004a' : mod.color + '4a'}` : 'none' }}>
                                {l === 'en' ? '🇬🇧 EN' : '🇲🇲 MM'}
                              </button>
                            );
                          })}
                        </div>
                        {lang === 'mm' && hasMM && (
                          <span style={{ color: '#E58000', fontSize: '9.5px', fontWeight: 600, background: '#E5800015', border: '1px solid #E5800030', borderRadius: '5px', padding: '2px 7px' }}>မြန်မာ</span>
                        )}
                      </div>

                      <MarkdownContent content={displayContent} />
                    </>
                  );
                })()}
                {lesson.codeExample && lesson.type === 'theory' && (
                  <div style={{ marginTop: '18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <i className="pi pi-code" style={{ fontSize: '11px', color: '#F7DF1E' }} />
                      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Example</span>
                    </div>
                    <pre style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '14px 16px', overflowX: 'auto', margin: 0 }}>
                      <code style={{ color: '#E4E4E4', fontSize: '12px', fontFamily: "'JetBrains Mono','Fira Code',monospace", lineHeight: 1.7, whiteSpace: 'pre' }}>{lesson.codeExample}</code>
                    </pre>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Playground ───────────────────────────────────────── */}
            {activeTab === 'code' && (
              <motion.div key="code" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '8px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.25)', flexShrink: 0 }}>
                  <div style={{ display: 'flex', gap: '5px' }}>{['#FF5F57','#FFBD2E','#28CA41'].map((c,i) => <div key={i} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c, opacity: 0.8 }} />)}</div>
                  <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '11px', flex: 1 }}>script.js</span>
                  <button onClick={() => setUserCode(lesson.codeExample ?? '')} style={{ padding: '3px 9px', borderRadius: '6px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', fontSize: '11px', cursor: 'pointer' }}>Reset</button>
                  <button onClick={runCode} disabled={running} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 11px', borderRadius: '7px', background: `${mod.color}18`, border: `1px solid ${mod.color}40`, color: mod.color, fontSize: '11px', fontWeight: 700, cursor: running ? 'wait' : 'pointer' }}>
                    <i className={running ? 'pi pi-spinner pi-spin' : 'pi pi-play'} style={{ fontSize: '10px' }} />{running ? 'Running…' : 'Run'}
                  </button>
                </div>
                <textarea ref={textareaRef} value={userCode} onChange={e => setUserCode(e.target.value)} spellCheck={false}
                  style={{ flex: 1, resize: 'none', background: 'rgba(0,0,0,0.3)', border: 'none', outline: 'none', color: '#E4E4E4', fontFamily: "'JetBrains Mono',monospace", fontSize: '12.5px', lineHeight: 1.7, padding: '14px 18px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}
                  onKeyDown={e => {
                    if (e.key === 'Tab') { e.preventDefault(); const s = e.currentTarget.selectionStart; setUserCode(v => v.substring(0, s) + '  ' + v.substring(e.currentTarget.selectionEnd)); requestAnimationFrame(() => { if (textareaRef.current) textareaRef.current.selectionStart = textareaRef.current.selectionEnd = s + 2; }); }
                  }}
                />
                {logs.length > 0 && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.4)', padding: '10px 18px', maxHeight: '130px', overflowY: 'auto', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
                      <i className="pi pi-terminal" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)' }} />
                      <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', flex: 1 }}>Console</span>
                      <button onClick={() => setLogs([])} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.25)', fontSize: '10px', cursor: 'pointer' }}>Clear</button>
                    </div>
                    {logs.map((l, i) => <div key={i} style={{ fontFamily: 'monospace', fontSize: '12px', color: l.startsWith('❌') ? '#FF6B6B' : l.startsWith('✅') ? '#00E5A0' : 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>{l}</div>)}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Exercise ───────────────────────────────────��─────── */}
            {activeTab === 'exercise' && lesson.exercise && (
              <motion.div key="exercise" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,107,53,0.03)', flexShrink: 0 }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <div style={{ width: '26px', height: '26px', borderRadius: '7px', background: '#FF6B3515', border: '1px solid #FF6B3530', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                      <i className="pi pi-pencil" style={{ fontSize: '11px', color: '#FF6B35' }} />
                    </div>
                    <div>
                      <div style={{ color: '#FF6B35', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Your Challenge</div>
                      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12.5px', lineHeight: 1.65, margin: 0 }}>{lesson.exercise.prompt}</p>
                    </div>
                  </div>
                </div>
                <div style={{ padding: '6px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.2)', flexShrink: 0 }}>
                  <div style={{ display: 'flex', gap: '5px' }}>{['#FF5F57','#FFBD2E','#28CA41'].map((c,i) => <div key={i} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c, opacity: 0.8 }} />)}</div>
                  <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '11px', flex: 1 }}>exercise.js</span>
                  <button onClick={() => setShowSolution(s => !s)} style={{ padding: '3px 9px', borderRadius: '6px', background: showSolution ? 'rgba(168,85,247,0.15)' : 'transparent', border: `1px solid ${showSolution ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.1)'}`, color: showSolution ? '#A855F7' : 'rgba(255,255,255,0.4)', fontSize: '11px', cursor: 'pointer' }}>{showSolution ? 'Hide Solution' : 'Show Solution'}</button>
                  <button onClick={runCode} disabled={running} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 11px', borderRadius: '7px', background: `${mod.color}18`, border: `1px solid ${mod.color}40`, color: mod.color, fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>
                    <i className={running ? 'pi pi-spinner pi-spin' : 'pi pi-play'} style={{ fontSize: '10px' }} />Run
                  </button>
                </div>
                <textarea value={showSolution ? lesson.exercise.solution : userCode} onChange={e => { if (!showSolution) setUserCode(e.target.value); }} readOnly={showSolution} spellCheck={false}
                  style={{ flex: 1, resize: 'none', background: showSolution ? 'rgba(168,85,247,0.04)' : 'rgba(0,0,0,0.3)', border: 'none', outline: 'none', color: '#E4E4E4', fontFamily: "'JetBrains Mono',monospace", fontSize: '12.5px', lineHeight: 1.7, padding: '14px 18px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}
                  onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const s = e.currentTarget.selectionStart; setUserCode(v => v.substring(0, s) + '  ' + v.substring(e.currentTarget.selectionEnd)); } }}
                />
                {logs.length > 0 && (
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.4)', padding: '10px 18px', maxHeight: '120px', overflowY: 'auto', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
                      <i className="pi pi-terminal" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)' }} />
                      <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', flex: 1 }}>Console</span>
                      <button onClick={() => setLogs([])} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.25)', fontSize: '10px', cursor: 'pointer' }}>Clear</button>
                    </div>
                    {logs.map((l, i) => <div key={i} style={{ fontFamily: 'monospace', fontSize: '12px', color: l.startsWith('❌') ? '#FF6B6B' : l.startsWith('✅') ? '#00E5A0' : 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>{l}</div>)}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Quiz ─────────────────────────────────────────────── */}
            {activeTab === 'quiz' && lesson.quiz && (
              <motion.div key="quiz" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.07) transparent' }}>
                {!quizSubmitted ? (
                  <div style={{ maxWidth: '560px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {lesson.quiz.map((q, qi) => (
                      <div key={qi} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px 18px' }}>
                        <div style={{ color: '#fff', fontSize: '12.5px', fontWeight: 600, marginBottom: '12px', lineHeight: 1.5 }}>
                          <span style={{ color: '#A855F7', fontWeight: 800, marginRight: '7px' }}>Q{qi + 1}.</span>{q.question}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                          {q.options.map((opt, oi) => (
                            <button key={oi} onClick={() => setQuizAnswers(p => ({ ...p, [qi]: oi }))}
                              style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 13px', borderRadius: '8px', border: `1px solid ${quizAnswers[qi] === oi ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.07)'}`, background: quizAnswers[qi] === oi ? 'rgba(168,85,247,0.1)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left' }}>
                              <div style={{ width: '15px', height: '15px', borderRadius: '50%', border: `2px solid ${quizAnswers[qi] === oi ? '#A855F7' : 'rgba(255,255,255,0.2)'}`, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {quizAnswers[qi] === oi && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#A855F7' }} />}
                              </div>
                              <span style={{ color: quizAnswers[qi] === oi ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '12px' }}>{opt}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button onClick={() => setQuizSubmitted(true)} disabled={Object.keys(quizAnswers).length < quizTotal}
                      style={{ padding: '10px 24px', borderRadius: '9px', border: 'none', background: Object.keys(quizAnswers).length < quizTotal ? 'rgba(168,85,247,0.08)' : 'linear-gradient(135deg,#A855F7,#784BA0)', color: '#fff', fontSize: '12.5px', fontWeight: 700, cursor: Object.keys(quizAnswers).length < quizTotal ? 'not-allowed' : 'pointer', opacity: Object.keys(quizAnswers).length < quizTotal ? 0.5 : 1, alignSelf: 'flex-start' }}>Submit Quiz</button>
                  </div>
                ) : (
                  <div style={{ maxWidth: '560px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                      style={{ textAlign: 'center', padding: '24px 20px', background: quizScore === quizTotal ? 'rgba(0,229,160,0.05)' : 'rgba(255,107,53,0.05)', border: `1px solid ${quizScore === quizTotal ? 'rgba(0,229,160,0.2)' : 'rgba(255,107,53,0.2)'}`, borderRadius: '14px' }}>
                      <div style={{ fontSize: '36px', marginBottom: '6px' }}>{quizScore === quizTotal ? '🎉' : quizScore >= quizTotal / 2 ? '👍' : '📚'}</div>
                      <div style={{ color: '#fff', fontSize: '20px', fontWeight: 800 }}>{quizScore}/{quizTotal}</div>
                      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '3px' }}>
                        {quizScore === quizTotal ? 'Perfect score!' : quizScore >= quizTotal / 2 ? 'Good job! Review the incorrect ones.' : 'Keep studying and try again!'}
                      </div>
                    </motion.div>
                    {lesson.quiz.map((q, qi) => {
                      const correct = quizAnswers[qi] === q.answer;
                      return (
                        <div key={qi} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${correct ? 'rgba(0,229,160,0.2)' : 'rgba(255,107,53,0.2)'}`, borderRadius: '10px', padding: '14px 16px' }}>
                          <div style={{ display: 'flex', gap: '7px', alignItems: 'flex-start', marginBottom: correct ? 0 : '8px' }}>
                            <i className={correct ? 'pi pi-check-circle' : 'pi pi-times-circle'} style={{ color: correct ? '#00E5A0' : '#FF6B35', fontSize: '13px', marginTop: '1px', flexShrink: 0 }} />
                            <span style={{ color: '#fff', fontSize: '12px', fontWeight: 600, lineHeight: 1.5 }}>{q.question}</span>
                          </div>
                          {!correct && <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.4)', paddingLeft: '20px' }}><span style={{ color: '#FF6B35' }}>Your answer: </span>{q.options[quizAnswers[qi]]}  ·  <span style={{ color: '#00E5A0' }}>Correct: </span>{q.options[q.answer]}</div>}
                        </div>
                      );
                    })}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Retry</button>
                      {quizScore === quizTotal && !progress[lesson.id] && (
                        <button onClick={() => onProgress(lesson.id)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(0,229,160,0.3)', background: 'rgba(0,229,160,0.08)', color: '#00E5A0', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>Mark Completed</button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   Main TrainingPage  (mirrors DataHubPage structure exactly)
───────────────────────────────────────────────────────────────────────────── */
export const TrainingPage: React.FC = () => {
  type ViewId = 'hub' | string;

  const [view, setView]                   = useState<ViewId>('hub');
  const [hubSearch, setHubSearch]         = useState('');
  const [hubSearchFocused, setFocused]    = useState(false);
  const [progress, setProgress]           = useState<Record<string, boolean>>(loadProgress);

  const activeModule = TRAINING_MODULES.find(m => m.id === view);

  const handleProgress = (lessonId: string) => {
    const updated = { ...progress, [lessonId]: true };
    setProgress(updated);
    saveProgress(updated);
  };

  const totalLessons = TRAINING_MODULES.filter(m => m.available).reduce((s, m) => s + m.lessons.length, 0);
  const completedCount = Object.values(progress).filter(Boolean).length;
  const overallPct = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  /* accent for current view */
  const ACCENT_MAP: Record<string, string> = {
    hub: '#F7DF1E',
    'js-basics':    '#F7DF1E',
    'js-control':   '#FF6B35',
    'js-functions': '#A855F7',
    'js-arrays':    '#00E5A0',
    'js-async':     '#00D2FF',
    'js-dom':       '#FF3CAC',
    'js-es6':       '#784BA0',
  };
  const activeAccent = ACCENT_MAP[view] ?? '#F7DF1E';

  const ICON_MAP: Record<string, string> = {
    hub: 'pi-graduation-cap',
    'js-basics':    'pi-star',
    'js-control':   'pi-sitemap',
    'js-functions': 'pi-box',
    'js-arrays':    'pi-th-large',
    'js-async':     'pi-sync',
    'js-dom':       'pi-globe',
    'js-es6':       'pi-sparkles',
  };

  const TITLE_MAP: Record<string, string> = {
    hub: 'Training Center',
    'js-basics':    'JavaScript Foundation Course',
    'js-control':   'Control Flow',
    'js-functions': 'Functions',
    'js-arrays':    'Arrays & Objects',
    'js-async':     'Async JavaScript',
    'js-dom':       'DOM & Events',
    'js-es6':       'ES6+ Modern JS',
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{
        padding: '16px 20px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(4,8,15,0.6)',
        backdropFilter: 'blur(20px)',
        display: 'flex', alignItems: 'center', gap: '12px',
        flexShrink: 0,
      }}>

        {/* Back button — sub-pages only */}
        {view !== 'hub' && (
          <motion.button
            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            onClick={() => setView('hub')}
            whileHover={{ background: 'rgba(255,255,255,0.1)', borderColor: `${activeAccent}60` } as React.CSSProperties}
            whileTap={{ scale: 0.93 }}
            style={{ width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}
          >
            <i className="pi pi-arrow-left" style={{ fontSize: '13px' }} />
          </motion.button>
        )}

        {/* Icon */}
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0, background: `${activeAccent}18`, border: `1px solid ${activeAccent}40`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className={`pi ${ICON_MAP[view] ?? 'pi-graduation-cap'}`} style={{ color: activeAccent, fontSize: '15px' }} />
        </div>

        {/* Title */}
        <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
          <div style={{ color: '#fff', fontWeight: 800, fontSize: '15px' }}>{TITLE_MAP[view] ?? 'Training Center'}</div>
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {view === 'hub'
              ? `${completedCount}/${totalLessons} lessons completed · JavaScript track`
              : `${activeModule?.lessons.length ?? 0} lessons · ${activeModule?.tags.join(' · ')}`}
          </div>
        </div>

        {/* Overall progress pill (hub only) */}
        {view === 'hub' && (
          <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
            <span style={{ padding: '2px 9px', borderRadius: '6px', background: '#00E5A015', border: '1px solid #00E5A030', color: '#00E5A0', fontSize: '11px', fontWeight: 800 }}>{overallPct}% complete</span>
            <div style={{ width: '120px', height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${overallPct}%` }} transition={{ duration: 0.6, ease: [0.16,1,0.3,1] }}
                style={{ height: '100%', borderRadius: '2px', background: 'linear-gradient(90deg,#00E5A0,#00D2FF)' }} />
            </div>
          </div>
        )}

        {/* Breadcrumb — sub-pages only */}
        {view !== 'hub' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', flexShrink: 0 }}>
            <span onClick={() => setView('hub')} style={{ cursor: 'pointer', color: `${activeAccent}99`, fontWeight: 600 }}>Training</span>
            <i className="pi pi-angle-right" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }} />
            <span style={{ color: 'rgba(255,255,255,0.45)' }}>{TITLE_MAP[view] ?? ''}</span>
          </motion.div>
        )}

        {/* Hub search box */}
        {view === 'hub' && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }}
            style={{ position: 'relative', flexShrink: 0, width: hubSearchFocused ? '210px' : '168px', transition: 'width 0.25s cubic-bezier(0.16,1,0.3,1)' }}>
            <i className="pi pi-search" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '11px', color: hubSearchFocused ? 'rgba(247,223,30,0.75)' : 'rgba(255,255,255,0.28)', pointerEvents: 'none', transition: 'color 0.2s', zIndex: 1 }} />
            <input
              type="text" placeholder="Search courses…" value={hubSearch}
              onChange={e => setHubSearch(e.target.value)}
              onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              style={{ width: '100%', height: '34px', paddingLeft: '30px', paddingRight: hubSearch ? '28px' : '12px', borderRadius: '10px', background: hubSearchFocused ? 'rgba(247,223,30,0.07)' : 'rgba(255,255,255,0.05)', border: `1px solid ${hubSearchFocused ? 'rgba(247,223,30,0.45)' : 'rgba(255,255,255,0.1)'}`, color: '#fff', fontSize: '12px', outline: 'none', boxShadow: hubSearchFocused ? '0 0 0 3px rgba(247,223,30,0.08)' : 'none', transition: 'background 0.2s, border-color 0.2s, box-shadow 0.2s' }}
            />
            {hubSearch && (
              <button onClick={() => setHubSearch('')}
                style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(247,223,30,0.25)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
              >
                <i className="pi pi-times" style={{ fontSize: '8px', color: 'rgba(255,255,255,0.7)' }} />
              </button>
            )}
          </motion.div>
        )}
      </div>

      {/* ── Body ─────────────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <AnimatePresence mode="wait">

          {/* ── Hub card grid ──────────────────────────────────────────────── */}
          {view === 'hub' && (
            <motion.div
              key="hub"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16,1,0.3,1] }}
              style={{ flex: 1, overflowY: 'auto', padding: '28px 24px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(247,223,30,0.12) transparent' }}
            >
              {(['javascript', 'coming-soon'] as SectionType[]).map(sectionType => {
                const group = TRAINING_MODULES.filter(m =>
                  m.section === sectionType &&
                  (hubSearch.trim() === '' ||
                    m.label.toLowerCase().includes(hubSearch.toLowerCase()) ||
                    m.desc.toLowerCase().includes(hubSearch.toLowerCase()) ||
                    m.tags.some(t => t.toLowerCase().includes(hubSearch.toLowerCase())))
                );
                const sct = SECTION_THEME[sectionType];
                if (group.length === 0) return null;

                return (
                  <div key={sectionType} style={{ marginBottom: sectionType === 'javascript' ? '36px' : 0 }}>

                    {/* Section header — exact DataHub pattern */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                      <div style={{ width: '3px', height: '20px', borderRadius: '2px', flexShrink: 0, background: `linear-gradient(180deg, ${sct.dot}, ${sct.dot}33)` }} />
                      <div style={{ width: '22px', height: '22px', borderRadius: '6px', flexShrink: 0, background: `${sct.dot}12`, border: `1px solid ${sct.dot}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className={`pi ${sct.icon}`} style={{ color: sct.text, fontSize: '10px' }} />
                      </div>
                      <span style={{ color: sct.text, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em' }}>{sct.label}</span>
                      <span style={{ padding: '2px 8px', borderRadius: '5px', background: `${sct.dot}0E`, border: `1px solid ${sct.dot}22`, color: sct.text, fontSize: '10px', fontWeight: 700 }}>{group.length}</span>
                      <div style={{ flex: 1, height: '1px', background: `linear-gradient(90deg, ${sct.dot}22, transparent)` }} />
                    </div>

                    {/* Cards grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '14px' }}>
                      {group.map((mod, i) => {
                        const modCompleted = mod.lessons.filter(l => progress[l.id]).length;
                        const modPct = mod.lessons.length ? Math.round((modCompleted / mod.lessons.length) * 100) : 0;

                        return (
                          <motion.div
                            key={mod.id}
                            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: i * 0.06, ease: [0.16,1,0.3,1] }}
                            onClick={() => mod.available && setView(mod.id)}
                            whileHover={mod.available ? { y: -3, scale: 1.012 } : {}}
                            whileTap={mod.available ? { scale: 0.975 } : {}}
                            style={{ borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${mod.available ? mod.colorBorder : 'rgba(255,255,255,0.07)'}`, padding: '20px', cursor: mod.available ? 'pointer' : 'default', position: 'relative', overflow: 'hidden', opacity: mod.available ? 1 : 0.52, boxShadow: mod.available ? `0 4px 24px ${mod.color}14` : 'none', transition: 'box-shadow 0.2s, border-color 0.2s' }}
                            onMouseEnter={e => { if (mod.available) { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow = `0 8px 36px ${mod.color}30`; el.style.borderColor = mod.color + '80'; } }}
                            onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow = mod.available ? `0 4px 24px ${mod.color}14` : 'none'; el.style.borderColor = mod.available ? mod.colorBorder : 'rgba(255,255,255,0.07)'; }}
                          >
                            {/* Glow corner */}
                            <div style={{ position: 'absolute', top: 0, right: 0, width: '90px', height: '90px', background: `radial-gradient(ellipse at top right, ${mod.color}1A, transparent 70%)`, pointerEvents: 'none' }} />

                            {/* Coming soon ribbon */}
                            {!mod.available && (
                              <div style={{ position: 'absolute', top: '14px', right: '-24px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.35)', fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em', padding: '3px 30px', transform: 'rotate(35deg)', textTransform: 'uppercase' }}>Soon</div>
                            )}

                            {/* Icon + section badge row */}
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
                              <div style={{ width: '48px', height: '48px', borderRadius: '13px', background: mod.colorBg, border: `1px solid ${mod.colorBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{mod.emoji}</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '7px', background: sct.bg, border: `1px solid ${sct.border}` }}>
                                <i className={`pi ${sct.icon}`} style={{ color: sct.text, fontSize: '9px' }} />
                                <span style={{ color: sct.text, fontSize: '10px', fontWeight: 700, whiteSpace: 'nowrap' }}>{sct.label}</span>
                              </div>
                            </div>

                            {/* Label + desc */}
                            <div style={{ marginBottom: '12px' }}>
                              <div style={{ color: '#fff', fontWeight: 800, fontSize: '14px', marginBottom: '5px' }}>{mod.label}</div>
                              <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: '12px', lineHeight: 1.55 }}>{mod.desc}</div>
                            </div>

                            {/* Tags */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '10px' }}>
                              {mod.tags.map(tag => (
                                <span key={tag} style={{ padding: '2px 8px', borderRadius: '5px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)', fontSize: '10.5px', fontWeight: 600 }}>{tag}</span>
                              ))}
                            </div>

                            {/* Learning time meta row */}
                            {mod.available && mod.lessons.length > 0 && (() => {
                              const totalMins = mod.lessons.reduce((s, l) => s + (parseInt(l.duration) || 0), 0);
                              const hrs  = Math.floor(totalMins / 60);
                              const mins = totalMins % 60;
                              const timeStr = hrs > 0 ? `${hrs}h ${mins > 0 ? `${mins}m` : ''}`.trim() : `${totalMins} min`;
                              const theoryCount   = mod.lessons.filter(l => l.type === 'theory').length;
                              const exerciseCount = mod.lessons.filter(l => l.type === 'exercise').length;
                              const quizCount     = mod.lessons.filter(l => l.type === 'quiz').length;
                              return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 10px', borderRadius: '9px', background: `${mod.color}08`, border: `1px solid ${mod.color}18`, marginBottom: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flex: 1 }}>
                                    <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: `${mod.color}15`, border: `1px solid ${mod.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      <i className="pi pi-clock" style={{ fontSize: '10px', color: mod.color }} />
                                    </div>
                                    <div>
                                      <div style={{ color: mod.color, fontSize: '12px', fontWeight: 800, lineHeight: 1 }}>{timeStr}</div>
                                      <div style={{ color: 'rgba(255,255,255,0.28)', fontSize: '9.5px', marginTop: '2px' }}>learning time</div>
                                    </div>
                                  </div>
                                  <div style={{ width: '1px', height: '24px', background: `${mod.color}20` }} />
                                  <div style={{ display: 'flex', gap: '6px' }}>
                                    {theoryCount > 0 && (
                                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>
                                        <span style={{ color: '#00D2FF', fontSize: '11px', fontWeight: 800, lineHeight: 1 }}>{theoryCount}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '8.5px' }}>theory</span>
                                      </div>
                                    )}
                                    {exerciseCount > 0 && (
                                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>
                                        <span style={{ color: '#FF6B35', fontSize: '11px', fontWeight: 800, lineHeight: 1 }}>{exerciseCount}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '8.5px' }}>exercise</span>
                                      </div>
                                    )}
                                    {quizCount > 0 && (
                                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>
                                        <span style={{ color: '#A855F7', fontSize: '11px', fontWeight: 800, lineHeight: 1 }}>{quizCount}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '8.5px' }}>quiz</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Course Outline — js-basics only */}
                            {mod.id === 'js-basics' && (() => {
                              const outline = [
                                { n: 1,  title: 'Introduction to JavaScript',   topics: ['What is JavaScript?', 'History of JavaScript', 'How JS works in the browser', 'JS vs other languages', 'Setting up dev environment', 'Using VS Code', 'Browser console', 'Intro to Node.js'] },
                                { n: 2,  title: 'JavaScript Basics',            topics: ['First JS program', 'Variables (var, let, const)', 'Strings, Numbers, Booleans', 'Null & Undefined', 'Objects overview', 'Arithmetic, Comparison & Logical operators'] },
                                { n: 3,  title: 'Control Flow',                 topics: ['if / else if / else', 'switch statement', 'for, while, do…while', 'for…of & for…in', 'break & continue'] },
                                { n: 4,  title: 'Functions',                    topics: ['Function declarations', 'Function expressions', 'Arrow functions', 'Parameters & return values', 'Default parameters', 'Callback functions'] },
                                { n: 5,  title: 'Arrays',                       topics: ['Creating & accessing arrays', 'push, pop, shift, unshift', 'map, filter, reduce', 'Looping through arrays'] },
                                { n: 6,  title: 'Objects',                      topics: ['Creating objects', 'Properties & methods', 'Nested objects', 'Object destructuring', 'JSON basics'] },
                                { n: 7,  title: 'DOM Manipulation',             topics: ['What is the DOM?', 'Selecting elements', 'Changing content & styles', 'Creating elements dynamically', 'Removing elements'] },
                                { n: 8,  title: 'Events in JavaScript',         topics: ['Event listeners', 'Mouse & keyboard events', 'Form events', 'Event bubbling & capturing'] },
                                { n: 9,  title: 'Modern JavaScript (ES6+)',     topics: ['Template literals', 'Destructuring', 'Spread operator', 'Rest parameters', 'Modules', 'Optional chaining'] },
                                { n: 10, title: 'Asynchronous JavaScript',      topics: ['Sync vs Async', 'Callbacks', 'Promises', 'async / await', 'Fetch API', 'Working with APIs'] },
                                { n: 11, title: 'Error Handling',               topics: ['try / catch', 'throw errors', 'Debugging techniques', 'Chrome DevTools'] },
                                { n: 12, title: 'JavaScript and APIs',          topics: ['What is an API?', 'REST API basics', 'Making API requests', 'Working with JSON data', 'Google Sheets API example'] },
                                { n: 13, title: 'Mini Projects',                topics: ['To-do list app', 'Calculator', 'Weather API app', 'Form validation', 'Dynamic UI'] },
                                { n: 14, title: 'Final Project',                topics: ['Build a complete web app', 'Task manager / Notes app', 'API dashboard', 'Small e-commerce front-end'] },
                              ];
                              return (
                                <details
                                  style={{ marginBottom: '12px' }}
                                  onToggle={e => {
                                    const el = e.currentTarget;
                                    const summary = el.querySelector(':scope > summary') as HTMLElement | null;
                                    const chevron = el.querySelector(':scope > summary .outline-chevron') as HTMLElement | null;
                                    if (summary) summary.style.background = el.open ? `${mod.color}12` : `${mod.color}06`;
                                    if (chevron) chevron.style.transform = el.open ? 'rotate(180deg)' : 'rotate(0deg)';
                                  }}
                                >
                                  <summary style={{ listStyle: 'none', display: 'flex', alignItems: 'center', gap: '7px', padding: '7px 10px', borderRadius: '9px', background: `${mod.color}06`, border: `1px solid ${mod.color}18`, cursor: 'pointer', transition: 'background 0.15s', userSelect: 'none' }}>
                                    <i className="pi pi-list" style={{ fontSize: '10px', color: mod.color, flexShrink: 0 }} />
                                    <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11px', fontWeight: 700, flex: 1 }}>Course Outline</span>
                                    <span style={{ padding: '1px 6px', borderRadius: '4px', background: `${mod.color}15`, border: `1px solid ${mod.color}25`, color: mod.color, fontSize: '9.5px', fontWeight: 800 }}>14 chapters</span>
                                    <i className={`pi pi-chevron-down outline-chevron`} style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', transition: 'transform 0.2s', flexShrink: 0 }} />
                                  </summary>
                                  <div style={{ marginTop: '6px', maxHeight: '220px', overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: `${mod.color}20 transparent`, display: 'flex', flexDirection: 'column', gap: '2px', padding: '2px 2px 2px 0' }}>
                                    {outline.map(ch => (
                                      <details key={ch.n} style={{ borderRadius: '7px', overflow: 'hidden' }}>
                                        <summary
                                          style={{ listStyle: 'none', display: 'flex', alignItems: 'center', gap: '7px', padding: '5px 8px', borderRadius: '7px', cursor: 'pointer', background: 'rgba(255,255,255,0.02)', userSelect: 'none' }}
                                          onMouseEnter={e => (e.currentTarget.style.background = `${mod.color}0A`)}
                                          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                                        >
                                          <span style={{ width: '18px', height: '18px', borderRadius: '5px', background: `${mod.color}15`, border: `1px solid ${mod.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '8.5px', color: mod.color, fontWeight: 800 }}>{ch.n}</span>
                                          <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '11px', fontWeight: 600, flex: 1 }}>{ch.title}</span>
                                          <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '9px' }}>{ch.topics.length} topics</span>
                                          <i className="pi pi-angle-right" style={{ fontSize: '8px', color: 'rgba(255,255,255,0.2)', flexShrink: 0 }} />
                                        </summary>
                                        <div style={{ padding: '4px 8px 6px 33px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                          {ch.topics.map((t, ti) => (
                                            <div key={ti} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                              <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: `${mod.color}60`, flexShrink: 0 }} />
                                              <span style={{ color: 'rgba(255,255,255,0.32)', fontSize: '10.5px', lineHeight: 1.5 }}>{t}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </details>
                                    ))}
                                  </div>
                                </details>
                              );
                            })()}

                            {/* Footer — progress bar + count + explore */}
                            <div style={{ paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                              {mod.available && mod.lessons.length > 0 && (
                                <div style={{ marginBottom: '10px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{modCompleted}/{mod.lessons.length} lessons</span>
                                    <span style={{ color: mod.color, fontSize: '10px', fontWeight: 700 }}>{modPct}%</span>
                                  </div>
                                  <div style={{ height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                                    <div style={{ width: `${modPct}%`, height: '100%', background: `linear-gradient(90deg, ${mod.color}, ${mod.color}99)`, borderRadius: '2px', transition: 'width 0.4s' }} />
                                  </div>
                                </div>
                              )}
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ color: mod.available ? mod.color : 'rgba(255,255,255,0.22)', fontSize: '11.5px', fontWeight: 700 }}>
                                  {mod.available ? `${mod.lessons.length} lessons` : 'Coming soon'}
                                </span>
                                {mod.available && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: mod.color, fontSize: '11px', fontWeight: 700 }}>
                                    {modPct > 0 ? 'Continue' : 'Start'}
                                    <i className="pi pi-arrow-right" style={{ fontSize: '10px' }} />
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* No-results state */}
              {hubSearch.trim() !== '' && TRAINING_MODULES.filter(m =>
                m.label.toLowerCase().includes(hubSearch.toLowerCase()) ||
                m.desc.toLowerCase().includes(hubSearch.toLowerCase()) ||
                m.tags.some(t => t.toLowerCase().includes(hubSearch.toLowerCase()))
              ).length === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 20px', gap: '12px' }}>
                  <div style={{ fontSize: '36px', opacity: 0.4 }}>🔍</div>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', fontWeight: 700 }}>No courses found</div>
                  <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>No results for <span style={{ color: 'rgba(247,223,30,0.7)', fontWeight: 700 }}>"{hubSearch}"</span></div>
                  <button onClick={() => setHubSearch('')} style={{ marginTop: '4px', padding: '7px 18px', borderRadius: '9px', background: 'rgba(247,223,30,0.08)', border: '1px solid rgba(247,223,30,0.25)', color: '#F7DF1E', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>Clear search</button>
                </div>
              )}
            </motion.div>
          )}

          {/* ── Module detail views ────────────────────────────────────────── */}
          {view !== 'hub' && activeModule && (
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <LessonPanel mod={activeModule} progress={progress} onProgress={handleProgress} />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
