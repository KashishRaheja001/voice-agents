// The hero visual. A short sample call, written the way the agent really talks (short
// replies, one question at a time, Hinglish in Roman and Devanagari), then the record it
// becomes. Styled like the system cards on 121labs.in. The lines appear one after another
// once on page load.

type Line = { who: "ai" | "lead"; text: string; lang?: "hi" };

const LINES: Line[] = [
  { who: "ai", text: "Namaste Rohit ji, main Priya bol rahi hoon. Aapne Green Valley ke baare mein enquiry ki thi. Abhi baat kar sakte hain?" },
  { who: "lead", text: "हाँ, बोलिए।", lang: "hi" },
  { who: "ai", text: "Aap kitne budget mein dekh rahe hain, aur kitne BHK?" },
  { who: "lead", text: "लगभग 90 लाख, 3 BHK चाहिए।", lang: "hi" },
  { who: "ai", text: "Site visit ke liye Shanivaar 11 baje ya Ravivaar 4 baje, kaunsa theek rahega?" },
  { who: "lead", text: "Saturday 11 baje." },
];

const STEP = 0.9; // seconds between lines

const RESULT: Array<[string, string]> = [
  ["Budget", "₹90 lakh"],
  ["Configuration", "3 BHK"],
  ["Site visit", "Sat, 11:00 am"],
];

export default function CallTranscript() {
  const resultDelay = LINES.length * STEP + 0.3;
  return (
    <figure className="w-full max-w-[34rem] justify-self-end">
      <div className="overflow-hidden rounded-[20px] border border-paper/15 bg-panel/90 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur">
        <div className="cx-label flex items-center justify-between border-b border-paper/10 px-5 py-3.5 text-paper/70">
          <span className="flex items-center gap-2">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
            Voice · on call
          </span>
          <span>Hinglish · 1:48</span>
        </div>

        <ol className="space-y-3 px-5 py-5">
          {LINES.map((l, i) => (
            <li
              key={i}
              style={{ ["--d" as string]: `${i * STEP}s` }}
              className={`cx-reveal flex ${l.who === "lead" ? "justify-end" : "justify-start"}`}
            >
              <p
                lang={l.lang}
                className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-[15px] leading-snug ${l.lang ? "cx-deva" : ""} ${
                  l.who === "ai" ? "bg-paper/[0.07] text-paper" : "bg-paper text-ink"
                }`}
              >
                <span className="sr-only">{l.who === "ai" ? "Agent: " : "Caller: "}</span>
                {l.text}
              </p>
            </li>
          ))}
        </ol>

        <div
          style={{ ["--d" as string]: `${resultDelay}s` }}
          className="cx-reveal border-t border-paper/10 px-5 py-4"
        >
          <p className="cx-label flex items-center justify-between text-paper/70">
            <span>Saved · Lead qualified</span>
            <span className="flex items-center gap-2 text-signal">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
              Site visit booked
            </span>
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-4">
            {RESULT.map(([k, v]) => (
              <div key={k}>
                <dt className="cx-label text-paper/50">{k}</dt>
                <dd className="mt-0.5 text-[15px] text-paper">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <figcaption className="cx-label mt-4 text-paper/50">Sample call with a made-up lead</figcaption>
    </figure>
  );
}
