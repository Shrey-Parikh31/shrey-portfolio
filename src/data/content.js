export const profile = {
  "name": "Shrey Parikh",
  "pitch": "I built a study assistant for a high school and a plugin I wanted for myself. At Penn State, I also record the parts of a lecture you’d miss if you couldn’t see the slides.",
  "claim": "AI, evaluation and platform engineering.",
  "status": "Shrey Parikh, CS senior at Penn State Harrisburg. Open to new-grad AI, evaluation, platform and forward deployed engineering roles, May 2027.",
  "location": "Middletown, PA",
  "email": "srp6025@psu.edu",
  "linkedin": "https://www.linkedin.com/in/shrey-parikh31/",
  "github": "https://github.com/Shrey-Parikh31",
  "resume": "/shrey-parikh-resume.pdf"
};

// The first screen lists three projects, each with one number that the project's own book backs up.
export const coverLines = [
  { "id": "redacted-city", "project": "RBAC RAG Assistant", "what": "AI search and evaluation", "value": "28/30", "label": "held-back searches that got the right result" },
  { "id": "stagerush", "project": "StageRush", "what": "Backend, under a crowd", "value": "0", "label": "of 180 seats sold twice, to 500 pretend fans" },
  { "id": "rush-hour", "project": "Rush-hour Lab", "what": "Model serving and operations", "value": "90%", "label": "of normal users’ requests answered, up from 68%" }
];

export const work = [
  {
    "name": "RBAC RAG Assistant",
    "status": "live",
    "what": "A handbook search tool that checks document permissions before answering a question.",
    "story": {
      "text": "The same question returns different source material for students and staff. The demo lets you switch roles and compare."
    },
    "stats": [
      {
        "value": "28/30",
        "label": "test questions held back until the end where search gave the right result"
      },
      {
        "value": "0/51",
        "label": "test cases exposed restricted material"
      },
      {
        "value": "53 s",
        "label": "until a leaked token stops working"
      }
    ],
    "links": [
      {
        "label": "try it live",
        "href": "https://kb-zv5i45k6sq-uc.a.run.app"
      },
      {
        "label": "source",
        "href": "https://github.com/Shrey-Parikh31/rbac-rag-assistant"
      }
    ]
  },
  {
    "name": "AI Classroom Assistant",
    "status": "live",
    "what": "A study assistant for students and teachers, with course material across 12 subjects.",
    "story": {
      "text": "A server check protects teacher access. An inline form also works in classroom browsers that block popups."
    },
    "stats": [
      {
        "value": "12",
        "label": "subjects with course material loaded"
      },
      {
        "value": "2",
        "label": "models, the second takes over when the first runs out of quota"
      }
    ],
    "links": [
      {
        "label": "try it live",
        "href": "https://highschool-rag-chatbot.vercel.app"
      },
      {
        "label": "source",
        "href": "https://github.com/Shrey-Parikh31/highschool-rag-chatbot"
      }
    ]
  },
  {
    "name": "DriveScore",
    "status": "public repo",
    "what": "A mobile app that scores driving from a phone’s accelerometer.",
    "story": {
      "text": "Readings are classified on the phone. A Go service on Kubernetes stores the trip history."
    },
    "stats": [
      {
        "value": "10 Hz",
        "label": "sensor stream classified on the device"
      },
      {
        "value": "2",
        "label": "incidents written up in the repo, from a failed deploy to a memory-limit drill"
      },
      {
        "value": "5",
        "label": "Prometheus alert rules, each saying what breaks and what to check first"
      }
    ],
    "links": [
      {
        "label": "app source",
        "href": "https://github.com/Shrey-Parikh31/drivescore"
      },
      {
        "label": "service source",
        "href": "https://github.com/Shrey-Parikh31/drivescore-cloud"
      }
    ]
  },
  {
    "name": "Claude Code plugins",
    "what": "Two open source plugins for Claude Code. One helps you choose tools before work starts. The other shows how full the chat is.",
    "story": {
      "text": "tool-picker reads your first message and offers up to four tools you already have installed. context-meter sits above the prompt, turns yellow at 50% and red at 75%, and can hand the work over to a fresh chat."
    },
    "stats": [
      { "value": "44/44", "label": "prompts that needed a tool where the first pick was right" },
      { "value": "22/26", "label": "prompts that needed no tool where it stayed quiet" },
      { "value": "350", "label": "tokens added to the first message of a chat" }
    ],
    "links": [
      { "label": "tool-picker source", "href": "https://github.com/Shrey-Parikh31/tool-picker" },
      { "label": "context-meter source", "href": "https://github.com/Shrey-Parikh31/context-meter" }
    ]
  },
  {
    "name": "Optic Review Lab",
    "what": "Checks AI-written C code for the part of a fiber optic module that reports its temperature.",
    "story": {
      "text": "Code can compile and still be wrong. A coding agent’s edits go through Clang and a set of behavior tests, then again on every pull request. PostgreSQL keeps the evidence for each version, and two read-only MCP tools let an agent look it up."
    },
    "stats": [
      { "value": "3/3", "label": "planted bugs caught, with no false alarms on three clean changes" },
      { "value": "0/3", "label": "of the same bugs caught by compiling alone" },
      { "value": "4/4", "label": "bugs found by a live model reviewer in eight fresh patches" }
    ],
    "links": [
      { "label": "source", "href": "https://github.com/Shrey-Parikh31/optic-review-lab" },
      { "label": "the fix, as a pull request", "href": "https://github.com/Shrey-Parikh31/optic-review-lab/pull/1" }
    ]
  },
  {
    "name": "TEG Image Reader",
    "what": "A senior capstone that reads a blood clotting chart from its picture.",
    "story": {
      "text": "Hospitals use a test called TEG, which draws a curve as a clot forms and breaks down. Our team of four is building a web prototype that rebuilds the curve from an image and works out four numbers doctors use. We have written the requirements and are now on the design."
    },
    "links": []
  },
  {
    "name": "StageRush",
    "what": "A ticket shop for concerts and movies that stays fair when a crowd clicks at once.",
    "story": {
      "text": "Fans sign in with a phone number and get a random place in line that survives a refresh. Postgres locks a seat’s row while it checks and claims it, so only one person gets it, and if the bank’s answer is lost, the charge is asked for again with the same key, so nobody pays twice. The shows, the bank and the texts are pretend."
    },
    "stats": [
      { "value": "180/180", "label": "seats sold to 500 pretend fans in one run, with 0 of 8,760 requests failed" },
      { "value": "0", "label": "seats sold twice, and 0 cards charged twice" },
      { "value": "129", "label": "server tests, plus 44 browser tests in Chrome’s and Safari’s engines" }
    ],
    "links": [
      { "label": "Source", "href": "https://github.com/Shrey-Parikh31/stagerush" }
    ]
  },
  {
    "name": "Rush-hour Lab",
    "what": "An AI model I run on my own Mac, overload on purpose, and share fairly between its users.",
    "story": {
      "text": "vLLM serves the model, and I give it 16 seats, one for each request it works on at once. It doesn’t know who is asking, so one greedy user can take most of them. My gateway sits in front, knows each user by their key, and decides who gets the next one."
    },
    "stats": [
      { "value": "90%", "label": "of normal users’ requests answered with my second rule, up from 68% with my first, on the same traffic" },
      { "value": "0.40 s", "label": "or less until the first word, for 95% of normal users’ answered requests, down from 0.49 s" },
      { "value": "4.6%", "label": "fewer requests answered in total, which is what the sharing cost" }
    ],
    "links": [
      { "label": "Source", "href": "https://github.com/Shrey-Parikh31/rush-hour-lab" }
    ]
  }
];

export const experience = [
  {
    "role": "Undergraduate Research Assistant",
    "org": "Penn State Harrisburg, with Dr. Sayed Reza",
    "line": "Testing a Bluetooth pressure insole for home rehabilitation and developing a view of its sensor readings.",
    "location": "Middletown, PA",
    "dates": "Sep 2026 to Present",
    "bullets": [
      "Built an Arduino-to-browser link over USB serial that mirrors a live switch, then took on a low-cost wearable foot sensor for rehab patients. Sensor development is in progress."
    ]
  },
  {
    "role": "Multimedia Specialist",
    "org": "Center for Teaching Excellence, Penn State Harrisburg",
    "line": "Recording audio descriptions and editing captions for lecture videos in Premiere Pro.",
    "location": "Middletown, PA",
    "dates": "Jun 2026 to Present",
    "bullets": [
      "Create audio descriptions and closed captions for recorded lecture videos, improving accessibility for visually impaired students university-wide.",
      "Edit and process video content in Adobe Premiere Pro alongside the department's multimedia specialist to prepare polished, accessible final cuts.",
      "Record original narration audio for description tracks, balancing clarity and pacing to meet accessibility standards."
    ]
  },
  {
    "role": "MCREU Summer Research Fellow",
    "org": "Penn State Harrisburg, with Dr. Taoufik Meklachi",
    "dates": "Jun 2026 to Aug 2026",
    "line": "Compared resonance predictions from a MATLAB model with full simulations in COMSOL."
  },
  {
    "role": "Undergraduate Researcher, Nanophotonics",
    "org": "Penn State Harrisburg, with Dr. Taoufik Meklachi",
    "dates": "Dec 2025 to May 2026",
    "line": "Studied nanoshell resonance and checked a numerical model against published results."
  },
  {
    "role": "Technical Team Manager",
    "org": "CoBuy (university-incubated startup)",
    "line": "Led the technical team for a campus startup and used student feedback to improve retention.",
    "location": "Ahmedabad, India",
    "dates": "Jun 2024 to Nov 2025",
    "bullets": [
      "Led a 13-person technical team, replacing ad-hoc tooling with systems the company could scale on across a 2,000-student campus.",
      "Talked with students and potential users to understand their needs and pain points, then fed their feedback into feature priorities and user flows.",
      "Found the retention bottleneck in engagement data, shipped the changes that followed, and drove a 39% rise in engagement.",
      "Presented the analysis and the reasoning behind each recommendation to company leadership."
    ]
  },
  {
    "role": "Software and QA Intern",
    "org": "Silver Touch Technologies Limited",
    "line": "Designed ERP screens in Figma, built Odoo features and tested releases.",
    "location": "Ahmedabad, India",
    "dates": "Aug 2024 to Jan 2025",
    "bullets": [
      "Shipped 3+ production features in Java, Python and JavaScript, building backend APIs and connecting them to existing modules of an Odoo ERP platform.",
      "Designed wireframes and mockups in Figma for the ERP front end and a job portal: homepage, job search and user dashboard.",
      "Ran functional and regression testing, reproducing and documenting defects so developers could act on them, then verifying each fix.",
      "Worked in an Agile team of 10+ engineers; the completion letter records performance above expectations."
    ]
  },
  {
    "role": "Software and QA Intern",
    "org": "BexCode IT / Outsourcing Services",
    "line": "Built Angular screens and tested registration and login for a medication app.",
    "location": "Ahmedabad, India",
    "dates": "Jun 2024 to Aug 2024",
    "bullets": [
      "Built Angular and TypeScript screens on C#/.NET REST APIs for MyPillPal, a connected medication-adherence product for a healthcare client.",
      "Wrote positive and negative test scenarios for registration and login, and checked that data was stored and read back correctly.",
      "Found and documented defects across user-facing features and verified the fixes."
    ]
  },
  {
    "role": "Technical Member Head",
    "org": "ISTE Students' Chapter IT-NU",
    "line": "I helped plan and run technical workshops for other students at Nirma.",
    "location": "Ahmedabad, India",
    "dates": "Aug 2023 to Oct 2025",
    "bullets": [
      "Planned and ran student technical workshops and chapter events."
    ]
  },
  {
    "role": "Technical Team Member",
    "org": "Computer Society of India, Nirma University",
    "line": "I worked on Logisim and Simulink projects and helped run our seminars and hackathons.",
    "location": "Ahmedabad, India",
    "dates": "May 2023 to Oct 2025",
    "bullets": [
      "Worked on Logisim and Simulink projects, and helped run seminars and hackathons."
    ]
  },
  {
    "role": "Client Website Development",
    "org": "Softtech",
    "dates": "Client project",
    "line": "I worked on the website for Unique Hair Cutz."
  },
  {
    "role": "Sales Specialist and Cashier",
    "org": "Penn State Food Services",
    "dates": "Previously",
    "line": "I worked the register and helped customers on campus."
  },
  {
    "role": "Global Ambassador",
    "org": "Penn State Harrisburg, Office of Global Engagement",
    "dates": "Previously",
    "line": "I served as a student ambassador after moving from Nirma to Penn State."
  },
  {
    "role": "Peer Mentor",
    "org": "Campus mentoring",
    "dates": "Previously",
    "line": "I’ve been a campus peer mentor. At Nirma I also helped younger students work through course choices and questions about studying in the US."
  }
];

export const research = {
  "title": "How closely does a small MATLAB model match a full simulation?",
  "role": "MCREU Summer Research Fellow",
  "advisor": "Dr. Taoufik Meklachi, Penn State Harrisburg",
  "dates": "Summer 2026",
  "abstract": "I studied how light scatters from a tiny silica sphere coated in gold. My model gave a quality factor of 8.85. COMSOL gave 7.08. Comparing the widths of the two peaks became a more interesting question than just lining them up.",
  "bullets": [
    "Extended a MATLAB Fixed-Point Iterative Solver to derive Scattering Cross Section, Q-factor, and Enhancement Factor for 2- and 3-layer spherical nanostructures (Silica/Gold) using Johnson & Christy empirical datasets.",
    "Prior role (Undergraduate Research Assistant, Jan to May 2026): validated Au₂S@Au nanoshell plasmon resonance tuning curves against Halas (1999) benchmarks via pchip-interpolated permittivity solvers."
  ],
  "honors": [
    "CPEWC Undergraduate Research Award 2026",
    "Presented at the Joint Mathematics Meetings 2026",
    "Poster at the Penn State Undergraduate Exhibition, April 2026"
  ]
};

export const caseStudy = {
  "title": "What should the handbook say to a student?",
  "subtitle": "I kept coming back to one question. What do you tell someone when the answer is in a document they can’t read?",
  "role": "Solo project. Design decisions, implementation, and evaluation.",
  "dates": "2026",
  "tools": [
    "Python",
    "Gemini API",
    "MCP",
    "Claude Code",
    "Decision records"
  ],
  "metrics": [
    {
      "value": "40/48 to 45/48",
      "label": "right source found"
    },
    {
      "value": "7/10 to 9/10",
      "label": "correct nothing-found replies"
    },
    {
      "value": "0",
      "label": "restricted leaks"
    }
  ],
  "metricsNote": "These are from the first evaluation, 48 questions, which is the one this story is about. The set has since grown to 91 cases with 30 held out; the numbers at the top of this page are from that newer set.",
  "sections": [
    {
      "heading": "The problem",
      "body": [
        "A student asks what to do about a hacked account. The university has a policy, but only staff can read it. I had to decide what the student would see."
      ]
    },
    {
      "heading": "What the student would see",
      "body": [
        "I tried saying we couldn’t find any guidance. That would send the student away even though the university had a policy.",
        "The other answer acknowledged the policy. That helped the student find the right office, but it also told them that a document existed."
      ]
    },
    {
      "heading": "The decision",
      "body": [
        "I went with the second answer. The student sees the access level and can ask staff for help. The filename, title and text stay hidden."
      ]
    },
    {
      "heading": "Where the design failed",
      "body": [
        "Word-matching retrieval fired on innocent questions that happened to share vocabulary with a restricted document. The question \"Who is a full professor here?\" scored 0.28 against the compensation bands, higher than a legitimate staff match at 0.19, so no threshold separated them.",
        "The student got a warning about confidential material for what should have been a simple directory question."
      ]
    },
    {
      "heading": "How I measured it",
      "body": [
        "I wrote 48 questions and tested three access levels. Seven questions were reworded versions of earlier ones. I scored the search results separately so I could tell whether to fix the search or the answer.",
        "The search test takes about a second and runs without a model or API key."
      ]
    },
    {
      "heading": "What changed",
      "body": [
        "After I switched the search to embeddings, it found the right source for 45 of 48 questions, up from 40. It also handled nine of ten empty results correctly, up from seven.",
        "The final answers still scored 94.7%. It turned out the model was already rewriting questions before the search, which made up for some of the misses."
      ]
    },
    {
      "heading": "A second, smaller iteration",
      "body": [
        "A teacher trying my classroom assistant hit a separate problem. Their browser blocked the popup that asked for a passcode.",
        "I put a small form on the page. Enter submits it and Escape closes it. The server still checks the passcode."
      ]
    },
    {
      "heading": "What I would do next",
      "body": [
        "I’d count how often people get a warning on an ordinary question. I’d also give staff individual accounts so access can follow each person."
      ]
    }
  ],
  "links": [
    {
      "label": "Read the code and decision records",
      "href": "https://github.com/Shrey-Parikh31/rbac-rag-assistant"
    },
    {
      "label": "Try the classroom assistant",
      "href": "https://highschool-rag-chatbot.vercel.app"
    }
  ]
};

// The shelf, in order. `code` is the repository a book links to, when there is a public one.
export const universes = [
  { "id": "redacted-city", "name": "Document search", "project": "RBAC RAG Assistant", "code": "https://github.com/Shrey-Parikh31/rbac-rag-assistant" },
  { "id": "stagerush", "name": "Ticket sales", "project": "StageRush", "code": "https://github.com/Shrey-Parikh31/stagerush" },
  { "id": "rush-hour", "name": "AI serving", "project": "Rush-hour Lab", "code": "https://github.com/Shrey-Parikh31/rush-hour-lab" },
  { "id": "margin-notes", "name": "Education", "project": "AI Classroom Assistant", "code": "https://github.com/Shrey-Parikh31/highschool-rag-chatbot" },
  { "id": "last-bit", "name": "Firmware review", "project": "Optic Review Lab", "code": "https://github.com/Shrey-Parikh31/optic-review-lab" },
  { "id": "top-speed", "name": "Mobile telemetry", "project": "DriveScore", "code": "https://github.com/Shrey-Parikh31/drivescore" },
  { "id": "plugins", "name": "Developer tools", "project": "Claude Code plugins", "code": "https://github.com/Shrey-Parikh31/tool-picker" },
  { "id": "clot-curve", "name": "Medical imaging", "project": "TEG Image Reader" }
];
