import type { Metadata } from "next";
import { Footer, Nav } from "@/components/Chrome";
import { AutomatePrompts, CopyToast, InstallPicker, UsePrompts, VerifyPrompts } from "@/components/Bits";
import { absoluteUrl } from "@/lib/site";

const title = "Watchdog Lab · Finds security problems in your code";
const description = "Watchdog finds security problems in your code. Install it in Claude Code, Codex, Gemini, any PC or GitHub.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: { title, description, url: absoluteUrl("/"), siteName: "Watchdog Lab" },
  twitter: { title, description },
};

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="sec" id="install">
          <div className="wrap">
            <div className="head home-title">
              <h1>Finds security problems in your code.</h1>
              <p className="home-sub">Copy a prompt and paste it in your AI chat. That&apos;s it.</p>
            </div>
            <ol className="hsteps">
              <li className="hstep">
                <span className="hstep-num" aria-hidden="true">1</span>
                <div className="hstep-main">
                  <h2 className="step-title">How to install</h2>
                  <InstallPicker />
                </div>
              </li>
              <li className="hstep">
                <span className="hstep-num" aria-hidden="true">2</span>
                <div className="hstep-main">
                  <h2 className="step-title">How to check it&apos;s installed</h2>
                  <VerifyPrompts />
                </div>
              </li>
              <li className="hstep">
                <span className="hstep-num" aria-hidden="true">3</span>
                <div className="hstep-main">
                  <h2 className="step-title">How to use</h2>
                  <UsePrompts />
                </div>
              </li>
              <li className="hstep">
                <span className="hstep-num" aria-hidden="true">4</span>
                <div className="hstep-main">
                  <h2 className="step-title">How to make it automatic</h2>
                  <AutomatePrompts />
                </div>
              </li>
            </ol>
          </div>
        </section>
      </main>
      <CopyToast />
      <Footer />
    </>
  );
}
