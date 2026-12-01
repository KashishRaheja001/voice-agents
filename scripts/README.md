# Scripts

Small Python utilities, added when needed.

Ready:

- `cost_report.py`: per-call cost split by line (Dograh platform, STT, LLM, voice), written
  to `data/cost-report/index.html` (dashboard with links) and `calls.csv`. Run
  `python scripts/cost_report.py --days 30`. Platform fee is exact from Dograh's ledger;
  STT, LLM and voice are usage × the rates at the top of the script.
- `stt_compare.py`: Sarvam vs Deepgram speech-to-text accuracy on Hinglish test lines

Planned:

- `clean_leads.py`: normalise lead CSVs to E.164 (+91…), remove duplicates and
  do-not-call numbers
- `webhook.py`: receive Dograh webhook results and write them to a Google Sheet or CRM

Read keys from `.env`; never hard-code them.
