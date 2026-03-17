import { useState } from 'react';
import { useData } from '../context/DataProvider';
import styles from './DocsView.module.css';

function renderMarkdown(content: string) {
  const lines = content.split('\n');
  const elements: JSX.Element[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let codeKey = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre key={`code-${codeKey++}`} className={styles.codeBlock}>
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    if (line.startsWith('### ')) {
      elements.push(
        <h4 key={i} className={styles.h4}>
          {line.slice(4)}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3 key={i} className={styles.h3}>
          {line.slice(3)}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h2 key={i} className={styles.h2}>
          {line.slice(2)}
        </h2>
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <li key={i} className={styles.listItem}>
          {line.slice(2)}
        </li>
      );
    } else if (line.trim() === '') {
      elements.push(<div key={i} className={styles.spacer} />);
    } else {
      elements.push(
        <p key={i} className={styles.paragraph}>
          {line}
        </p>
      );
    }
  }

  if (inCodeBlock && codeLines.length > 0) {
    elements.push(
      <pre key={`code-${codeKey}`} className={styles.codeBlock}>
        <code>{codeLines.join('\n')}</code>
      </pre>
    );
  }

  return elements;
}

export default function DocsView() {
  const { docs } = useData();
  const [selected, setSelected] = useState(0);

  if (docs.length === 0) {
    return (
      <div className={styles.empty}>
        No documentation files available.
      </div>
    );
  }

  const currentDoc = docs[selected];

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <h3 className={styles.sidebarTitle}>Documentation</h3>
        <nav className={styles.docList}>
          {docs.map((doc, i) => (
            <button
              key={doc.name}
              className={`${styles.docItem} ${i === selected ? styles.docItemActive : ''}`}
              onClick={() => setSelected(i)}
            >
              {doc.name}
            </button>
          ))}
        </nav>
      </aside>

      <div className={styles.content}>
        <div className={styles.docHeader}>
          <h2 className={styles.docTitle}>{currentDoc.name}</h2>
        </div>
        <div className={styles.docBody}>
          {renderMarkdown(currentDoc.content)}
        </div>
      </div>
    </div>
  );
}
