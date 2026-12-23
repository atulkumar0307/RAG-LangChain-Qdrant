// Renders the small subset of Markdown Gemini uses, plus [Source n] citations.
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[Sources?\s[^\]]*\d[^\]]*\])/g;

function inline(text, onCite, sourceCount) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**") && part.length > 4) {
      return <strong key={i}>{inline(part.slice(2, -2), onCite, sourceCount)}</strong>;
    }
    if (part.startsWith("`") && part.length > 2) {
      return <code key={i}>{part.slice(1, -1)}</code>;
    }
    if (/^\[Sources?\s/.test(part)) {
      return part.match(/\d+/g).map((n) =>
        Number(n) >= 1 && Number(n) <= sourceCount ? (
          <button key={`${i}-${n}`} className="cite" aria-label={`Show source ${n}`} onClick={() => onCite(Number(n))}>
            {n}
          </button>
        ) : null
      );
    }
    return part;
  });
}

export default function Answer({ text, onCite, sourceCount }) {
  const render = (value) => inline(value, onCite, sourceCount);

  return (
    <div className="answer">
      {text.split(/```\w*\n?/).map((block, b) => {
        if (b % 2) return <pre key={b}><code>{block.trimEnd()}</code></pre>;

        const nodes = [];
        let list = null;
        block.split("\n").forEach((raw, i) => {
          const line = raw.trim();
          const item = line.match(/^(?:([-*•])|\d+[.)])\s+(.*)/);
          if (item) {
            const Tag = item[1] ? "ul" : "ol";
            if (list?.Tag !== Tag) {
              list = { Tag, key: i, items: [] };
              nodes.push(list);
            }
            list.items.push(<li key={i}>{render(item[2])}</li>);
          } else if (line) {
            list = null;
            const heading = line.match(/^#{1,6}\s+(.*)/);
            nodes.push(
              <p key={i}>{heading ? <strong>{render(heading[1])}</strong> : render(line)}</p>
            );
          }
        });
        return nodes.map((n) =>
          n.items ? <n.Tag key={`${b}-${n.key}`}>{n.items}</n.Tag> : <div key={`${b}-${n.key}`}>{n}</div>
        );
      })}
    </div>
  );
}
