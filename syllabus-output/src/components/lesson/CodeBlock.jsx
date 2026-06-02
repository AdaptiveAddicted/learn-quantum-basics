import { useState } from 'react';

function CodeBlock({ title, language, code }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="code-shell" aria-label={`${title} code example`}>
      <div className="code-header">
        <div className="code-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <strong>{title}</strong>
        <button onClick={onCopy} aria-label="Copy code" style={{ border: '1px solid var(--border)', borderRadius: 8, background: 'white', padding: '4px 8px' }}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>
        <code data-language={language}>{code}</code>
      </pre>
    </section>
  );
}

export default CodeBlock;
