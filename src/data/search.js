const terms = [
  [/React|Angular|Figma|Three\.js/i, "frontend front end ui ux"],
  [/Kubernetes|ASP\.NET|Node\.js|MCP|PostgreSQL|server|API\b/i, "backend back end services"],
  [/Kubernetes|Terraform|Linux|Postfix|Prometheus/i, "infrastructure devops cloud"],
  [/PyTorch|Gemini|vLLM|\bRAG\b|classifier|AI Classroom/i, "ai ml machine learning"],
  [/Arduino|sensor|firmware|optic module/i, "embedded systems hardware"],
  [/caption|audio description/i, "accessibility a11y"],
];

export function keywords(project, group) {
  const description = [project.title, project.text, project.tools, group].join(" ");
  return [description, ...terms.filter(([match]) => match.test(description)).map(([, tag]) => tag)].join(" ");
}

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[-_/]+/g, " ");

export function matches(query, text) {
  const haystack = normalize(text);
  return normalize(query).trim().split(/\s+/).every(word => haystack.includes(word));
}
