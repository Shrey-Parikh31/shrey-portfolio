// Every skill on the skills page, and every place it was used. Stacks come from each repository's own manifest or README,
// jobs from the experience list, and the rest from the resume. `to` is where the proof lives. The capstone has no stack chosen yet, so it is left out.
const repo = (name) => "https://github.com/Shrey-Parikh31/" + name;

export const kinds = [
  ["Languages", ["Python", "JavaScript", "TypeScript", "Go", "Java", "C", "C++", "C#", "SQL", "MATLAB", "HTML/CSS"]],
  ["Apps and web", ["React", "Next.js", "Node.js", "FastAPI", "React Native", "Expo", "Angular", ".NET", "REST APIs", "Playwright", "Three.js", "Swing", "Odoo"]],
  ["AI and data", ["Gemini API", "RAG", "MCP", "vLLM", "Claude Code", "PyTorch", "NumPy", "pandas"]],
  ["Cloud and systems", ["Docker", "Kubernetes", "Terraform", "Google Cloud", "Prometheus", "Grafana", "CI", "Git", "PostgreSQL", "Oracle", "Linux", "Postfix", "Wireshark"]],
  ["Hardware and lab", ["Arduino", "Bluetooth", "COMSOL", "Logisim", "Simulink"]],
  ["Design and media", ["Figma", "Premiere Pro"]],
];

export const sources = [
  ["Projects", [
    { name: "RBAC RAG Assistant", to: "/#redacted-city", uses: ["Python", "Gemini API", "MCP", "NumPy", "Docker", "Kubernetes", "Google Cloud", "RAG", "CI", "Git"] },
    { name: "StageRush", to: "/#stagerush", uses: ["Python", "FastAPI", "TypeScript", "React", "SQL", "PostgreSQL", "REST APIs", "Playwright", "Docker", "CI", "Git"] },
    { name: "Rush-hour Lab", to: "/#rush-hour", uses: ["Python", "vLLM", "Prometheus", "Grafana", "Git"] },
    { name: "AI Classroom Assistant", to: "/#margin-notes", uses: ["TypeScript", "React", "Next.js", "Node.js", "HTML/CSS", "REST APIs", "PostgreSQL", "Gemini API", "RAG", "Git"] },
    { name: "Optic Review Lab", to: "/#last-bit", uses: ["C", "Python", "PostgreSQL", "REST APIs", "CI", "Git"] },
    { name: "DriveScore", to: "/#top-speed", uses: ["JavaScript", "React Native", "Expo", "Git"] },
    { name: "DriveScore Cloud", to: "/#top-speed", uses: ["Go", "Docker", "Kubernetes", "Terraform", "Git"] },
    { name: "Claude Code plugins", to: "/#plugins", uses: ["JavaScript", "TypeScript", "Claude Code", "Git"] },
    { name: "Issue Tracker", uses: ["C#", ".NET", "Angular", "TypeScript", "SQL", "REST APIs"] },
    { name: "Lecture accessibility toolkit", uses: ["React", "Gemini API"] },
    { name: "Splitwise Lite", to: repo("splitwise-lite"), uses: ["React", "JavaScript", "HTML/CSS", "Git"] },
    { name: "This portfolio", to: repo("shrey-portfolio"), uses: ["React", "Three.js", "JavaScript", "HTML/CSS", "Git"] },
    { name: "Digit classifier", uses: ["Python", "PyTorch"] },
  ]],
  ["Research", [
    { name: "Photonics research", to: "/#blueprint", uses: ["MATLAB", "COMSOL", "Git"] },
    { name: "Rehab insole", to: "/linkedin", uses: ["Arduino", "Bluetooth"] },
    { name: "Sensor data cleanup", uses: ["Python", "pandas"] },
  ]],
  ["Jobs and clubs", [
    { name: "Silver Touch Technologies", to: "/linkedin", uses: ["Java", "Python", "JavaScript", "Odoo", "REST APIs", "Figma"] },
    { name: "BexCode IT", to: "/linkedin", uses: ["Angular", "TypeScript", "C#", ".NET", "REST APIs"] },
    { name: "Center for Teaching Excellence", to: "/linkedin", uses: ["Premiere Pro"] },
    { name: "CoBuy", to: "/linkedin", uses: ["Python"] },
    { name: "Computer Society of India", to: "/linkedin", uses: ["Logisim", "Simulink"] },
  ]],
  ["Coursework", [
    { name: "Course Registration System", uses: ["Oracle", "SQL", "Python"] },
    { name: "Mail server lab", uses: ["Linux", "Postfix", "Wireshark"] },
    { name: "Operating systems labs", to: repo("os-lab-practicals"), uses: ["C", "Git"] },
    { name: "Logic circuits", to: repo("digital-logic-register-reference-circuit"), uses: ["Logisim", "Git"] },
    { name: "MATLAB statistics", to: repo("matlab-statistics-coursework"), uses: ["MATLAB", "Git"] },
    { name: "Java labs", to: repo("oop-lab-practicals"), uses: ["Java", "Git"] },
    { name: "Java desktop apps", to: repo("wordle-java"), uses: ["Java", "Swing", "Git"] },
    { name: "C labs and games", to: repo("c-mini-games"), uses: ["C", "C++", "Git"] },
  ]],
];

export const places = sources.flatMap(([, items]) => items);
export const usedIn = (skill) => places.filter((p) => p.uses.includes(skill));
