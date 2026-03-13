/* ─────────────────────────────────────────────────────────────────────────────
   Myanmar (Burmese) lesson content — keyed by lesson ID
───────────────────────────────────────────────────────────────────────────── */
export const MM_LESSON_CONTENT: Record<string, string> = {

  /* ── JavaScript Foundations ─────────────────────────────────────────────── */

  'basics-1': `## JavaScript ဆိုတာ ဘာလဲ?

JavaScript သည် ၁၉၉၅ ခုနှစ်တွင် Brendan Eich မှ ဖန်တီးသော **ပေါ့ပါး၊ interpreted၊ high-level** programming language တစ်မျိုးဖြစ်သည်။ ကမ္ဘာ့အသုံးအများဆုံး programming language များထဲမှ တစ်ခုဖြစ်သည်။

### ဝဘ်ဆိုဒ်၏ အဓိကသုံးပါး
| Language | အခန်းကဏ္ဍ |
|----------|------|
| **HTML** | တည်ဆောက်မှု — စာမျက်နှာ ဖွဲ့စည်းပုံ |
| **CSS** | ပုံသဏ္ဍာန် — အသွင်အပြင်နှင့် layout |
| **JavaScript** | လုပ်ဆောင်မှု — interactivity နှင့် logic |

### JavaScript ဘာတွေ လုပ်နိုင်သလဲ?
- **Browser တွင်** — content dynamic ပြောင်းလဲနိုင်ခြင်း၊ click တုံ့ပြန်ခြင်း၊ forms စစ်ဆေးခြင်း
- **Server တွင်** — **Node.js** ဖြင့် API နှင့် back-end တည်ဆောက်ခြင်း
- **Desktop တွင်** — **Electron** ဖြင့် native apps (VS Code, Slack)
- **Mobile တွင်** — **React Native** ဖြင့် cross-platform apps

### အဓိကလက္ခဏာများ
- **Interpreted** — compile မလိုဘဲ line by line run သည်
- **Dynamically typed** — variable types ကို runtime တွင် စစ်ဆေးသည်
- **Event-driven** — user နှင့် browser events များကို တုံ့ပြန်သည်
- **Multi-paradigm** — procedural, OOP, functional styles ပံ့ပိုးသည်
- **Single-threaded + async** — thread တစ်ခုသာ ရှိသော်လည်း Event Loop မှ concurrency ကိုင်တွယ်သည်

### သမိုင်းချက်
| နှစ် | မှတ်တိုင် |
|------|-----------|
| ၁၉၉၅ | Brendan Eich မှ Netscape တွင် ဖန်တီး |
| ၁၉၉၇ | ECMAScript (ES1) အဖြစ် စံချိန်ယူ |
| ၂၀၀၉ | Node.js — server ပေါ်တွင် JS |
| ၂၀၁၅ | ES6 — ခေတ်မီ JS ကာလ |
| ယနေ့ | Browser, server, mobile, desktop အားလုံးတွင် Run |`,

  'basics-2': `## Variables (ကိန်းရှင်များ)

JavaScript တွင် variable ကြေညာရန် နည်းလမ်းသုံးမျိုးရှိသည်:

### \`var\` (ဟောင်းနွမ်း — မသုံးသင့်)
- Function-scope သို့မဟုတ် global-scope
- Re-declare နှင့် update နှစ်ခုလုံး လုပ်နိုင်သည်
- Scope ထိပ်ဆုံးသို့ hoisted ဖြစ်သည်

### \`let\` (ပြောင်းလဲနိုင်သောတန်ဖိုးများအတွက် အကြံပြုသည်)
- Block-scope
- Update လုပ်နိုင်သော်လည်း တူညီသော scope တွင် ပြန်ကြေညာ၍မရ

### \`const\` (ကိန်စစ်များအတွက် အကြံပြုသည်)
- Block-scope
- Update သို့မဟုတ် re-declare မလုပ်နိုင်
- ကြေညာချိန်တွင် တန်ဖိုးသတ်မှတ်ရမည်

## Primitive Data Types (အခြေခံ Data အမျိုးအစားများ)
| Type | ဥပမာ |
|------|-------|
| String | \`"hello"\`, \`'world'\` |
| Number | \`42\`, \`3.14\` |
| Boolean | \`true\`, \`false\` |
| Undefined | \`undefined\` |
| Null | \`null\` |
| Symbol | \`Symbol('id')\` |
| BigInt | \`9007199254740991n\` |`,

  'basics-3': `## JavaScript တွင် Operators

### Arithmetic Operators (ဂဏန်းဆိုင်ရာ)
\`+\` \`-\` \`*\` \`/\` \`%\` \`**\` \`++\` \`--\`

### Comparison Operators (နှိုင်းယှဉ်ခြင်း)
| Operator | အဓိပ္ပါယ် |
|----------|---------|
| \`==\` | Equal (loose) |
| \`===\` | Strict equal |
| \`!=\` | Not equal |
| \`!==\` | Strict not equal |
| \`>\`, \`<\` | ကြီးသည်/ငယ်သည် |

### Logical Operators (ယုတ္တိ)
- \`&&\` — AND (နှင့်)
- \`||\` — OR (သို့မဟုတ်)
- \`!\` — NOT (မဟုတ်)
- \`??\` — Nullish coalescing`,

  'basics-4': `## Control Flow (ကုဒ်စီးဆင်းမှုထိန်းချုပ်ခြင်း)

### Conditional Statements (အခြေအနေစစ်ဆေးခြင်း)

**if / else if / else** — အခြေအနေအပေါ်မူတည်၍ ကုဒ်run သည်။

**Ternary Operator** — တိုတောင်းသော inline: \`condition ? valueIfTrue : valueIfFalse\`

**Switch** — တန်ဖိုးတစ်ခုကို cases အများနှင့် နှိုင်းယှဉ်သည်။

### Loops (ထပ်ခါတလဲလဲ လုပ်ဆောင်ခြင်း)
| Loop | အသင့်တော်ဆုံး |
|------|---------|
| \`for\` | အကြိမ်အရေအတွက် သိသောအခါ |
| \`while\` | အခြေအနေအပေါ်မူတည်သောအခါ |
| \`do...while\` | အနည်းဆုံး တစ်ကြိမ် run ရမည့်အခါ |
| \`for...of\` | Arrays, strings, iterables |
| \`for...in\` | Object keys |

### Break & Continue
- \`break\` — loop ကို လုံးဝ ထွက်သည်
- \`continue\` — နောက် iteration သို့ ကျော်သည်`,

  'basics-5': `## Control Flow Quiz (စစ်ဆေးမှု)

Conditionals နှင့် Loops ဆိုင်ရာ သင်၏ နားလည်မှုကို စစ်ဆေးပါ။ မေးခွန်းတစ်ခုချင်းကို ဖြေပြီး မည်မျှ နားလည်ကြောင်း စစ်ဆေးပါ။`,

  'basics-6': `## Functions (လုပ်ဆောင်ချက်များ)

Functions သည် task တစ်ခု perform ပြီး တန်ဖိုးတစ်ခု ပြန်နိုင်သော **ပြန်သုံးနိုင်သော ကုဒ်ပိုင်းများ** ဖြစ်သည်။

### Declaration vs Expression
| Style | Hoisted? | Syntax |
|-------|---------|--------|
| Declaration | ဟုတ် | \`function name() {}\` |
| Expression | မဟုတ် | \`const f = function() {}\` |
| Arrow | မဟုတ် | \`const f = () => {}\` |

### Arrow Functions
- တိုတောင်းသော syntax: \`const double = x => x * 2\`
- မိမိ၏ \`this\` binding မရှိ — lexically inherit သည်
- Single-expression bodies အတွက် implicit return

### Parameters (ကြိုတင်သတ်မှတ်ချက်များ)
- **Default**: \`function greet(name = "World")\`
- **Rest**: \`function sum(...nums)\` — array ထဲ စုဆောင်းသည်
- **Destructured**: \`function render({ title, color })\`

### Callback Functions
Arguments အဖြစ် pass လုပ်သော functions — array methods, event listeners, async patterns ၏ အခြေခံဖြစ်သည်။`,

  'basics-7': `## Arrays (အစုများ)

မည်သည့် type မဆို ထားနိုင်သော zero-indexed ordered collections ဖြစ်သည်။

### ဖန်တီးခြင်းနှင့် ဝင်ရောက်ခြင်း
\`const arr = [1, 2, 3];\` — \`arr[0]\` က \`1\`၊ \`arr.length\` က \`3\`

### Mutating Methods (မူရင်းပြောင်းလဲသော)
| Method | လုပ်ဆောင်ချက် |
|--------|--------|
| \`push(x)\` | နောက်ဆုံးတွင် ထည့် |
| \`pop()\` | နောက်ဆုံးမှ ဖယ် |
| \`unshift(x)\` | ရှေ့ဆုံးတွင် ထည့် |
| \`shift()\` | ရှေ့ဆုံးမှ ဖယ် |
| \`splice(i,n)\` | မည်သည့်နေရာမဆို ဖယ်/ထည့် |

### Functional Methods (array အသစ် return ပြန်သော)
| Method | ရည်ရွယ်ချက် |
|--------|--------|
| \`map(fn)\` | item တစ်ခုချင်း transform |
| \`filter(fn)\` | ကိုက်ညီသော items ရွေး |
| \`reduce(fn,init)\` | တစ်ခုတည်းသော value စုဆောင်း |
| \`find(fn)\` | ပထမဆုံးကိုက်ညီသော item |
| \`includes(x)\` | ရှိ/မရှိ စစ်ဆေး |`,

  'basics-8': `## Objects (အရာဝတ္ထုများ)

Key-value collections ဖြစ်သည်။ Keys သည် strings (သို့မဟုတ် Symbols)၊ values သည် မည်သည့်အရာမဆို ဖြစ်နိုင်သည်။

### Objects ဖန်တီးခြင်း
- **Literal**: \`{ key: value }\`
- **Factory function**: plain object ပြန်ပေးသည်
- **Class / Constructor**: \`new Person(...)\`

### Properties & Methods
- Dot notation: \`obj.name\`
- Bracket notation: \`obj["name"]\` — dynamic keys
- Method shorthand: \`{ greet() { ... } }\`

### Destructuring (ဖြုတ်ထုတ်ခြင်း)
\`const { name, age = 0 } = user;\` — rename: \`const { name: n } = user\`

### Spread & Rest
- Merge: \`const merged = { ...a, ...b }\`
- Rest: \`const { id, ...rest } = obj\`

### JSON Basics
- \`JSON.stringify(obj)\` — object မှ JSON string
- \`JSON.parse(str)\` — JSON string မှ object`,

  'basics-9': `## Document Object Model (DOM)

DOM သည် HTML page ၏ **tree ကဲ့သို့ representation** ဖြစ်သည်။ JavaScript သည် node တိုင်းကို dynamic ဖတ်/ပြောင်းလဲနိုင်သည်။

### Elements ရွေးချယ်ခြင်း
| Method | ပြန်ပေးသည် |
|--------|--------|
| \`getElementById("id")\` | Element တစ်ခု |
| \`querySelector(".class")\` | ပထမဆုံး match |
| \`querySelectorAll("p")\` | NodeList |

### Content ပြောင်းလဲခြင်း
- \`element.textContent = "..."\` — safe text
- \`element.innerHTML = "<b>...</b>"\` — HTML (XSS သတိပြုပါ)
- \`element.setAttribute("href", url)\`

### Styles & Classes
- \`element.style.color = "red"\`
- \`element.classList.add("active")\`
- \`element.classList.toggle("open")\`

### Elements ဖန်တီး/ဖယ်ရှားခြင်း
- \`document.createElement("div")\`
- \`parent.appendChild(child)\`
- \`element.remove()\``,

  'basics-10': `## Events (ဖြစ်ရပ်များ)

Events သည် **user actions** နှင့် browser notifications များကို တုံ့ပြန်ရန် JavaScript ကို ကူညီသည်။

### addEventListener
\`element.addEventListener(type, handler)\` — inline HTML \`onclick=...\` ထက် ဤနည်းကို အမြဲသုံးပါ။

### အဖြစ်များသော Event Types
| Category | Events |
|----------|--------|
| Mouse | \`click\`, \`dblclick\`, \`mouseover\`, \`mouseout\` |
| Keyboard | \`keydown\`, \`keyup\` |
| Form | \`submit\`, \`change\`, \`input\`, \`focus\`, \`blur\` |
| Window | \`load\`, \`resize\`, \`scroll\` |

### Event Object
- \`e.target\` — event ဖြစ်ပေါ်သော element
- \`e.currentTarget\` — listener ရှိသော element
- \`e.preventDefault()\` — default behavior ရပ်တန့်
- \`e.stopPropagation()\` — bubbling ရပ်တန့်

### Event Delegation
Parent တစ်ခုတွင် listener တစ်ခုသာ ထည့်ပြီး \`e.target\` ဖြင့် child ကို detect သည်။ Dynamic lists အတွက် ထိရောက်သည်။`,

  'basics-11': `## ခေတ်မီ JavaScript (ES6+)

ES6 (2015) နှင့် ထက်သာသော versions များတွင် အသုံးဝင်သော syntax အသစ်များ မိတ်ဆက်ခဲ့သည်။

### Template Literals
Backtick strings တွင် expressions ထည့်နိုင်: \`Hello \${name}!\` — multi-line text ကို ကောင်းစွာ ပံ့ပိုးသည်။

### Destructuring
- Array: \`const [a, b] = [1, 2];\`
- Object: \`const { x, y } = point;\`
- Defaults ဖြင့်: \`const { role = "viewer" } = user;\`

### Spread Operator \`...\`
- Arrays copy/merge: \`[...a, ...b]\`
- Objects copy/merge: \`{ ...obj1, ...obj2 }\`
- Array ကို function args အဖြစ် pass: \`Math.max(...nums)\`

### Rest Parameters \`...\`
ကျန် arguments များ စုဆောင်းသည်: \`function(a, b, ...rest)\`

### ES Modules
- \`export const x = 1;\` / \`export default fn\`
- \`import { x } from './module'\`

### Optional Chaining \`?.\`
\`user?.address?.city\` — null/undefined ဖြစ်နေလျှင် error မဟုတ်ဘဲ \`undefined\` ပြသည်။

### Nullish Coalescing \`??\`
\`value ?? "default"\` — value သည် \`null\` သို့မဟုတ် \`undefined\` ဖြစ်မှသာ default သုံးသည်။`,

  'basics-12': `## Asynchronous JavaScript

JS သည် **single-threaded** ဖြစ်သော်လည်း Event Loop မှတဆင့် async operations များကို blocking မဖြစ်ဘဲ ကိုင်တွယ်သည်။

### Sync vs Async
- **Sync** — ကုဒ် line by line run သည်၊ တစ်ကြောင်းချင်း စောင့်ရသည်
- **Async** — operations စတင်သည်၊ JS ဆက် run ပြီး ရလဒ်ရလာမှ ပြန်သည်

### Callbacks (ဟောင်းနွမ်းနည်းလမ်း)
Async လုပ်ငန်း ပြီးဆုံးသောအခါ run မည့် function ကို pass လုပ်သည်။ နက်ရှိုင်းသော nested callbacks သည် **callback hell** ဖြစ်နိုင်သည်။

### Promises
ကနောင် value တစ်ခုကို ကိုယ်စားပြုသော object ဖြစ်သည်။
States: **pending → fulfilled / rejected**

### async / await (ခေတ်မီနည်းလမ်း)
Async ကုဒ်ကို sync ကဲ့သို့ ဖတ်နိုင်အောင် ပြုလုပ်သည်။
- \`async function\` သည် အမြဲ Promise ပြန်ပေးသည်
- \`await\` သည် Promise settle မဖြစ်မချင်း execution ကို ရပ်တန့်သည်
- Error handling အတွက် \`try/catch\` သုံးပါ

### Fetch API
HTTP requests များအတွက် browser built-in API — Promise ပြန်ပေးသည်။`,

  'basics-13': `## Error Handling (အမှားများ ကိုင်တွယ်ခြင်း)

App crash မဖြစ်အောင် runtime errors များကို ကောင်းစွာ ကိုင်တွယ်ပါ။

### try / catch / finally
- **try** — error ဖြစ်နိုင်သော ကုဒ်
- **catch(err)** — error ကို ကိုင်တွယ်သည်
- **finally** — အမြဲ run သည် (cleanup ကုဒ်)

### Errors ပစ်ချခြင်း
- \`throw new Error("message")\` — generic
- \`throw new TypeError("...")\` — မှားသော type
- \`throw new RangeError("...")\` — range မှ ကျော်သော value

### Error Object Properties
- \`err.message\` — human-readable ဖော်ပြချက်
- \`err.name\` — error type ("TypeError", "RangeError"…)
- \`err.stack\` — full stack trace

### Debug နည်းလမ်းများ
- \`console.log\` / \`console.error\` / \`console.table\`
- \`console.time\` / \`console.timeEnd\` — performance တိုင်းတာမှု
- Chrome DevTools → **Sources** → breakpoints သတ်မှတ်
- \`debugger;\` statement — DevTools တွင် execution ရပ်တန့်သည်`,

  'basics-14': `## JavaScript နှင့် APIs

### API ဆိုတာ ဘာလဲ?
**Application Programming Interface** သည် systems နှစ်ခု communicate လုပ်ရန် contract ဖြစ်သည်။ REST APIs သည် JSON data ကို HTTP မှတဆင့် လဲလှယ်သည်။

### REST API Methods
| Method | လုပ်ဆောင်ချက် |
|--------|--------|
| GET | Data ဖတ်သည် |
| POST | Record အသစ် ဖန်တီးသည် |
| PUT / PATCH | Record update လုပ်သည် |
| DELETE | Record ဖယ်ရှားသည် |

**HTTP Status Codes**: \`200\` OK · \`201\` Created · \`400\` Bad Request · \`401\` Unauthorized · \`404\` Not Found · \`500\` Server Error

### Fetch ဖြင့် Requests လုပ်ခြင်း
1. \`fetch(url, options)\` ခေါ်သည်
2. Response object ကို await လုပ်သည်
3. Parse မလုပ်မီ \`res.ok\` စစ်ဆေးသည်
4. \`await res.json()\` ဖြင့် parse လုပ်သည်

### JSON ဖြင့် လုပ်ဆောင်ခြင်း
- ရယူခြင်း: \`await res.json()\` က body ကို parse လုပ်သည်
- ပို့ခြင်း: request body အတွက် \`JSON.stringify(data)\`

### Google Sheets ကို API အဖြစ် သုံးခြင်း
Sheet ကို publish လုပ်ပြီး Sheets API v4 မှတဆင့် rows ကို JSON အဖြစ် access လုပ်နိုင်သည် — backend မလိုဘဲ။`,

  'basics-15': `## Mini Projects (သေးငယ်သော Projects များ)

လေ့လာခဲ့သည့်အရာများကို လက်တွေ့ real-world projects ငယ်များတွင် အသုံးချပါ။

### Project Ideas (Project အကြံဥာဏ်များ)
1. **To-Do List App** — tasks ထည့်ခြင်း၊ ပြီးဆုံးမှတ်ခြင်း၊ ဖျက်ခြင်း၊ localStorage ဖြင့် သိမ်းဆည်းခြင်း
2. **Calculator** — clean button UI ဖြင့် ဂဏန်းနှစ်ခု တွက်ချက်ခြင်း
3. **Weather API App** — public API ဖြင့် မြို့နာမည်ထည့်၍ ရာသီဥတုဒေတာ ရယူခြင်း
4. **Form Validation** — email, password, required fields ကို real-time စစ်ဆေးခြင်း
5. **Dynamic UI** — data array မှ cards/lists render လုပ်ခြင်း

### အသုံးပြုမည့် Key Concepts
- DOM manipulation — elements ဖန်တီး၊ update၊ ဖယ်ရှားခြင်း
- Event listeners — click, input, submit events
- fetch + async/await — live API calls
- localStorage — sessions မတိုင်မီ data သိမ်းဆည်းခြင်း
- Array methods — map, filter, find

### တည်ဆောက်ရန် Tips
1. HTML structure ကို ဦးစွာ ပြုလုပ်ပါ
2. Basic layout အတွက် CSS ထည့်ပါ
3. JS ကို သေးငယ်သော၊ test လုပ်နိုင်သော step များဖြင့် ချိတ်ဆက်ပါ
4. ရှေ့တစ်ဆင့် ဆက်မသွားမီ feature တစ်ခုချင်း test လုပ်ပါ`,

  'basics-16': `## Final Project (နောက်ဆုံး Project)

သင်လေ့လာခဲ့သည့်အရာ အားလုံးကို ပေါင်းစပ်ပြီး web application တစ်ခု တည်ဆောက်ပါ။

### Project: API Dashboard
Mini dashboard တည်ဆောက်ပါ:
1. **Fetch** — public API မှ posts ရယူသည်
2. **Display** — cards အဖြစ် ပြသသည် (title + body)
3. **Filter** — real-time search term ဖြင့် စစ်ထုတ်သည်
4. **Show** — loading နှင့် error states ပြသသည်
5. **Persist** — localStorage တွင် favorites list သိမ်းဆည်းသည်

### သရုပ်ပြသော Skills များ
- async / await + Fetch API
- DOM manipulation — dynamic card ဖန်တီးခြင်း
- Event listeners — search input
- Error handling — try/catch
- localStorage — favorites
- Array methods — filter, map

### အခြား Project Ideas
- **Task Manager** — categories နှင့် due dates ပါသော full CRUD
- **Notes App** — localStorage ဖြင့် notes ရေးခြင်း၊ edit လုပ်ခြင်း၊ ဖျက်ခြင်း
- **Small E-commerce Front-end** — product grid, cart, checkout form`,

  /* ── Control Flow ─────────────────────────────────────────────────────────── */

  'cf-1': `## Conditional Statements (အခြေအနေစစ်ဆေးမှုများ)

### if / else if / else
အခြေခံ control structure ဖြစ်သည်။ Condition သည် truthy သို့မဟုတ် falsy ဖြစ်ခြင်းအပေါ်မူတည်၍ ကုဒ်run သည်။

### Ternary Operator
တိုတောင်းသော one-liner: \`condition ? valueIfTrue : valueIfFalse\`

### Switch Statement
တန်ဖိုးတစ်ခုကို possibilities အများနှင့် နှိုင်းယှဉ်သောအခါ အသုံးဝင်သည်။

### Truthy & Falsy Values
**Falsy**: \`false\`, \`0\`, \`""\`, \`null\`, \`undefined\`, \`NaN\`

**Truthy**: ကျန်သည့်အရာ အားလုံး၊ \`[]\`, \`{}\`, \`"0"\` အပါအဝင်`,

  'cf-2': `## JavaScript Loops (ထပ်ခါတလဲလဲ လုပ်ဆောင်ခြင်း)

### for loop
Initializer, condition နှင့် increment ဖြင့် classic iteration ဖြစ်သည်။

### while loop
Condition true ဖြစ်နေသမျှ run သည်။ Infinite loop ဖြစ်ခြင်းမှ သတိပြုပါ!

### for...of (ES6+)
Arrays, strings, Maps, Sets — **iterable** values များကို iterate လုပ်သည်။

### for...in
Object ၏ **enumerable property keys** ကို iterate လုပ်သည်။

### Array methods (ပိုမိုသင့်တော်သော)
- \`forEach\` — iterate
- \`map\` — transform
- \`filter\` — select
- \`reduce\` — accumulate`,

  'cf-3': `## Control Flow Quiz (စစ်ဆေးမှု)

Conditionals နှင့် Loops ဆိုင်ရာ သင်၏ နားလည်မှုကို စစ်ဆေးပါ။`,

  /* ── Functions ───────────────────────────────────────────────────────────── */

  'fn-1': `## JavaScript တွင် Functions

Functions သည် **first-class citizens** ဖြစ်သည် — variables တွင် သိမ်းနိုင်ခြင်း၊ arguments အဖြစ် pass လုပ်နိုင်ခြင်း၊ functions မှ return ပြန်နိုင်ခြင်း။

### Function Declaration
Hoisted — define မလုပ်မီ ခေါ်နိုင်သည်။

### Arrow Functions (ES6+)
တိုတောင်းသော syntax ဖြစ်သည်။ မိမိ၏ **\`this\` binding မရှိ**ပါ။

### Default Parameters
Arguments မ pass လုပ်သောအခါ fallback values ပေးသည်။

### Rest Parameters
\`...rest\` သည် ကျန် arguments များကို array ထဲ စုဆောင်းသည်။`,

  'fn-2': `## Scope နှင့် Closures

### Lexical Scope
Function ၏ scope ကို ၎င်းကို **define** လုပ်သောနေရာ မှ သတ်မှတ်သည်၊ ခေါ်သောနေရာမဟုတ်ပါ။

### Closure
Inner function သည် outer function return ပြန်ပြီးသည့်တိုင် outer function ၏ variables များကို **access ဆက်လုပ်နိုင်** သည်။

### Closures ဘာကြောင့် အရေးကြီးသလဲ
- **Data privacy** — private variables
- **Factory functions** — customize လုပ်ထားသော functions ဖန်တီးသည်
- **Memoization** — ရလဒ်များ cache လုပ်သည်
- **Event handlers** — state သိမ်းဆည်းသည်`,

  'fn-3': `## Higher-Order Functions (မြင့်မားသော Function များ)

**Higher-order function** သည်:
1. Function ကို argument အဖြစ် လက်ခံသည်
2. Function ကို result အဖြစ် return ပြန်သည်

### Built-in HOFs
- \`Array.map()\` — element တစ်ခုချင်း transform လုပ်သည်
- \`Array.filter()\` — ကိုက်ညီသော elements ကို ထိန်းသည်
- \`Array.reduce()\` — value တစ်ခု စုဆောင်းသည်
- \`Array.find()\` — ပထမဆုံး match ကို ရှာသည်
- \`Array.every()\` / \`Array.some()\` — conditions စစ်ဆေးသည်`,

  /* ── Arrays & Objects ────────────────────────────────────────────────────── */

  'ao-1': `## Array Methods (နက်ရှိုင်းစွာ လေ့လာမှု)

### Mutating (မူရင်းပြောင်းလဲသော)
- \`push\` / \`pop\` — နောက်ဆုံး
- \`unshift\` / \`shift\` — ရှေ့ဆုံး
- \`splice\` — မည်သည့်နေရာမဆို
- \`sort\` / \`reverse\`

### Non-mutating (array အသစ် return ပြန်သော)
- \`slice\` — portion ထုတ်သည်
- \`concat\` — ပေါင်းစပ်သည်
- \`flat\` / \`flatMap\` — flatten လုပ်သည်
- \`map\`, \`filter\`, \`reduce\`
- \`find\`, \`findIndex\`
- \`includes\`, \`indexOf\``,

  'ao-2': `## Objects နှင့် Destructuring

Objects သည် **key-value stores** ဖြစ်သည်။ Keys သည် strings (သို့မဟုတ် Symbols)၊ values သည် မည်သည့်အရာမဆို ဖြစ်နိုင်သည်။

### Shorthand (ES6)
\`{ name: name }\` အစား \`{ name }\` ကို သုံးနိုင်သည်

### Destructuring (ဖြုတ်ထုတ်ခြင်း)
Arrays သို့မဟုတ် objects မှ values ကို distinct variables ထဲ unpack လုပ်သည်။

### Spread & Rest
- **Spread** \`{...obj}\` — shallow copy / merge
- **Rest** \`{key, ...rest}\` — ကျန်သည်များ စုဆောင်းသည်

### Optional Chaining \`?.\`
Deeply nested properties ကို safely access လုပ်သည်။

### Nullish Coalescing \`??\`
Left side သည် \`null\`/\`undefined\` ဖြစ်မှသာ right side ကို return ပြန်သည်။`,

  /* ── Async JavaScript ────────────────────────────────────────────────────── */

  'async-1': `## JavaScript Async ကိုင်တွယ်ပုံ

JavaScript သည် **single-threaded** ဖြစ်သော်လည်း Event Loop မှတဆင့် blocking မဖြစ်ဘဲ async ကို ကိုင်တွယ်သည်။

### Components
1. **Call Stack** — ကုဒ် execute ဖြစ်သောနေရာ (LIFO)
2. **Web APIs** — browser: \`setTimeout\`, \`fetch\`, DOM events
3. **Callback Queue** (macro-task) — ပြီးဆုံးသော callbacks စောင့်နေသောနေရာ
4. **Microtask Queue** — Promise callbacks၊ အမြင့်ဆုံး priority
5. **Event Loop** — stack ကွက်လပ်ဖြစ်သောအခါ tasks ကို stack သို့ ရွှေ့သည်

### Execution Order
1. Synchronous ကုဒ် ဦးစွာ
2. Microtasks (Promises) နောက်
3. Macro-tasks (setTimeout) နောက်ဆုံး`,

  'async-2': `## Promises

\`Promise\` သည် **ယခု၊ နောင်၊ သို့မဟုတ် ဘယ်တော့မှ** မရနိုင်သော value ကို ကိုယ်စားပြုသည်။

### States (အခြေအနေများ)
- **Pending** — ကနဦး
- **Fulfilled** — value ဖြင့် resolve ဖြစ်သည်
- **Rejected** — reason ဖြင့် reject ဖြစ်သည်

### Methods
- \`.then()\` — result ကိုင်တွယ်သည်
- \`.catch()\` — error ကိုင်တွယ်သည်
- \`.finally()\` — အမြဲ run သည်

### Static Helpers
- \`Promise.all()\` — အားလုံး ပြီးဆုံးရန် စောင့်သည်
- \`Promise.allSettled()\` — မည်သည့်ကိစ္စဆိုဆို စောင့်သည်
- \`Promise.race()\` — ပထမဆုံး wins
- \`Promise.any()\` — ပထမဆုံး fulfilled wins`,

  'async-3': `## async / await

Promises ၏ syntactic sugar — sync ကဲ့သို့ ဖတ်နိုင်သော async ကုဒ်ဖြစ်သည်။

### Rules
- \`async\` mark လုပ်ထားသော function သည် **Promise ကို အမြဲ return ပြန်သည်**
- \`await\` သည် async ထဲတွင် Promise settle မဖြစ်မချင်း ရပ်တန့်သည်
- \`await\` သည် \`async\` functions ထဲတွင်သာ အလုပ်လုပ်သည်

### Error Handling
Synchronous ကဲ့သို့ ဖတ်နိုင်သော error handling အတွက် \`try/catch\` သုံးပါ။

### Parallel
Independent ဖြစ်သောအခါ sequentially \`await\` မလုပ်ပါနှင့် — \`Promise.all\` သုံးပါ။`,

  /* ── DOM & Events ────────────────────────────────────────────────────────── */

  'dom-1': `## Document Object Model

DOM သည် HTML document ၏ **tree-like representation** ဖြစ်သည်။ JavaScript သည် dynamic ဖတ်/ပြောင်းလဲနိုင်သည်။

### Elements ရွေးချယ်ခြင်း
| Method | ပြန်ပေးသည် |
|--------|--------|
| \`getElementById\` | Element တစ်ခု |
| \`querySelector\` | ပထမဆုံး match |
| \`querySelectorAll\` | NodeList |

### ပြောင်းလဲခြင်း
- \`textContent\` — safe text
- \`innerHTML\` — HTML string ⚠️ XSS ကို သတိပြုပါ
- \`style.property\` — inline CSS
- \`classList.add/remove/toggle\` — CSS classes
- \`setAttribute\` — HTML attributes`,

  'dom-2': `## Events (ဖြစ်ရပ်ကိုင်တွယ်ခြင်း)

Events သည် **user actions** နှင့် browser notifications များကို တုံ့ပြန်သည်။

### addEventListener
ခေတ်မီနည်းလမ်း — inline HTML event attributes ကို ရှောင်ကြဉ်ပါ။

### Event Object
- \`e.target\` — event ဖြစ်ပေါ်သော element
- \`e.currentTarget\` — listener ရှိသော element
- \`e.preventDefault()\` — default behavior ရပ်တန့်
- \`e.stopPropagation()\` — bubbling ရပ်တန့်

### Event Delegation
Parent တွင် listener တစ်ခုသာ ထည့်ပြီး \`e.target\` ဖြင့် click ဖြစ်ပေါ်သော child ကို detect သည်။ Dynamic lists အတွက် ထိရောက်သည်။`,

  /* ── ES6+ Modern JS ──────────────────────────────────────────────────────── */

  'es6-1': `## JavaScript တွင် Classes

ES6 classes သည် prototype-based inheritance အတွက် cleaner syntax ပေးသည်။ အခြေခံမူအရ prototypes ဆက်ရှိသည်။

### Features
- \`constructor\` — initialization
- Instance နှင့် **static** methods
- **Getters / Setters** — computed properties
- \`extends\` + \`super\` — inheritance

### Private Fields (ES2022)
\`#\` ဖြင့် prefix လုပ်ပြီး truly private ဖြစ်သည်: \`#balance\``,

  'es6-2': `## ES Modules

Modules သည် ကုဒ်ကို files များသို့ ခွဲထုတ်ပြီး လိုအပ်သည်ကို ထုတ်ဖော်သည်။

### Exporting
- **Named** — file တစ်ခုတွင် exports အများ
- **Default** — file တစ်ခုတွင် primary export တစ်ခု

### Importing
- \`import { name } from './module'\` — named
- \`import Default from './module'\` — default
- \`import * as ns from './module'\` — namespace
- \`import('./module')\` — dynamic (lazy)

### ကောင်းကျိုးများ
- **Encapsulation** — private details ကို private ထိန်းသည်
- **Tree-shaking** — bundlers သည် unused ကုဒ်ကို ဖယ်ရှားသည်`,
};
