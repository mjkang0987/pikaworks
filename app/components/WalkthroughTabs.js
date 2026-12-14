'use client';

import { useId, useRef, useState } from 'react';

export default function WalkthroughTabs({ labels, children, ariaLabel = '가족 앨범 이용 방법' }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const buttons = useRef([]);

  function navigate(event, index) {
    const destinations = {
      ArrowLeft: (index + labels.length - 1) % labels.length,
      ArrowRight: (index + 1) % labels.length,
      Home: 0,
      End: labels.length - 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={ariaLabel} className={`mb-6 grid gap-2 rounded-xl border border-border bg-white p-1.5 ${labels.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {labels.map((label, index) => (
          <button
            key={label}
            ref={(button) => { buttons.current[index] = button; }}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => navigate(event, index)}
            className="cursor-pointer rounded-lg px-3 py-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand aria-selected:bg-ink aria-selected:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      {children.map((panel, index) => (
        <div
          key={labels[index]}
          id={`${id}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          tabIndex={0}
          hidden={active !== index}
        >
          {panel}
        </div>
      ))}
    </>
  );
}
