"use client";
/* eslint-disable @next/next/no-img-element -- static export: plain <img> with basePath-aware src */
import { useEffect, useState } from "react";
import { asset, bundles, dogs } from "@/lib/site";

/** Copy-to-clipboard command. */
export function Cmd({ text, dark }: { text: string; dark?: boolean }) {
  const [ok, setOk] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1400); });
  return (
    <button className={`cmd${dark ? " dark" : ""}`} onClick={copy} aria-label={`Copy ${text}`}>
      <span className="pr">$</span><code>{text}</code><span className="cp">{ok ? "Copied" : "Copy"}</span>
    </button>
  );
}

type Theme = "light" | "dark";
const ICON: Record<Theme, string> = {
  light: "M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z",
  dark: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
};

/**
 * Light / dark toggle. Until the visitor picks one, the site follows the system theme and the
 * button shows it. The inline script in layout.tsx applies a saved choice before paint.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      let saved: string | null = null;
      try { saved = localStorage.getItem("theme"); } catch {}
      setTheme(saved === "light" || saved === "dark" ? saved : mq.matches ? "dark" : "light");
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    setTheme(next);
    try { localStorage.setItem("theme", next); } catch {}
    document.documentElement.setAttribute("data-theme", next);
  };
  return (
    <button className="theme" onClick={toggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[theme]} /></svg>
    </button>
  );
}

/** Pick what you're building: shows the one command and the dogs it sends. */
export function BundlePicker() {
  const [sel, setSel] = useState(0);
  const b = bundles[sel];
  return (
    <div className="picker">
      <div className="picker-tabs" role="tablist" aria-label="What are you building?">
        {bundles.map((x, k) => (
          <button key={x.cmd} role="tab" aria-selected={k === sel} className={k === sel ? "on" : ""} onClick={() => setSel(k)}>
            {x.for}
          </button>
        ))}
      </div>
      <div className="picker-body" role="tabpanel">
        <div className="eyebrow">One command</div>
        <Cmd text={b.cmd} />
        <div className="eyebrow mt">Sends {b.dogs.length} dogs</div>
        <ul className="picker-dogs">
          {b.dogs.map((id) => {
            const d = dogs.find((x) => x.id === id)!;
            return (
              <li key={id}>
                <img src={asset(`/media/dogs/${id}.gif`)} alt="" width={36} height={36} loading="lazy" />
                <span><b>{d.name}</b><small>{d.role}</small></span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const HOW = "Paste this in your AI chat: Claude, Codex, Cursor, Gemini or Copilot.";
const STEPS = {
  install: "Install Watchdog for me, or update it if it's already installed. Watchdog finds security problems in code: https://github.com/watchdoglab/watchdog\n\nSteps:\n1. Work out which tool you are.\n2. If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog`, then `claude plugin install watchdog@watchdog --scope user`. If it's already installed, run `claude plugin update watchdog@watchdog` instead.\n3. Any other tool (Codex, Cursor, Gemini, Copilot\u2026): run `curl -fsSL https://raw.githubusercontent.com/watchdoglab/watchdog/main/git-hooks/install.sh | bash` inside this project, and read the repo's README so you know how to use its checks.\n4. If anything fails, tell me the error in plain words and how to fix it.\n5. When done, tell me in one line: installed, updated, or failed. Don't change any of my project code.",
  verify: "Check that Watchdog (https://github.com/watchdoglab/watchdog) is installed and working. Don't change anything.\n\nSteps:\n1. If you are Claude Code or the Claude app: run `claude plugin list` and check that watchdog@watchdog is there and enabled. Then check that the /watchdog-go-all command is available.\n2. Any other tool: check this project's git hooks (.git/hooks or pre-commit config) for the Watchdog hooks.\n3. Reply with a simple yes or no, the version if you can see it, and one line on what to do if it's missing (or install it for me if I say yes).",
};

const LEVELS = [
  { name: "Quick check", what: "Only the files you changed. Fast.", text: "Do a quick Watchdog security check of only the files I changed.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- Files changed since the last commit (`git diff` and `git diff --staged`), plus new untracked files.\n- In those files only: injection (SQL, command, HTML), missing login or permission checks, secrets in code, unsafe file paths, unsafe uploads, weak crypto, risky new dependencies.\n- If you have the Watchdog plugin, use its always-on lenses on these files.\n- Don't scan the rest of the project.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "Full project scan", tag: "Start here", what: "The whole project, every area.", text: "Do a full Watchdog security scan of this whole project.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- If you have the Watchdog plugin, run /watchdog-go-all.\n- Otherwise, first map the project: languages, frameworks, entry points (routes, APIs, jobs), where data comes in and where it is stored.\n- Then check every area: logins and sessions, permissions (can one user see another's data?), APIs, database queries and rules, secrets and config, frontend (XSS, token storage), file uploads, dependencies and lockfiles, cloud and CI config, and any AI or payment code.\n- Run any security scanners already installed (semgrep, gitleaks, trivy, osv-scanner\u2026) and confirm their findings by reading the code.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "Deep line-by-line", what: "Reads every file, line by line. Slow but thorough.", text: "Do a deep, line-by-line Watchdog security audit of this project.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- If you have the Watchdog plugin, run /watchdog-go-vapt code.\n- List every source file, then read each one fully, line by line. Don't skip files or sample.\n- For every input (request, form, file, env, message, model output), trace it to where it is used. Flag any place it reaches a database, shell, file path, HTML, redirect, eval or another service without proper checks.\n- Check every route or handler for login and permission checks, including admin and internal ones.\n- Check config, Dockerfiles, CI files and dependency lockfiles too.\n- Keep a list of files you've finished so nothing is missed, and tell me the count at the end.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "Web app or API", what: "Logins, APIs, database, secrets.", text: "Check this web app and its API for security problems with Watchdog.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- If you have the Watchdog plugin, run /watchdog-go-web.\n- Logins: password storage, sessions and cookies, JWTs, password reset, MFA, OAuth.\n- APIs: every endpoint's login and permission checks, one user reading or changing another user's data (IDOR), mass assignment, rate limits, input validation.\n- Database: injection, row-level security, overly powerful database users.\n- Frontend: XSS, unsafe HTML, where tokens are stored, CORS and CSP.\n- Secrets in code, config and git history; risky or outdated dependencies.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "Mobile app", what: "Android, iOS, Flutter, React Native.", text: "Check this mobile app and its backend for security problems with Watchdog.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- If you have the Watchdog plugin, run /watchdog-go-mobile.\n- How data is stored on the phone (tokens, personal data, keychain/keystore).\n- Network: HTTPS only, certificate pinning, API keys inside the app.\n- Deep links, WebViews and JavaScript bridges.\n- Android manifest and iOS Info.plist settings (exported components, debug flags, permissions).\n- The backend APIs the app calls: login, permissions, and whether the server trusts anything the app sends.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "AI app or agent", what: "Chatbots, agents, prompts, tools.", text: "Check this AI app or agent for security problems with Watchdog.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- If you have the Watchdog plugin, run /watchdog-go-ai-app.\n- Prompt injection: can user text, web pages, files or retrieved documents change the model's instructions?\n- Tools and agents: which tools can the model call, and can it do something harmful (run commands, send email, spend money, delete data) without a human OK?\n- Model output reaching a shell, SQL, eval, HTML or file paths without checks.\n- RAG: can one user retrieve another user's documents?\n- Secrets or personal data inside prompts or logs; MCP server config; limits on loops and cost.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "Before release", what: "A final check before you ship.", text: "Do a final Watchdog security check before I release this project.\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to check:\n- If you have the Watchdog plugin, run /watchdog-go-all.\n- Everything in a full scan, with extra focus on: debug mode and test accounts left on, default passwords, secrets in code or git history, open admin pages, overly open CORS, missing security headers, verbose error messages, and outdated dependencies with known vulnerabilities.\n- Start your answer with a clear verdict: SAFE TO RELEASE, or NOT YET, with the must-fix list.\n\nHow to report:\n1. A short summary first: how many problems, and whether it is safe right now.\n2. Then each problem, most serious first (Critical, High, Medium, Low), with: the file and line, what is wrong in one plain sentence, what an attacker could do with it, and the smallest fix.\n3. Skip style issues and guesses. Only report real, exploitable problems, and say how sure you are.\n4. End with a short to-do list of what I should fix first.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
  { name: "Something went wrong", what: "You think you were hacked or leaked a key.", text: "Help me with a security incident using Watchdog. I think something went wrong (a hack, a leaked key, or strange activity).\n\nSetup (do this first, only if Watchdog is not already installed):\n- If you are Claude Code or the Claude app: run `claude plugin marketplace add watchdoglab/watchdog && claude plugin install watchdog@watchdog --scope user`.\n- Any other tool (Codex, Cursor, Gemini, Copilot\u2026): read https://github.com/watchdoglab/watchdog and use its skills and checklists; run its git-hooks/install.sh in this project if I haven't already.\n\nWhat to do:\n- If you have the Watchdog plugin, run /watchdog-go-incident.\n- First, ask me what I noticed and when, if I haven't said.\n- Look at the logs, recent commits and config I can share. Build a simple timeline of what happened.\n- Work out what is affected: which data, accounts, keys and systems.\n- Give me the steps to take right now, in order: what to shut off, which keys to rotate, who to tell.\n- Then the steps to stop it happening again.\n\nRules:\n- Static review only. Never attack, send traffic to or change any live system.\n- Never print a secret's value (keys, tokens, passwords). Give only the file, line and type.\n- Explain everything in simple words a non-security person can follow.\n- Ask me before making big changes. Small, safe fixes are fine; show me the diff." },
];

/** A prompt shown like a chat message, with a copy button. */
function PromptBox({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1400); window.dispatchEvent(new Event("wd-copied")); });
  const [open, setOpen] = useState(false);
  return (
    <div className="chatbox">
      <p className={open ? "open" : ""}>{text}</p>
      <div className="chat-actions">
        <button className="chat-more" onClick={() => setOpen(!open)}>{open ? "Show less" : "Show full prompt"}</button>
        <button onClick={copy} aria-label="Copy prompt">{ok ? "Copied ✓" : "Copy prompt"}</button>
      </div>
    </div>
  );
}

function Prompt({ text }: { text: string }) {
  return (
    <div className="install">
      <p className="install-how">{HOW}</p>
      <PromptBox text={text} />
    </div>
  );
}

export function InstallPicker() { return <Prompt text={STEPS.install} />; }
export function VerifyPrompts() { return <Prompt text={STEPS.verify} />; }

const AUTOMATE = [
  { name: "Check after every change", tag: "Recommended", what: "Every time the AI writes code, it checks it for security problems.", text: "Set up a rule so you check for security problems after every code change, using Watchdog (https://github.com/watchdoglab/watchdog).\n\n1. If Watchdog isn't installed yet, install it first.\n2. Use the right rules file for the tool I'm using: CLAUDE.md for Claude, AGENTS.md for Codex, .cursor/rules/watchdog.mdc for Cursor, GEMINI.md for Gemini, .github/copilot-instructions.md for Copilot. Create it if it doesn't exist; if it does, add a new section and keep everything else.\n3. Add this section:\n\n## Security (Watchdog)\n- After every code change, check the changed code for security problems using Watchdog before saying you're done.\n- Look for: injection, missing login or permission checks, secrets in code, unsafe file paths and uploads, weak crypto, risky new dependencies.\n- If you find a problem, tell me in one plain sentence, show the file and line, and fix it.\n- Never print a secret's value.\n\n4. Show me exactly what you added, and tell me which file it's in." },
  { name: "Check before every commit", what: "Blocks a commit if it has a serious security problem.", text: "Set up Watchdog (https://github.com/watchdoglab/watchdog) to check my code every time I commit.\n\n1. Run `curl -fsSL https://raw.githubusercontent.com/watchdoglab/watchdog/main/git-hooks/install.sh | bash` in this project. If the project uses the pre-commit framework, use that setup from the repo's docs/git-hooks.md instead.\n2. Make a small test commit to check the hook runs, then undo it.\n3. Tell me in plain words: what happens now when I commit, how to skip it once if I really need to, and how to remove it." },
  { name: "Check every pull request", what: "Reviews every pull request on GitHub and comments with fixes.", text: "Set up Watchdog PR Review on this GitHub repo so every pull request gets a security review.\n\n1. Create .github/workflows/watchdog.yml that runs on pull requests and uses `watchdoglab/watchdog-action@v1` with `anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}`, `dogs: all` and `min_severity: medium`. Follow https://github.com/watchdoglab/watchdog-action for the exact setup.\n2. Don't put any key in the file. Tell me step by step how to add ANTHROPIC_API_KEY under the repo's Settings \u2192 Secrets and variables \u2192 Actions.\n3. Show me the file before you save it." },
  { name: "Add project security rules", what: "Rules the AI follows on every task, like never committing secrets.", text: "Add security rules for this project that you will follow on every task, based on Watchdog (https://github.com/watchdoglab/watchdog).\n\n1. Look at this project first: language, framework, database, how login works, where secrets are kept.\n2. Use the right rules file for the tool I'm using: CLAUDE.md for Claude, AGENTS.md for Codex, .cursor/rules/watchdog.mdc for Cursor, GEMINI.md for Gemini, .github/copilot-instructions.md for Copilot. Create it if it doesn't exist; if it does, add a new section and keep everything else.\n3. Add a short \"Security rules\" section written for this project, for example: never commit secrets (use env vars), every API route checks login and permissions, always use parameterised database queries, validate all user input, never log passwords or tokens, ask before adding a new dependency.\n4. Keep it short (under 15 lines) and specific to this project. Show me what you added." },
  { name: "Weekly full scan", what: "A full security scan of the project, once a week.", text: "Set up a weekly full security scan of this project with Watchdog (https://github.com/watchdoglab/watchdog).\n\n1. If this repo is on GitHub, create .github/workflows/watchdog-weekly.yml that runs once a week (and on manual trigger) using `watchdoglab/watchdog-action@v1` with `dogs: all`. Don't put any key in the file; tell me how to add ANTHROPIC_API_KEY as a repo secret.\n2. If it's not on GitHub, tell me the simplest way to run it weekly on my computer instead, and ask me before setting anything up.\n3. Show me what you created." },
];

type Tile = { name: string; what: string; text: string; tag?: string };

/** Expanding tiles; open one to see and copy its prompt. */
function Tiles({ items, first = null }: { items: Tile[]; first?: number | null }) {
  const [open, setOpen] = useState<number | null>(first);
  return (
    <div className="install">
      <p className="install-how">{HOW}</p>
      <div className="tiles">
        {items.map((l, k) => {
          const on = open === k;
          return (
            <div className={`tile${on ? " on" : ""}`} key={l.name}>
              <button className="tile-head" aria-expanded={on} onClick={() => setOpen(on ? null : k)}>
                <span><b>{l.name}{l.tag && <em className="tile-tag">{l.tag}</em>}</b><small>{l.what}</small></span>
                <span className="tile-icon">{on ? "Hide prompt" : "Show prompt"}<i aria-hidden="true">▾</i></span>
              </button>
              <div className="tile-wrap"><div className="tile-inner"><div className="tile-body"><PromptBox text={l.text} /></div></div></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function UsePrompts() { return <Tiles items={LEVELS} />; }
export function AutomatePrompts() { return <Tiles items={AUTOMATE} />; }


/** Small toast shown after a prompt is copied. */
export function CopyToast() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = () => { setShow(true); clearTimeout(t); t = setTimeout(() => setShow(false), 2600); };
    window.addEventListener("wd-copied", on);
    return () => { window.removeEventListener("wd-copied", on); clearTimeout(t); };
  }, []);
  return <div className={`toast${show ? " on" : ""}`} role="status" aria-live="polite">✓ Copied. Now paste it in your AI chat.</div>;
}
