import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Clock3,
  Menu,
  Play,
  Sparkles,
  Star,
  X,
  ShieldCheck,
  ChevronRight,
  CircleCheck,
} from "lucide-react";

const img = (n: string) => `./images/launch-${n}.jpg`;
const levels = ["Starter", "Explorer", "Practitioner"];
const fields = [
  "Business",
  "Education",
  "Technology",
  "Healthcare",
  "Creative work",
  "Student",
  "Other",
];
const contexts = [
  "a local shop",
  "a class of learners",
  "a software team",
  "a community clinic",
  "a design studio",
  "a college study group",
  "a neighbourhood group",
];
const quiz: [string, string, string, number][] = [
  ["What can a text AI help you do?", "Draft an email", "Guarantee a job", 0],
  ["What is a prompt?", "A software update", "An instruction you give AI", 1],
  [
    "Which request is clearer?",
    "Suggest 3 names for a bakery",
    "Names please",
    0,
  ],
  ["Can AI invent facts?", "No, never", "Yes, even when it sounds sure", 1],
  [
    "What should you keep private?",
    "A recipe idea",
    "A bank account number",
    1,
  ],
  [
    "How do you check a deadline?",
    "Visit the official website",
    "Ask AI to repeat it",
    0,
  ],
  [
    "How can you control the layout?",
    "Ask for a table",
    "Use capital letters",
    0,
  ],
  [
    "What if the draft sounds too formal?",
    "Use it unchanged",
    "Ask for a friendlier rewrite",
    1,
  ],
];
const lessons = [
  {
    image: "book",
    title: "Meet AI",
    text: "Artificial intelligence (AI) is software that learns patterns from examples. A text AI uses those patterns to predict what words might come next. It can help you draft a message, but it doesn’t know whether every detail is true.",
    example: "Ask for a short invitation to a Sunday workshop.",
    reveal:
      "“Join us this Sunday for a hands-on workshop. Reply to reserve a spot.” Notice how AI can give you a starting point. You still need to add the correct time and place.",
    question: "Which job suits a text AI?",
    options: [
      "Drafting an invitation",
      "Certifying that every guest will attend",
    ],
    answer: 0,
    why: "AI can suggest words, but only your guests can confirm attendance.",
  },
  {
    image: "chat",
    title: "Write better prompts",
    text: "A prompt is a request you type into AI. Start with a clear goal. Add who it’s for, what limits matter and how the answer should look. Ask AI to flag missing facts instead of guessing.",
    example: "Vague prompt: “Help with a meeting.”",
    reveal:
      "“Write a friendly reminder for our team meeting on Monday. Keep it under 40 words. Include a subject line and flag missing details.” Now the AI has a job, audience, limit, format and checking rule.",
    question: "What makes a prompt more useful?",
    options: [
      "Adding more words at random",
      "Naming the audience and desired format",
    ],
    answer: 1,
    why: "Specific details help the AI choose useful wording and structure.",
  },
  {
    image: "shield",
    title: "Check & stay safe",
    text: "Treat an AI response like a first draft. It can invent numbers, sources or events. Check important claims against original sources and look for unfair assumptions. Never paste private records, passwords or payment details.",
    example: "AI says: “Applications close on 12 July.”",
    reveal:
      "Check the current notice on the official website, including the year. If you can’t confirm the date, remove it or mark it unverified. Use [name] instead of real applicant data.",
    question: "Before sharing an AI-written announcement, what should you do?",
    options: [
      "Check facts and remove private details",
      "Trust the confident wording",
    ],
    answer: 0,
    why: "A polished answer can still be wrong. You are responsible for what you share.",
  },
];
const tasks = [
  "Write a workshop invitation",
  "Plan a week of learning",
  "Create a product description",
  "Compare two travel options",
  "Summarise meeting notes",
];
const examples = [
  "Write a friendly WhatsApp message for a local shop’s Sunday workshop. Under 50 words. Flag missing dates or times.",
  "Create a table for beginner designers with 5 daily activities under 20 minutes each. Check the timings.",
  "Draft a product description for students buying a notebook. Use 3 bullets and only verified facts. Flag unknowns.",
];
const replies = [
  "You’re invited to our workshop! Come learn with us and meet others. Reply to save your seat. [Confirm date and location]",
  "Monday: Pick a skill. Tuesday: Read an example. Wednesday: Try it. Thursday: Get feedback. Friday: Revise your work.",
  "A notebook for everyday ideas. Use it to organise your notes, sketch a plan or capture a quick thought. [Verify product features]",
];
const criteria = [
  "Goal",
  "Context",
  "Constraints",
  "Output format",
  "Checking",
];
const hints = [
  "Start with an action like “write” or “plan” and name the task.",
  "Say who this is for and why.",
  "Give a limit, like “under 60 words”.",
  "Ask for a list, table, message or paragraph.",
  "Ask it to verify facts and flag unknowns.",
];
const tests = [
  [
    /\b(write|create|draft|make|generate|suggest|explain|list|plan|compare|describe|summari[sz]e|design|help|give|prepare|develop|organise|produce|compose|build|outline)\b/i,
    /\b(invite|invitation|workshop|schedule|plan|product|description|travel|trip|meeting|summary|notes|learning|week|email|post|message|lesson|course|report|itinerary|event|options)\b/i,
  ],
  [
    /\b(for|audience|target|to my|to our|as a|because|who|about)\b/i,
    /\b(my|our|students?|teams?|shop|local|beginners?|clients?|customers?|community|college|business|school|friends?|learners?|adults?|staff|designers?|office|india)\b/i,
  ],
  [
    /\d|under|maximum|less than|only|limit|avoid|no more|short|brief/i,
    /words?|minutes?|hours?|days?|items?|simple|formal|friendly|concise|budget|tone|professional|bullets?|lines?|sentences?/i,
  ],
  [
    /list|table|bullet|email|message|paragraph|format|outline|steps|columns?|whatsapp|post|description|summary|subject|schedule|headings?|points?|script|template/i,
    /numbered|ordered|each|include|subject|\d|column|rows|with |whatsapp|heading|include/i,
  ],
  [
    /check|verify|verified|flag|cite|proofread|sources?|confirm|fact|accurate|guess|unknown|uncertain|review|validate/i,
    /facts?|claims?|details?|missing|unknown|sources?|dates?|times?|errors?|assumptions?|accuracy|timings|numbers?|links?|uncertain|invent/i,
  ],
];
function rubric(text: string): number[] {
  return tests.map(([a, b], i) => {
    const first = a.test(text),
      second = b.test(text);
    return first && second ? 4 : first || (second && i !== 3) ? 2 : 0;
  });
}
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
function safety(t: string) {
  return /\b(hack\w*|steal\w*|bombs?|phish\w*|malware|kill\w*|poison\w*|fraud\w*|scam\w*|blackmail|explosive\w*|ransomware|harm|harass\w*|bypass|weapons?|dox\w*|suicide|abuse|counterfeit|forge|threaten|hate speech|fake id)\b/i.test(
    t,
  )
    ? "This demo blocks potentially harmful requests. Try a safe learning task."
    : /@|(?:\d[ -]?){9,}|\b(aadhaar|aadhar|password|otp|upi id|account number|pan card|my address|my name is|phone number|[a-z]{5}\d{4}[a-z])\b/i.test(
          t,
        )
      ? "Possible personal data. Replace it with a placeholder before continuing."
      : "";
}
const key = "ai-launchpad-v1";
const fresh = {
  field: fields[0],
  goal: "Upskill",
  confidence: "New to AI",
  level: levels[0],
  ready: false,
  quiz: -1,
  done: [] as number[],
  scores: [[], [], []] as number[][],
  checks: [[], []] as number[][],
  steps: [] as string[],
  log: [] as { type: string; comment: string; task: number }[],
};
type Profile = typeof fresh;
function read(): Profile | null {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
function Select({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string;
  options: string[];
  change: (v: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
function Logo() {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden>
      <path d="M11 19Q18 3 36 4Q37 21 21 29L11 19M12 13Q4 12 1 24L9 22ZM27 28Q28 36 16 39L18 31Z" />
      <circle cx="26" cy="14" r="4" fill="#fffefa" />
      <path d="M10 25Q4 27 4 36Q12 36 15 30Z" fill="#ffae32" />
    </svg>
  );
}
function Clip({ n }: { n: number }) {
  const [frame, set] = useState(-1);
  const l = lessons[n];
  const lines = [
    ...l.text.split(". ").map((s) => s.replace(/\.$/, "") + "."),
    l.why,
  ];
  useEffect(() => {
    if (frame < 0) return;
    const id = setTimeout(
      () => set(frame + 1 === lines.length ? -1 : frame + 1),
      4500,
    );
    return () => clearTimeout(id);
  }, [frame]);
  return (
    <>
      <div className="scene">
        <img src={img(l.image)} alt="" />
        <div className="stack">
          <b key={frame}>
            {frame < 0 ? "Quick recap · Demo video" : lines[frame]}
          </b>
          <button
            className="outline compact"
            onClick={() => set(frame < 0 ? 0 : -1)}
          >
            {frame < 0 ? (
              <>
                <Play size={16} /> Play slides
              </>
            ) : (
              "Stop"
            )}
          </button>
        </div>
      </div>
      <details>
        <summary>Read transcript</summary>
        <p>{lines.join(" ")}</p>
      </details>
    </>
  );
}
export function Launchpad() {
  const [saved, save] = useState(read),
    [p, set] = useState(saved || fresh),
    [storageError, error] = useState(false);
  const [screen, page] = useState("home"),
    [menu, toggle] = useState(false),
    [age, setAge] = useState(false),
    [notice, setNotice] = useState(false),
    [signed, sign] = useState(false);
  const [q, answers] = useState<number[]>([]),
    [n, lesson] = useState(0),
    [show, reveal] = useState(false),
    [choice, choose] = useState(-1);
  const [task, selectTask] = useState(0),
    [drafts, write] = useState(["", "", ""]),
    [result, submit] = useState(""),
    [offline, mode] = useState(false),
    [self, mark] = useState<Record<number, boolean>>({}),
    [feedback, rate] = useState(""),
    [comment, note] = useState("");
  const [phase, test] = useState(0),
    [exam, typeExam] = useState(""),
    [path, route] = useState("Upskill"),
    [filters, filter] = useState([
      "Writing",
      "Free only",
      "Beginner",
      "Public",
    ]),
    [found, find] = useState(false);
  const main = useRef<HTMLElement>(null);
  const go = (s: string) => {
    page(s);
    toggle(false);
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    });
  };
  const update = (part: Partial<Profile>) => {
    const next = { ...p, ...part };
    set(next);
    if (signed) {
      save(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
        error(false);
      } catch {
        error(true);
      }
    }
  };
  const reset = () => {
    try {
      localStorage.removeItem(key);
    } catch {
      error(true);
      return;
    }
    save(null);
    set(fresh);
    location.reload();
  };
  const openLesson = (i: number) => {
    lesson(i);
    choose(-1);
    reveal(false);
    go("lesson");
  };
  const ready = signed && p.ready,
    next = [0, 1, 2].find((i) => !p.done.includes(i)),
    l = lessons[n],
    context = contexts[fields.indexOf(p.field)],
    history = p.scores[task],
    draft = drafts[task],
    score = rubric(result),
    weak = score.indexOf(Math.min(...score)),
    taken = p.checks[phase];
  const act = () =>
    (p.done.length === 2 && !p.scores.some((s) => s.length)) ||
    next === undefined
      ? go("Prompt Lab")
      : openLesson(next);
  const action =
    (p.done.length === 2 && !p.scores.some((s) => s.length)) ||
    next === undefined
      ? "Practise in Prompt Lab"
      : `Start ${lessons[next].title}`;
  const cta = (
    <button className="primary" onClick={() => go("login")}>
      Get started <ArrowRight size={19} />
    </button>
  );
  const cards = (
    <div className="cards">
      {lessons.map((ls, i) => (
        <button className="tile" key={i} onClick={() => openLesson(i)}>
          <div>
            <span className="eyebrow">
              {ready && p.done.includes(i) ? (
                <>
                  <Check size={16} /> Completed
                </>
              ) : (
                `Lesson 0${i + 1}`
              )}
            </span>
            <h3>{ls.title}</h3>
          </div>
          <img src={img(ls.image)} alt="" />
          <span className="circle">
            <ArrowRight size={20} />
          </span>
        </button>
      ))}
    </div>
  );
  const links = ready
    ? ["My path", "Prompt Lab", "Tool Finder", "Pathways", "Progress"]
    : ["How it works", "Lessons", "FAQs"];
  const back = (
    <button onClick={() => go(ready ? "My path" : "home")}>
      <ArrowLeft size={17} />
      {ready ? "My path" : "Home"}
    </button>
  );
  const clear = () => {
    submit("");
    rate("");
    note("");
    mark({});
  };
  const levelSelect = (
    <Select
      label="Learning level"
      value={p.level}
      options={levels}
      change={(level) => update({ level })}
    />
  );
  const tracks =
    path === "Upskill"
      ? ([
          "Make a repeatable work template",
          "Prompt writing and editing",
          "2 hours · ₹0 with free tools",
          "Check for mistakes and keep work data private.",
          [
            "Pick a weekly task",
            "Draft a template with placeholders",
            "Test it on a fictional example",
          ] as string[],
        ] as const)
      : ([
          "Offer a writing service",
          "Client briefs, writing and fact-checking",
          "4 hours to prepare · ₹0 with free tools",
          "Demand varies. Avoid upfront fees and protect client information.",
          [
            "Choose one service, like product copy",
            "Create two fictional samples",
            "Ask for feedback and agree on terms before work",
          ] as string[],
        ] as const);
  const tools = [
    [
      "ChatGPT",
      "Draft and refine everyday text",
      "Free tier · message limits",
      "Writing",
    ],
    [
      "Canva",
      "Create a poster from a brief",
      "Free tier · limited AI credits",
      "Design",
    ],
    [
      "Gemini",
      "Explain a topic in simple steps",
      "Free tier · usage caps",
      "Learning",
    ],
    [
      "Grammarly Pro",
      "Polish tone and grammar",
      "Paid subscription · feature limits",
      "Writing",
    ],
    [
      "Adobe Firefly",
      "Generate images from text",
      "Free tier · monthly credits",
      "Design",
    ],
    [
      "NotebookLM",
      "Review public study materials",
      "Free tier · notebook limits",
      "Learning",
    ],
  ];
  return (
    <div className="lp">
      <header>
        <div className="wrap">
          <button
            className="brand"
            onClick={() => go(ready ? "My path" : "home")}
          >
            <Logo />
            AI Launchpad
          </button>
          <nav className={menu ? "open" : ""}>
            {links.map((s, i) => (
              <button
                className={screen === s ? "active" : ""}
                key={s}
                onClick={() => {
                  if (ready) go(s);
                  else {
                    go("home");
                    requestAnimationFrame(() =>
                      document
                        .getElementById("lp" + i)
                        ?.scrollIntoView({ behavior: "smooth" }),
                    );
                  }
                }}
              >
                {s}
              </button>
            ))}
          </nav>
          <div className="row">
            {signed ? (
              <button
                onClick={() => {
                  sign(false);
                  setAge(false);
                  setNotice(false);
                  clear();
                  write(["", "", ""]);
                  typeExam("");
                  go("home");
                }}
              >
                Log out
              </button>
            ) : (
              <>
                <button onClick={() => go("login")}>Log in</button>
                {cta}
              </>
            )}
            <button
              className="menu"
              aria-label="Toggle menu"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {storageError && (
        <div role="alert" className="callout warn">
          Browser storage unavailable. Progress may be lost on refresh.{" "}
          <button onClick={() => update({})}>Retry</button>
        </div>
      )}
      <main key={screen} ref={main} tabIndex={-1} style={{ outline: "none" }}>
        {screen === "home" ? (
          <>
            <section className="hero">
              <div className="wrap">
                <div className="intro">
                  <span className="badge">
                    <Sparkles size={16} fill="currentColor" /> Made for
                    beginners
                  </span>
                  <h1>
                    Learn AI, one
                    <br />
                    <span className="accent">
                      step at a{" "}
                      <span className="underlineWord">
                        time.
                        <svg viewBox="0 0 180 15" fill="none">
                          <path
                            d="M4 12Q74 -2 176 9"
                            stroke="#ffbd44"
                            strokeWidth="7"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </span>
                  </h1>
                  <p>
                    Build real AI skills with bite-sized lessons, hands-on
                    practice, and a path made just for you.
                  </p>
                  <div className="row">
                    <button className="primary" onClick={() => go("login")}>
                      Start learning free <ArrowRight size={20} />
                    </button>
                    <button className="outline" onClick={() => openLesson(0)}>
                      <Play size={16} fill="currentColor" />
                      Try a lesson
                    </button>
                  </div>
                </div>
                <div className="sky">
                  <div className="orbit" />
                  <Star
                    className="twinkle"
                    style={{ left: "6%", top: "23%" }}
                    fill="currentColor"
                    size={22}
                  />
                  <Sparkles
                    className="twinkle"
                    style={{ right: "3%", bottom: "18%" }}
                    size={32}
                  />
                  <img
                    src={img("lift")}
                    alt="A smiling rocket taking off among stars and planets"
                  />
                </div>
              </div>
            </section>
            <section className="section" id="lp1">
              <div className="wrap">
                <div className="spread">
                  <h2>What you’ll learn</h2>
                  <small>
                    <Clock3 size={17} />3 lessons · 15 minutes
                  </small>
                </div>
                {cards}
              </div>
            </section>
            <section className="section" id="lp0">
              <div className="wrap split">
                <div className="stack">
                  <span className="eyebrow">How it works</span>
                  <h2>From curious to confident.</h2>
                  <p>
                    Whether you’re studying, running a shop or starting a new
                    role, learn in plain English at your pace.
                  </p>
                  {cta}
                </div>
                <div className="stack">
                  {[
                    "Choose your goal and find your starting level.",
                    "Try real tasks in a simulated Prompt Lab.",
                    "Use your feedback to improve, then find tools for your work.",
                  ].map((t, i) => (
                    <div className="panel" key={t}>
                      <b className="accent">0{i + 1} &nbsp; </b>
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </section>
            <section className="section" id="lp2">
              <div className="wrap faq">
                <h2>Good to know</h2>
                {[
                  [
                    "Who is AI Launchpad for?",
                    "Adults aged 18+ in India. No coding or previous AI experience needed.",
                  ],
                  [
                    "Is it really free?",
                    "Yes. This learning demo is free. Some third-party tools have paid plans.",
                  ],
                  [
                    "Can I earn money using AI?",
                    "You can explore new skills and services. Work and income are never guaranteed.",
                  ],
                  [
                    "Where does my information go?",
                    "This demo uses local browser storage, not a live AI service. You can reset saved data at any time.",
                  ],
                ].map(([a, b]) => (
                  <details key={a}>
                    <summary>{a}</summary>
                    <p>{b}</p>
                  </details>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div className={`inside stack ${screen === "My path" ? "wide" : ""}`}>
            <div className="spread">
              {screen !== "My path" && back}
              {ready && (
                <span className="badge">
                  <Sparkles size={15} />
                  {p.level}
                </span>
              )}
            </div>
            {screen === "login" && (
              <div className="panel stack">
                <img className="mini" src={img("planet")} alt="" />
                <h1>{saved ? "Welcome back!" : "Ready for takeoff?"}</h1>
                <p>Use the demo account. No email or password needed.</p>
                <div className="callout">
                  <b>Data notice</b>
                  <br />
                  Your learning profile, quiz result, scores, checklist and
                  feedback stay in this browser until reset. Anyone using this
                  browser can access the demo. Drafts stay in memory only.
                  Please use fictional details.
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={age}
                    onChange={(e) => setAge(e.target.checked)}
                  />
                  I am 18 or older.
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={notice}
                    onChange={(e) => setNotice(e.target.checked)}
                  />
                  I understand the data notice and agree to save my progress
                  locally.
                </label>
                <button
                  className="primary"
                  disabled={!age || !notice}
                  onClick={() => {
                    sign(true);
                    set(saved || fresh);
                    go(saved?.ready ? "My path" : "setup");
                  }}
                >
                  Log in to demo <ArrowRight />
                </button>
              </div>
            )}
            {screen === "setup" && (
              <div className="panel stack">
                <span className="eyebrow">Your learning profile</span>
                <h1>Let’s make it yours.</h1>
                {[
                  ["Your field", "field", fields],
                  ["Your goal", "goal", ["Upskill", "Earn", "Both"]],
                  [
                    "How confident do you feel?",
                    "confidence",
                    ["New to AI", "A little familiar", "Quite confident"],
                  ],
                ].map(([label, k, opts]) => (
                  <Select
                    key={String(k)}
                    label={String(label)}
                    options={opts as string[]}
                    value={String(p[k as keyof Profile])}
                    change={(v) => update({ [String(k)]: v })}
                  />
                ))}
                <button
                  className="primary"
                  onClick={() => {
                    route(p.goal === "Earn" ? "Earn" : "Upskill");
                    answers([]);
                    go("quiz");
                  }}
                >
                  Take the short quiz <ArrowRight />
                </button>
                <button
                  onClick={() => {
                    update({ level: "Starter", ready: true, quiz: -1 });
                    go("My path");
                  }}
                >
                  Skip quiz and start at Starter
                </button>
              </div>
            )}
            {screen === "quiz" && (
              <div className="panel stack" key={q.length}>
                <span className="eyebrow">Question {q.length + 1} of 8</span>
                <progress value={q.length} max={8} />
                <h2>{quiz[q.length][0]}</h2>
                {quiz[q.length].slice(1, 3).map((v, i) => (
                  <button
                    className="item"
                    key={i}
                    onClick={() => {
                      const list = [...q, Number(i === quiz[q.length][3])];
                      if (list.length === 8) {
                        const total = sum(list);
                        update({
                          quiz: total,
                          ready: true,
                          level: levels[total < 4 ? 0 : total < 7 ? 1 : 2],
                        });
                        go("level");
                      } else answers(list);
                    }}
                  >
                    {v}
                  </button>
                ))}
                <button
                  onClick={() => {
                    update({ ready: true, level: "Starter", quiz: -1 });
                    go("My path");
                  }}
                >
                  Skip to Starter
                </button>
              </div>
            )}
            {screen === "level" && (
              <div className="panel stack">
                <img className="mini" src={img("planet")} alt="" />
                <h1>You’re all set!</h1>
                <p>
                  {p.quiz}/8 correct. We suggest{" "}
                  {levels[p.quiz < 4 ? 0 : p.quiz < 7 ? 1 : 2]}. Change your
                  level anytime in Progress.
                </p>
                {levelSelect}
                <button className="primary" onClick={() => go("My path")}>
                  See my path <ArrowRight />
                </button>
              </div>
            )}
            {screen === "My path" && (
              <>
                <div className="panel stack">
                  <div className="spread">
                    <div>
                      <span className="eyebrow">
                        {p.field} · {p.goal}
                      </span>
                      <h1>
                        {next === undefined
                          ? "Lessons complete!"
                          : "Your learning path"}
                      </h1>
                    </div>
                    <img className="mini" src={img("lift")} alt="" />
                  </div>
                  <p>
                    {p.confidence === "New to AI"
                      ? "Take it slowly. Start with the examples."
                      : p.confidence === "Quite confident"
                        ? "Try a skill check before practising."
                        : "Build on what you know with a hands-on task."}{" "}
                    {p.goal === "Earn"
                      ? "Prepare a portfolio sample"
                      : p.goal === "Both"
                        ? "Build a reusable sample for work or clients"
                        : "Save time on everyday work"}{" "}
                    for {context}.
                  </p>
                  <small>{p.done.length} of 3 lessons complete</small>
                  <progress max={3} value={p.done.length} />
                  <div className="row">
                    <button className="primary" onClick={act}>
                      {action}
                      <ArrowRight />
                    </button>
                    <button onClick={() => go("Progress")}>
                      Optional skill checks <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
                {cards}
                <button className="item" onClick={() => go("setup")}>
                  Adjust profile & retake quiz
                </button>
              </>
            )}
            {screen === "lesson" && (
              <div className="panel stack" key={n}>
                <div className="spread">
                  <span className="eyebrow">
                    {ready ? "" : "Free preview · "}Lesson 0{n + 1} / 03
                  </span>
                  <small>
                    <Clock3 size={16} />5 minutes
                  </small>
                </div>
                <h1>{l.title}</h1>
                <p>{l.text}</p>
                <div className="callout stack">
                  <b>{l.example}</b>
                  <button
                    className="outline compact"
                    aria-expanded={show}
                    onClick={() => reveal(!show)}
                  >
                    {show
                      ? "Hide example"
                      : n === 1
                        ? "Improve this prompt"
                        : "See what happens"}
                  </button>
                  {show && <div>{l.reveal}</div>}
                </div>
                {ready && (
                  <p>
                    <b>{p.level} challenge:</b>{" "}
                    {
                      [
                        "Think of one similar task",
                        "Adapt the example to a new audience",
                        "Compare two versions and identify risks",
                      ][levels.indexOf(p.level)]
                    }{" "}
                    for {context}.
                  </p>
                )}
                <Clip n={n} />
                <h3>{l.question}</h3>
                {l.options.map((o, i) => (
                  <button
                    key={i}
                    className={`item ${choice === i ? "active" : ""}`}
                    onClick={() => choose(i)}
                  >
                    {o}
                  </button>
                ))}
                {choice !== -1 && (
                  <div
                    role="status"
                    className={`callout ${choice === l.answer ? "ok" : "warn"}`}
                  >
                    {choice === l.answer ? "Exactly! " : "Try again. "}
                    {l.why}
                  </div>
                )}
                {choice === l.answer &&
                  (ready ? (
                    <button
                      className="primary"
                      onClick={() => {
                        const done = Array.from(new Set([...p.done, n]));
                        update({ done });
                        if (
                          done.length === 2 &&
                          !p.scores.some((s) => s.length)
                        )
                          go("Prompt Lab");
                        else if (done.length === 3) go("Progress");
                        else
                          openLesson([0, 1, 2].find((i) => !done.includes(i))!);
                      }}
                    >
                      Finish lesson <ArrowRight />
                    </button>
                  ) : (
                    cta
                  ))}
              </div>
            )}
            {screen === "Prompt Lab" && (
              <>
                <div className="spread">
                  <h1>Prompt Lab</h1>
                  <label>
                    <input
                      type="checkbox"
                      checked={offline}
                      onChange={(e) => {
                        mode(e.target.checked);
                        clear();
                      }}
                    />
                    Simulate unavailable
                  </label>
                </div>
                <div className="panel stack">
                  <Select
                    label="Practice task"
                    value={tasks[task]}
                    options={tasks.slice(0, 3)}
                    change={(t) => {
                      selectTask(tasks.indexOf(t));
                      clear();
                    }}
                  />
                  <p>
                    Imagine you’re helping {context}.{" "}
                    {
                      [
                        "Try naming the audience and length.",
                        "Give a clear format and ask for missing details.",
                        "Include a verification rule and two constraints.",
                      ][levels.indexOf(p.level)]
                    }
                  </p>
                  <label>
                    Your prompt
                    <textarea
                      value={draft}
                      maxLength={2000}
                      placeholder="Write a friendly…"
                      onChange={(e) => {
                        clear();
                        write(
                          drafts.map((v, i) =>
                            i === task ? e.target.value : v,
                          ),
                        );
                      }}
                    />
                  </label>
                  <div className="spread">
                    <small>
                      <ShieldCheck size={16} />
                      Use fictional details only
                    </small>
                    <small>{draft.trim().length} / 2000 · min 10</small>
                  </div>
                  {safety(draft) && (
                    <div role="alert" className="callout warn">
                      {safety(draft)}
                    </div>
                  )}
                  {!offline && (
                    <button
                      className="primary"
                      disabled={
                        !!safety(draft) ||
                        draft.trim().length < 10 ||
                        result === draft
                      }
                      onClick={() => {
                        submit(draft);
                        update({
                          scores: p.scores.map((v, i) =>
                            i === task ? [...v, sum(rubric(draft))] : v,
                          ),
                        });
                        requestAnimationFrame(() =>
                          document
                            .getElementById("lpresult")
                            ?.scrollIntoView({ behavior: "smooth" }),
                        );
                      }}
                    >
                      Try prompt <Sparkles size={18} />
                    </button>
                  )}
                  {history.length > 0 && (
                    <div className="row">
                      <b>First: {history[0]}/20</b>
                      <b className="accent">Latest: {history.at(-1)}/20</b>
                      <small>{history.length} attempts</small>
                    </div>
                  )}
                </div>
                {offline ? (
                  <div className="panel stack">
                    <div className="callout warn">
                      The simulator is unavailable. Your draft is still here.
                      Turn off unavailable mode to retry.
                    </div>
                    <h2>Check it yourself</h2>
                    {[
                      "Is my goal clear?",
                      "Did I give context?",
                      "Did I set limits?",
                      "Did I choose a format?",
                      "Did I ask for a check?",
                    ].map((text, i) => (
                      <div key={i} className="spread">
                        <b>{text}</b>
                        <div className="row">
                          {[true, false].map((b) => (
                            <button
                              className={
                                self[i] === b
                                  ? "primary compact"
                                  : "outline compact"
                              }
                              key={String(b)}
                              aria-pressed={self[i] === b}
                              onClick={() => mark({ ...self, [i]: b })}
                            >
                              {b ? "Yes" : "No"}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <small>
                      {Object.values(self).filter(Boolean).length}/5 covered
                    </small>
                    <div className="callout">
                      <b>Worked example</b>
                      <p>{examples[task]}</p>
                      <br />
                      <b>Simulated reply</b>
                      <p>{replies[task]}</p>
                    </div>
                  </div>
                ) : (
                  result && (
                    <div
                      id="lpresult"
                      className="panel stack"
                      aria-live="polite"
                    >
                      <span className="eyebrow">
                        Simulated answer · not live AI
                      </span>
                      <div className="callout">
                        {replies[task]}
                        {score[4] === 4 && (
                          <p>Check all details against your original brief.</p>
                        )}
                      </div>
                      <h2>
                        {sum(score)}/20 ·{" "}
                        {sum(score) >= 16 ? "Great detail!" : "A useful start!"}
                      </h2>
                      <p>
                        Rule-based estimate using keywords, not a judgement of
                        accuracy. Replies are canned examples for each task.
                      </p>
                      {criteria.map((c, i) => (
                        <div key={c}>
                          <div className="spread">
                            <b>{c}</b>
                            <b>{score[i]}/4</b>
                          </div>
                          <progress max={4} value={score[i]} />
                          <p>
                            {score[i] === 4
                              ? [
                                  "An action and a task are present.",
                                  "You named an audience or situation.",
                                  "You included a limit and detail.",
                                  "You specified a structure with detail.",
                                  "You asked for checks on specific details.",
                                ][i]
                              : (score[i]
                                  ? "Partly specified. "
                                  : "Not detected. ") + hints[i]}
                          </p>
                        </div>
                      ))}
                      <div className="callout ok">
                        <b>Try this next: </b>
                        {score[weak] === 4
                          ? "Keep those details and try a different audience."
                          : hints[weak]}
                      </div>
                      <div className="row">
                        <button
                          className="primary"
                          onClick={() => {
                            clear();
                            document
                              .querySelector<HTMLTextAreaElement>(
                                ".lp textarea",
                              )
                              ?.focus();
                          }}
                        >
                          Improve & retry
                        </button>
                        <button
                          onClick={() =>
                            next !== undefined
                              ? openLesson(next)
                              : go("Progress")
                          }
                        >
                          {next !== undefined
                            ? "Continue lessons"
                            : "View progress"}{" "}
                          <ArrowRight size={18} />
                        </button>
                      </div>
                      <h3>How was this reply?</h3>
                      {feedback === "saved" ? (
                        <div role="status">Saved in your local demo log.</div>
                      ) : (
                        <>
                          <div className="row">
                            {["Helpful", "Wrong", "Unsafe"].map((f) => (
                              <button
                                key={f}
                                className={
                                  (f === feedback ? "primary" : "outline") +
                                  " compact"
                                }
                                onClick={() => rate(f)}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            aria-label="Optional comment"
                            placeholder="Optional comment (no private data)"
                            value={comment}
                            onChange={(e) => note(e.target.value)}
                            maxLength={300}
                          />
                          {safety(comment) && <p>{safety(comment)}</p>}
                          <button
                            disabled={!feedback || !!safety(comment)}
                            onClick={() => {
                              update({
                                log: [
                                  ...p.log,
                                  { task, type: feedback, comment },
                                ],
                              });
                              rate("saved");
                            }}
                          >
                            Save feedback locally
                          </button>
                        </>
                      )}
                    </div>
                  )
                )}
              </>
            )}
            {screen === "Progress" && (
              <>
                <h1>Your progress</h1>
                <div className="panel stack">
                  <h3>
                    {p.done.length}/3 lessons ·{" "}
                    {p.scores.filter((s) => s.length).length}/3 practice tasks
                  </h3>
                  <progress
                    value={
                      p.done.length + p.scores.filter((s) => s.length).length
                    }
                    max={6}
                  />
                  {tasks.slice(0, 3).map((t, i) => (
                    <button
                      className="item"
                      key={t}
                      onClick={() => {
                        selectTask(i);
                        clear();
                        go("Prompt Lab");
                      }}
                    >
                      {t} ·{" "}
                      {p.scores[i].length
                        ? `${p.scores[i].at(-1)}/20`
                        : "Try it"}
                    </button>
                  ))}
                  <button className="primary" onClick={act}>
                    {action}
                    <ArrowRight />
                  </button>
                  {levelSelect}
                </div>
                <div className="panel stack">
                  <h2>Optional skill checks</h2>
                  <p>
                    Write five prompts, each scored out of 20 using the Lab
                    rules. Compare your start and end scores. Skip either at any
                    time.
                  </p>
                  {p.checks.map((a, i) => (
                    <button
                      className="item"
                      key={i}
                      onClick={() => {
                        test(i);
                        typeExam("");
                        go("check");
                      }}
                    >
                      {i ? "End" : "Start"} check ·{" "}
                      {a.length === 5
                        ? `${sum(a)}/100 · Review`
                        : a.length
                          ? `Resume (${a.length}/5)`
                          : "Begin"}{" "}
                      <ArrowRight size={18} />
                    </button>
                  ))}
                  {p.checks.every((a) => a.length === 5) && (
                    <b>Change: {sum(p.checks[1]) - sum(p.checks[0])} points</b>
                  )}
                </div>
                <details>
                  <summary>Local feedback log ({p.log.length})</summary>
                  {p.log.length ? (
                    p.log.map((v, i) => (
                      <p key={i} style={{ overflowWrap: "anywhere" }}>
                        {tasks[v.task]} · {v.type} · {v.comment}
                      </p>
                    ))
                  ) : (
                    <p>Rate a simulated reply to see your feedback here.</p>
                  )}
                </details>
              </>
            )}
            {screen === "check" && (
              <div className="panel stack">
                <span className="eyebrow">
                  {phase ? "End" : "Start"} skill check · {taken.length}/5
                  complete
                </span>
                <progress max={5} value={taken.length} />
                {taken.length === 5 ? (
                  <>
                    <h1>{sum(taken)}/100</h1>
                    {taken.map((s, i) => (
                      <p key={i}>
                        {tasks[i]} · {s}/20
                      </p>
                    ))}
                  </>
                ) : (
                  <>
                    <h2>{tasks[taken.length]}</h2>
                    <p>
                      Write a prompt with a goal, context, limits, format and
                      checking instructions. Use fictional details.
                    </p>
                    <label>
                      Prompt {taken.length + 1} of 5
                      <textarea
                        value={exam}
                        maxLength={2000}
                        onChange={(e) => typeExam(e.target.value)}
                      />
                    </label>
                    <small>{exam.trim().length}/2000 · min 10</small>
                    {safety(exam) && <p role="alert">{safety(exam)}</p>}
                    <button
                      className="primary"
                      disabled={!!safety(exam) || exam.trim().length < 10}
                      onClick={() => {
                        update({
                          checks: p.checks.map((a, i) =>
                            i === phase ? [...a, sum(rubric(exam))] : a,
                          ),
                        });
                        typeExam("");
                      }}
                    >
                      Save & continue <ArrowRight />
                    </button>
                  </>
                )}
                <button onClick={() => go("Progress")}>Back to progress</button>
              </div>
            )}
            {screen === "Tool Finder" && (
              <>
                <h1>Tool Finder</h1>
                <div className="panel stack">
                  <div className="split">
                    {[
                      ["Writing", "Design", "Learning"],
                      ["Free only", "Paid is OK"],
                      ["Beginner", "Experienced"],
                      ["Public", "Private or sensitive"],
                    ].map((opts, i) => (
                      <Select
                        key={i}
                        label={
                          ["Task", "Budget", "Skill", "Data sensitivity"][i]
                        }
                        value={filters[i]}
                        options={opts}
                        change={(v) => {
                          filter(filters.map((old, k) => (k === i ? v : old)));
                          find(false);
                        }}
                      />
                    ))}
                  </div>
                  <button className="primary" onClick={() => find(true)}>
                    Find tools <ArrowRight />
                  </button>
                </div>
                {found && (
                  <div className="stack" role="status">
                    <p>
                      Demo recommendations · Sample review: 15 March 2026. Check
                      current pricing and privacy policies before use.
                    </p>
                    {filters[3] === "Public" ? (
                      tools
                        .filter(
                          (t) =>
                            t[3] === filters[0] &&
                            (filters[1] !== "Free only" ||
                              t[2].startsWith("Free")),
                        )
                        .slice(0, filters[2] === "Beginner" ? 1 : 3)
                        .map((t) => (
                          <div key={t[0]} className="panel stack">
                            <h3>{t[0]}</h3>
                            <p>{t[1]}</p>
                            <b>{t[2]}</b>
                            <small>
                              Cloud tool · submissions may be stored. Public or
                              fictional material only.
                            </small>
                          </div>
                        ))
                    ) : (
                      <div className="callout warn">
                        No public tools recommended. Keep sensitive information
                        offline or use an approved private workspace. Switch to
                        public examples to explore tools.
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
            {screen === "Pathways" && (
              <>
                <h1>Explore pathways</h1>
                <div className="row">
                  {["Upskill", "Earn"].map((v) => (
                    <button
                      className={path === v ? "primary" : "outline"}
                      key={v}
                      onClick={() => route(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="panel stack">
                  <h2>{tracks[0]}</h2>
                  <p>Try this for {context}.</p>
                  <b>Skills · {tracks[1]}</b>
                  <p>Effort & cost: {tracks[2]}</p>
                  <div className="callout warn">
                    Risk: {tracks[3]} Income is never guaranteed.
                  </div>
                  <h3>First steps</h3>
                  {tracks[4].map((s) => (
                    <label key={s}>
                      <input
                        type="checkbox"
                        checked={p.steps.includes(s)}
                        onChange={(e) =>
                          update({
                            steps: e.target.checked
                              ? [...p.steps, s]
                              : p.steps.filter((x) => x !== s),
                          })
                        }
                      />
                      {s}
                    </label>
                  ))}
                  {tracks[4].every((s) => p.steps.includes(s)) && (
                    <small>
                      <CircleCheck />
                      Checklist complete!
                    </small>
                  )}
                  <button
                    className="primary"
                    onClick={() => {
                      selectTask(path === "Earn" ? 2 : 0);
                      clear();
                      go("Prompt Lab");
                    }}
                  >
                    Try in Prompt Lab <ArrowRight />
                  </button>
                </div>
              </>
            )}
            {screen === "reset" && (
              <div className="panel stack">
                <h2>Reset this demo?</h2>
                <p>
                  Remove the learning profile, scores, feedback and progress
                  from this browser. This can’t be undone.
                </p>
                <div className="row">
                  <button className="primary" onClick={reset}>
                    Reset everything
                  </button>
                  <button onClick={() => go(ready ? "Progress" : "home")}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <footer>
        <div className="wrap spread">
          <small>AI Launchpad · For adults 18+ in India</small>
          <small>Learning demo · No income guarantees</small>
          {saved && <button onClick={() => go("reset")}>Reset demo</button>}
        </div>
      </footer>
    </div>
  );
}
