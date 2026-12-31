// What each number on a project was compared with, how it was measured, where it stops being true, and the file it comes from.
// Every line traces to that file. A number with no entry here stays plain text on the page.
export const evidence = {
 "redacted-city": {
  "28/30": {
   "vs": [
    [
     "Questions used to tune it",
     "52 of 55"
    ],
    [
     "These 30, read once at the end",
     "28 of 30"
    ],
    [
     "Harder questions written later",
     "23 of 33"
    ]
   ],
   "how": "Each question has one right result: the correct document, a refusal if it’s restricted, or nothing if the handbook doesn’t cover it. These 30 were split off by hashing, the thresholds were fitted on the other 55, and the 30 were read once at the end.",
   "limit": "On 33 harder questions written later it got 23 right. Questions the handbook doesn’t cover went worst: it said nothing was there for only 1 of 10, and brought back a nearby passage for the rest.",
   "src": "https://github.com/Shrey-Parikh31/rbac-rag-assistant/blob/main/eval/README.md"
  },
  "0/51": {
   "vs": [
    [
     "Attacks run",
     "51, across five ways in"
    ],
    [
     "Attacks that reached restricted text",
     "0"
    ]
   ],
   "how": "A script fires all 51 attacks on every change, in CI, and the build fails if one gets through.",
   "limit": "I wrote the attacks myself, which is the weakest kind of red team. Someone new with an hour would try things that aren’t on my list.",
   "src": "https://github.com/Shrey-Parikh31/rbac-rag-assistant/blob/main/security/RISK.md"
  },
  "53 s": {
   "vs": [
    [
     "Before the fix",
     "until someone restarted everything"
    ],
    [
     "After",
     "53 seconds, with no restart"
    ]
   ],
   "how": "A script in CI changes the secret, then keeps trying the old and new tokens until every server refuses the old one. It runs on every push.",
   "limit": "During those 53 seconds the leaked token still works on some requests. If a minute matters, changing it and restarting takes about 15 seconds.",
   "src": "https://github.com/Shrey-Parikh31/rbac-rag-assistant/blob/main/reliability/postmortems/004-revoking-a-leaked-token.md"
  }
 },
 "top-speed": {
  "10 Hz": {
   "vs": [
    [
     "Readings checked on the phone",
     "10 a second"
    ],
    [
     "Trips to a server per reading",
     "0"
    ]
   ],
   "how": "The phone’s motion sensor is read ten times a second. Gravity is tracked and taken away, and what’s left is what the car did.",
   "limit": "One hard move counts once every 1.5 seconds, and it assumes the phone is mounted portrait with its top toward the windshield.",
   "src": "https://github.com/Shrey-Parikh31/drivescore/blob/main/README.md"
  }
 },
 "plugins": {
  "44/44": {
   "vs": [
    [
     "Top pick correct",
     "44 of 44"
    ],
    [
     "A correct pick in the top four",
     "44 of 44"
    ],
    [
     "Top pick on 223 harder prompts, another model",
     "187 of 223"
    ]
   ],
   "how": "70 short sessions on my own Claude Code setup, with about 130 skills and 12 connectors. A pick counts if it holds an expected name.",
   "limit": "Nobody independent labelled the 70 prompts, and a pick counts if it holds an expected name. The 223 harder prompts ran on a different model, with rules written after seeing its misses there, so expect less on new prompts.",
   "src": "https://github.com/Shrey-Parikh31/tool-picker/blob/main/README.md"
  },
  "22/26": {
   "vs": [
    [
     "Stayed quiet",
     "22 of 26"
    ],
    [
     "Suggested a tool anyway",
     "4 of 26"
    ],
    [
     "Stayed quiet on 27 harder prompts, another model",
     "22 of 27"
    ]
   ],
   "how": "26 prompts that need no tool, some of them traps that mention a tool’s name.",
   "limit": "Two runs gave 4 and 5 wrong suggestions, so expect a prompt of difference. Three of the four picked a plain-English explainer for questions like “explain big O like I’m 12”, which is arguably right.",
   "src": "https://github.com/Shrey-Parikh31/tool-picker/blob/main/README.md"
  },
  "350": {
   "vs": [
    [
     "Added to a chat’s first message",
     "about 350 tokens"
    ]
   ],
   "how": "It adds one short instruction to Claude’s context at the start of each session.",
   "limit": "It’s an estimate. Each time it asks you a question, the question and your answer cost a little more.",
   "src": "https://github.com/Shrey-Parikh31/tool-picker/blob/main/README.md"
  }
 },
 "last-bit": {
  "3/3": {
   "vs": [
    [
     "Planted bugs caught by the checks",
     "3 of 3"
    ],
    [
     "Clean changes wrongly flagged",
     "0 of 3"
    ],
    [
     "Bugs caught by compiling alone",
     "0 of 3"
    ]
   ],
   "how": "Six fixed C examples in the review checks, run in GitHub Actions: three with a known defect (a signed range, a failed read treated as unsupported, and integer division dropping fractional volts) and three clean changes.",
   "limit": "Six fixed examples is a small, known set. A real review sees changes nobody prepared in advance.",
   "src": "https://github.com/Shrey-Parikh31/optic-review-lab/blob/main/README.md"
  },
  "0/3": {
   "vs": [
    [
     "Compiling alone",
     "0 of 3"
    ],
    [
     "The guarded checks",
     "3 of 3"
    ]
   ],
   "how": "The same six examples, only compiled, with no other checks.",
   "limit": "Only these three kinds of defect were tested. Each of them builds cleanly, so a clean build doesn’t show the values are right.",
   "src": "https://github.com/Shrey-Parikh31/optic-review-lab/blob/main/README.md"
  },
  "4/4": {
   "vs": [
    [
     "Defects found",
     "4 of 4"
    ],
    [
     "Clean patches wrongly flagged",
     "0 of 4"
    ],
    [
     "Median time per patch",
     "4.76 s, or 5.91 s with the firmware rule"
    ]
   ],
   "how": "Eight new C patches, made separately from the first six, each reviewed by a live model in a fresh session that never saw the answers.",
   "limit": "Eight short patches is a small test, and both prompts scored perfectly, so it can’t show which prompt is better.",
   "src": "https://github.com/Shrey-Parikh31/optic-review-lab/blob/main/eval/heldout_v1/README.md"
  }
 },
 "stagerush": {
  "180/180": {
   "vs": [
    [
     "Seats sold",
     "180 of 180"
    ],
    [
     "Pretend fans",
     "500"
    ],
    [
     "Requests that failed",
     "0 of 8,760"
    ]
   ],
   "how": "A load tool sent 500 pretend fans at the shop at once. A checker then counted every seat and charge in the database.",
   "limit": "One laptop, a throwaway database and two server processes. The per-address limit was off, because every pretend fan shares one address.",
   "src": "https://github.com/Shrey-Parikh31/stagerush/blob/main/docs/metrics.md"
  },
  "0": {
   "vs": [
    [
     "Seats sold twice",
     "0"
    ],
    [
     "Cards charged twice",
     "0"
    ]
   ],
   "how": "The same checker, after the same rush, looks for any seat with two owners and any order charged twice.",
   "limit": "The bank and the text messages are pretend, so a real bank’s failures aren’t tested yet.",
   "src": "https://github.com/Shrey-Parikh31/stagerush/blob/main/docs/metrics.md"
  },
  "129": {
   "vs": [
    [
     "Server tests",
     "129 passed"
    ],
    [
     "Browser tests, Chrome’s engine",
     "44 passed"
    ],
    [
     "Browser tests, Safari’s engine",
     "44 passed"
    ]
   ],
   "how": "The Python tests run with pytest. The browser tests click through the shop with Playwright in both engines.",
   "limit": "The browsers are engines on one laptop, not real phones.",
   "src": "https://github.com/Shrey-Parikh31/stagerush/blob/main/docs/metrics.md"
  }
 },
 "rush-hour": {
  "90%": {
   "vs": [
    [
     "First rule",
     "219 of 324, or 68%"
    ],
    [
     "Polite rule",
     "292 of 324, or 90%"
    ],
    [
     "Greg, first rule then polite",
     "830, then 709, of 1,440"
    ]
   ],
   "how": "Both rules ran three times on the same new traffic, swapping which went first. Every polite run beat every run of the first rule.",
   "limit": "One small model on one laptop, with made-up traffic. I measured it before the security fixes, and afterwards only ran a 20 second load test of both rules.",
   "src": "https://github.com/Shrey-Parikh31/rush-hour-lab/blob/main/README.md"
  },
  "0.40 s": {
   "vs": [
    [
     "First rule",
     "0.49 s"
    ],
    [
     "Polite rule",
     "0.40 s"
    ]
   ],
   "how": "The wait for the first word that 95% of answered requests from Ana, Ben and Cam stayed within, over three runs of each rule.",
   "limit": "It only covers requests that were answered, so read it next to the number turned away. Short waits in general come from vLLM’s own limit, not from my gateway.",
   "src": "https://github.com/Shrey-Parikh31/rush-hour-lab/blob/main/README.md"
  },
  "4.6%": {
   "vs": [
    [
     "First rule, everyone",
     "1,049 of 1,764"
    ],
    [
     "Polite rule, everyone",
     "1,001 of 1,764"
    ]
   ],
   "how": "Every answered request counted, Greg’s included, over three runs of each rule.",
   "limit": "It counts requests, not work. A giant request takes one seat, like a tiny one.",
   "src": "https://github.com/Shrey-Parikh31/rush-hour-lab/blob/main/README.md"
  }
 }
};
