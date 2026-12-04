import { Inter_Tight, Instrument_Sans, JetBrains_Mono, Noto_Sans_Devanagari } from "next/font/google";

// Same three faces as 121labs.in: Inter Tight for display, Instrument Sans for reading
// text, JetBrains Mono for the small uppercase labels. Noto Sans Devanagari backs up the
// Hindi lines in the sample call, because Instrument Sans has no Devanagari.
export const display = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });
export const body = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
export const label = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });
export const deva = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"] });

export const fontVars = `${display.variable} ${body.variable} ${label.variable} ${deva.variable}`;
