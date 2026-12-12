# CareerSync - Personal Career Intelligence Assistant

A self-updating career assistant that syncs professional data from multiple sources into a persistent career vault, then generates tailored, evidence-grounded resumes for specific job descriptions.

## Features
- Automatic GitHub sync with incremental analysis
- LinkedIn integration (API + archive import)
- Coding platform sync (LeetCode, Codeforces, CodeChef, GFG, HackerRank)
- Certificate/achievement detection
- Resume JD analysis → requirement matching → tailored resume
- A4 one-page PDF export, editable DOCX, JSON export

## Tech Stack
- React + TypeScript + Vite
- Tailwind CSS
- SQLite (local-first)
- FreeLLMAPI (OpenAI-compatible endpoints)

## Getting Started
```bash
cd careersync
npm install
npm run dev
```

The app will be available at http://localhost:3000/

## License
MIT - Based on YourResume (Drix10/YourResume)