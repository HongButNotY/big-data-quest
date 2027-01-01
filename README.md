# Big Data Quest

A revision website for Big Data Technologies. Made by Weng Hong.

- 241 MCQs, then 25 scenario questions of 8 marks with automatic marking and model answers
- Timed mock exam, mistake bank, smart practice, flashcards, brain dump, calculation drills
- Daily study plan and a projected mark

## Open it

Online: **https://hongbutnoty.github.io/big-data-quest/** It works on phones too, and offline after the first visit.

Or run your own copy. Windows: double-click `Start.bat`. It needs Python 3 and opens http://localhost:8765.

Other systems: run `python3 server.py`. You can also open `index.html` directly, but AI marking may not work that way.

## AI marking (optional)

Marking by code always works. AI marking is off until you turn it on in the site.

**API keys stay on your own computer.** You type the key in the site and your browser keeps it, only until you close the tab unless you tick "Remember". It is sent only to the AI service you choose. Never put a key in these files.

## Topic filter

Pick one or more lectures with the topic buttons on Home, in the scenario list or in the mistake bank. Practice sets, scenario questions, mistakes, flashcards, confused pairs and games then use only those. The mock exam always covers the full paper.

## Login (optional)

Signing in with Google copies your scores, marks, past mock exams, plan and settings to your own private save, so they follow you to other devices. Without login, everything stays in your browser. API keys and unfinished answers are never sent.

It uses the `bigdata/<user id>` area of a Firebase Realtime Database. The rule for it is in `firebase-rule.json`.

## Lecture slides

The lecture PDFs are not in this repo because they belong to the university. If you have them, put them in a folder named `01_Lecture_Slides` next to this one, and the slide links will open them.

## Check after a change

The first line updates the offline copy, so visitors get the new version.

```
node tools/make_cache.js
node tests/run_all.js
```

Topic weights and the projected mark are estimates, not official information.
