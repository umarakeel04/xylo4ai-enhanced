'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { HISTORY_LIMIT, QUESTION_LIMIT, type ChatReply, type ChatTurn } from '../demo-chat';
import type { Solution } from '../solutions';
import { demoSteps } from '../visual-workflows';
import { workflowExamples } from '../workflow-examples';
import ModelViewer from './ModelViewer';
import styles from './WorkflowDemo.module.css';

type CompletedTurn = ChatTurn & Pick<ChatReply, 'mode'>;

export default function AgentChat({ agent, active }: { agent: Solution; active: boolean }) {
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<CompletedTurn[]>([]);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const inputId = `demo-question-${agent.id}`;
  const examples = workflowExamples[agent.id];
  const demoStep = pending ? 1 : turns.length && !error ? 2 : 0;

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const log = transcript.current;
    if (active && log) log.scrollTop = log.scrollHeight;
  }, [active, turns, pending]);

  async function send(input: string) {
    const question = input.trim();
    if (!question || question.length > QUESTION_LIMIT || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setPending(question);
    setError('');
    setDraft((current) => current.trim() === question ? '' : current);

    try {
      const response = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: agent.id,
          question,
          history: turns.slice(-HISTORY_LIMIT).map(({ question, answer }) => ({ question, answer })),
        }),
        signal: controller.signal,
      });
      const reply: ChatReply = await response.json();
      if (!response.ok || typeof reply.answer !== 'string' || !['guided', 'generated'].includes(reply.mode)) {
        throw new Error('Invalid chat response');
      }
      setTurns((current) => [...current, { question, ...reply }]);
    } catch {
      if (!controller.signal.aborted) {
        setError('The reply couldn’t be loaded. Try sending your question again.');
        setDraft((current) => current || question);
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending('');
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <>
      <div className={styles.prompts}>
        <h3>{agent.name}</h3>
        <p>{agent.description}</p>
        <h4>Example prompts</h4>
        <div className={styles.choices}>
          {examples.map(({ prompt }) => (
            <button
              type="button"
              key={prompt}
              className={styles.choice}
              disabled={Boolean(pending)}
              onClick={() => void send(prompt)}
            >
              {prompt}
              <span className="arrow-icon" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div className={styles.conversation}>
        <div className={styles.chatHeader}>
          <span className={styles.agentDot} aria-hidden="true" />
          {agent.shortName}
          <span className={styles.chatHeaderNote}>Sample business data</span>
        </div>

        <div
          className={styles.transcript}
          ref={transcript}
          role="log"
          aria-label={`${agent.shortName} conversation`}
          aria-live={active ? 'polite' : 'off'}
          tabIndex={0}
        >
          {turns.length === 0 && !pending && (
            <div className={styles.reply}>
              <span className={styles.speaker}>{agent.shortName}</span>
              <p>Type a question below or choose an example to get started.</p>
            </div>
          )}
          {turns.map(({ question, answer, mode }, index) => (
            <div className={styles.turn} key={index}>
              <div className={styles.message}>
                <span className={styles.speaker}>You</span>
                <p>{question}</p>
              </div>
              <div className={styles.reply}>
                <span className={styles.speaker}>{agent.shortName}{mode === 'guided' ? ' · Guided demo' : ' · AI reply'}</span>
                <p>{answer}</p>
              </div>
            </div>
          ))}
          {pending && (
            <div className={styles.message}>
              <span className={styles.speaker}>You</span>
              <p>{pending}</p>
            </div>
          )}
        </div>

        <form className={styles.composer} onSubmit={submit}>
          <label htmlFor={inputId}>Your question</label>
          <div className={styles.composerRow}>
            <textarea
              id={inputId}
              rows={2}
              maxLength={QUESTION_LIMIT}
              value={draft}
              placeholder={`Ask ${agent.shortName} a question…`}
              enterKeyHint="send"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <button className="button" type="submit" disabled={Boolean(pending) || !draft.trim()}>
              Send <span className="arrow-icon" aria-hidden="true" />
            </button>
          </div>
          {pending && <p className={styles.chatStatus} role="status">Getting a reply…</p>}
          {error && <p className={styles.chatError} role="alert">{error}</p>}
        </form>
      </div>
      {active && (
        <div className={styles.requestFlow}>
          <h4>Your question in 3D</h4>
          <ModelViewer
            id="demo"
            name={`${agent.shortName} request`}
            color={agent.color}
            steps={demoSteps}
            selected={demoStep}
            compact
          />
          <ol className={styles.requestSteps} aria-label="Demo request progress">
            {demoSteps.map(({ title, description }, index) => (
              <li key={title} aria-current={index === demoStep ? 'step' : undefined} title={description}>{title}</li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}
