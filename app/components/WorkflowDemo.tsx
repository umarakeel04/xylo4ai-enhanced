'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { solutions } from '../solutions';
import AgentChat from './AgentChat';
import styles from './WorkflowDemo.module.css';

export default function WorkflowDemo() {
  const [agentIndex, setAgentIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const agent = solutions[agentIndex];

  useEffect(() => {
    function selectLinkedAgent() {
      const index = solutions.findIndex(({ id }) => window.location.hash === `#demo-${id}`);
      if (index === -1) return;
      setAgentIndex(index);
    }

    selectLinkedAgent();
    window.addEventListener('hashchange', selectLinkedAgent);
    return () => window.removeEventListener('hashchange', selectLinkedAgent);
  }, []);

  function selectAgent(index: number) {
    setAgentIndex(index);
    window.history.replaceState(window.history.state, '', `#demo-${solutions[index].id}`);
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % solutions.length; break;
      case 'ArrowLeft': next = (index + solutions.length - 1) % solutions.length; break;
      case 'Home': next = 0; break;
      case 'End': next = solutions.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectAgent(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className={styles.section} id="demo" aria-labelledby="demo-heading">
      {solutions.map(({ id }) => (
        <span className={styles.anchor} id={`demo-${id}`} key={id} aria-hidden="true" />
      ))}
      <div className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive demo</p>
            <h2 id="demo-heading">Test-drive an AI agent.</h2>
          </div>
          <p>Choose an agent and ask it a question. Try an example if you’d like a starting point.</p>
        </div>
        <div className={styles.workbench} style={{ '--demo-accent': agent.color } as CSSProperties}>
          <div className={styles.tabs} role="tablist" aria-label="AI agents">
            {solutions.map(({ id, shortName, color }, index) => (
              <button
                ref={(element) => { tabs.current[index] = element; }}
                className={styles.tab}
                type="button"
                key={id}
                role="tab"
                id={`agent-tab-${id}`}
                aria-controls={`agent-panel-${id}`}
                aria-selected={index === agentIndex}
                tabIndex={index === agentIndex ? 0 : -1}
                onClick={() => selectAgent(index)}
                onKeyDown={(event) => navigateTabs(event, index)}
              >
                <span className={styles.agentDot} style={{ backgroundColor: color }} aria-hidden="true" />
                {shortName}
              </button>
            ))}
          </div>
          {solutions.map((solution, index) => (
            <div
              className={styles.panel}
              role="tabpanel"
              id={`agent-panel-${solution.id}`}
              aria-labelledby={`agent-tab-${solution.id}`}
              hidden={index !== agentIndex}
              key={solution.id}
            >
              <AgentChat agent={solution} active={index === agentIndex} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
