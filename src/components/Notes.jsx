// Every line here comes from the project's own README, incident log, decision records or scripts.
const ASKS = ["What was difficult", "What I decided", "What I’d change today"];
const notes = {
  "redacted-city": [
    "An honest refusal can still leak. Telling a student that a staff policy exists also tells them something about it.",
    "Documents are filtered by access level before anything is ranked, so a restricted one never competes for the answer. The student sees the level they would need, never the filename or the text.",
    "I’d count how often an ordinary question sets off a warning, and give staff individual accounts so access follows the person.",
  ],
  stagerush: [
    "Many fans click the same seat at the same moment, and exactly one may get it. An unpaid hold also has to free itself, even if the server crashes.",
    "Postgres locks the seat rows in order, and a hold simply runs out by the database’s clock, so no cleanup job is needed. A seat moves to paying before the bank is called, and a lost answer is asked for again with the same key.",
    "Anyone can sign in as any number until real text messages are added, so it can’t face the public yet. That comes first, then a public site on AWS.",
  ],
  "rush-hour": [
    "My first rule stopped people being locked out, but about a third of their requests were still refused. Every refusal went to someone who already had one seat and wanted another.",
    "Anyone holding a fair share has to leave two seats empty before taking more. I chose that by replaying recorded traffic through a few rules, then tested the winner on new traffic.",
    "It shares seats, not work, so a giant request counts the same as a tiny one. I’d count the work next, then repeat the test on a bigger server.",
  ],
  "margin-notes": [
    "The same API key gave my laptop and the live site two separate document stores. A file uploaded to one didn’t exist in the other.",
    "Each site now loads its documents through its own upload endpoint. Access is enforced at the search: a student’s question only ever reads the shared files, so there’s nothing to hide in the answer.",
    "Teachers share one passcode. Individual accounts would replace it, and the search boundary wouldn’t have to move.",
  ],
  "last-bit": [
    "The wrong version compiles and gets whole degrees right. Only a reading with a fraction gives it away.",
    "I tested bytes in and temperature out, then added a sixth case for FF FF, the smallest step below zero.",
    "These tests prove how the bytes are read, not that the sensor is accurate. Readings from a real module would come next.",
  ],
  "top-speed": [
    "A parked phone still reads a full 1 g, because the sensor can’t tell gravity from motion. One pothole also looks a lot like one brake.",
    "The app tracks gravity as a slow average and subtracts it. Then it waits 1.5 seconds between events, so one hard brake counts once.",
    "The cloud service keeps trips in memory, so a restart loses them. PostgreSQL is the next step.",
  ],
  plugins: [
    "A suggestion nobody needs is friction, so staying quiet had to be scored as carefully as picking well.",
    "An early version sent Claude the name of every installed skill, which tripled the cost. Taking the list out made no difference to accuracy.",
    "I wrote the 70 test prompts and their answers myself. Prompts from other people would be a stronger test.",
  ],
  "clot-curve": [
    "The chart arrives as a picture, so there are no readings behind it to look up.",
    "In this sketch, each column of pixels is one moment in time. The gap between its two edges is the width of the clot.",
    "The capstone itself is in design. The team has written the requirements, and this demo is my own sketch of the idea.",
  ],
  blueprint: [
    "Both curves sit at 800 nm, so they look like a match. Their widths disagree by a quarter.",
    "I compared quality factors, which come from the width: 8.85 from the model and 7.08 from COMSOL.",
    "The model’s curve borrows its position from the design target and its height from COMSOL. I’d make the model predict both.",
  ],
};

export default function Notes({ id }) {
  return <details className="engineering">
    <summary>Engineering notes</summary>
    <dl>{notes[id].map((line, i) => <div key={i}><dt>{id === "clot-curve" && i === 2 ? "Where it stands" : ASKS[i]}</dt><dd>{line}</dd></div>)}</dl>
  </details>;
}
