import { useRef } from "react";

const ADDING = [
  ["You add a file", "For example, an employee handbook."],
  ["It is cut into small pieces", "Each piece is a few sentences long."],
  ["The pieces are saved by meaning", "So they can be found even when you use different words."],
];

const ASKING = [
  ["You ask a question", "“How many days off do I get?”"],
  ["The closest pieces are found", "Up to 10 pieces that seem related to your question."],
  ["AI picks the best 3", "It keeps the ones most likely to hold the answer."],
  ["AI writes the answer", "“You get 25 days a year.” It is told to use only those pieces."],
  ["You can check it", "Click “Show text” to read the original words."],
];

function Flow({ title, steps }) {
  return (
    <section>
      <h3>{title}</h3>
      <ol className="flow">
        {steps.map(([name, detail]) => (
          <li key={name}>
            <strong>{name}</strong>
            <span>{detail}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function HowItWorks() {
  const dialog = useRef(null);
  const heading = useRef(null);

  function open() {
    dialog.current.showModal();
    // Otherwise the button at the bottom gets focus and small screens open scrolled down.
    heading.current.focus();
  }
  const close = () => dialog.current.close();

  return (
    <>
      <button
        className="info"
        aria-haspopup="dialog"
        onClick={open}
      >
        <span className="info-icon" aria-hidden="true">?</span>
        <span className="info-label">How it works</span>
      </button>
      <dialog
        ref={dialog}
        className="how"
        aria-labelledby="how-title"
        // A click on the dialog element itself is a click on the backdrop.
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        <div className="how-body">
          <h2 id="how-title" ref={heading} tabIndex={-1}>How it works</h2>
          <p>
            Like an open-book exam: the AI first finds the right lines in your document, then
            answers from them.
          </p>
          <div className="flows">
            <Flow title="When you add a document" steps={ADDING} />
            <Flow title="When you ask a question" steps={ASKING} />
          </div>
          <p className="how-note">
            AI can make mistakes, so check important answers. Your document text and questions are
            sent to Google Gemini to do this.
          </p>
          <button className="primary" onClick={close}>Got it</button>
        </div>
      </dialog>
    </>
  );
}
