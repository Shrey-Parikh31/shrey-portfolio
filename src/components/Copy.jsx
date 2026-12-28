import { useEffect, useRef, useState } from "react";

export default function Copy({ value, children, label }) {
  const [result, setResult] = useState("");
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult("Copied");
    } catch {
      setResult("manual");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(""), 5000);
  }
  return <>
    <button className="copy-action" onClick={copy} aria-label={label} data-cursor="Copy">
      <span role="status">{result === "Copied" ? result : children}</span>
    </button>
    {result === "manual" && <input aria-label="Select text to copy" value={value} readOnly autoFocus onFocus={e => e.target.select()}/>}
  </>;
}
