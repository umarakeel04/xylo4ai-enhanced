'use client';

import { useId, useState } from 'react';
import type { CSSProperties } from 'react';
import type { WorkflowModel } from '../visual-workflows';
import ModelViewer from './ModelViewer';
import styles from './ModelViewer.module.css';

export default function ModelExplorer({ title, models }: {
  title: string;
  models: readonly WorkflowModel[];
}) {
  const titleId = useId();
  const [modelIndex, setModelIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const model = models[modelIndex];

  function selectModel(index: number) {
    if (index === modelIndex) return;
    setModelIndex(index);
    setStepIndex(0);
  }

  return (
    <div className={styles.explorer} role="group" aria-labelledby={titleId} style={{ '--model-color': model.color } as CSSProperties}>
      <div className={styles.heading}>
        <h3 id={titleId}>{title}</h3>
        <div className={styles.picker} role="group" aria-label="Choose a workflow">
          {models.map(({ id, name }, index) => (
            <button type="button" key={id} aria-pressed={modelIndex === index} onClick={() => selectModel(index)}>{name}</button>
          ))}
        </div>
      </div>
      <div className={styles.layout}>
        <ModelViewer {...model} selected={stepIndex} onSelect={setStepIndex} />
        <div className={styles.detail}>
          <ol className={styles.steps} aria-label={`${model.name} workflow steps`}>
            {model.steps.map(({ title: step }, index) => (
              <li key={step}>
                <button type="button" aria-pressed={stepIndex === index} onClick={() => setStepIndex(index)}>
                  <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>{step}
                </button>
              </li>
            ))}
          </ol>
          <p className={styles.description} aria-live="polite">{model.steps[stepIndex].description}</p>
        </div>
      </div>
    </div>
  );
}
