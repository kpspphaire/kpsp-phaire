'use client';

import { useState, useId } from 'react';
import styles from './list.module.css';



export default function LocationSearch({ initial = '', places, label }) {
  const id = useId();
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = places.filter(place => place.toLowerCase().includes(value.trim().toLowerCase()));
  const manual = value.trim() !== '' && matches.length === 0;
  if (manual) matches.push(value.trim());
  const visible = open && matches.length > 0;

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function choose(place, event) {
    if (manual) event.currentTarget.closest('form').requestSubmit();
    else setValue(place);
    close();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && visible) {
      event.preventDefault();
      close();
    } else if (event.key === 'Enter' && visible && active >= 0) {
      event.preventDefault();
      choose(matches[active], event);
      close();
    } else if (matches.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? (active + 1) % matches.length
        : active <= 0 ? matches.length - 1 : active - 1;
      setOpen(true);
      setActive(next);
      requestAnimationFrame(() => document.getElementById(id + '-' + next)?.scrollIntoView({ block: 'nearest' }));
    }
  }

  return <div className={styles.location}>
    <label htmlFor={id}>{label}</label>
    <input id={id} name="q" role="combobox" autoComplete="off" value={value}
      placeholder="Type or select a location" aria-expanded={visible} aria-autocomplete="list"
      aria-controls={id + '-options'} aria-activedescendant={visible && active >= 0 ? id + '-' + active : undefined}
      onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onBlur={close} onKeyDown={onKeyDown}
      onChange={event => { setValue(event.target.value); setActive(-1); setOpen(true); }} />
    <ul hidden={!visible} id={id + '-options'} role="listbox" aria-label="Suggested locations" className={styles.locations}>
      {matches.map((place, index) =>
        <li role="option" id={id + '-' + index} key={place} aria-selected={active === index}
          onMouseDown={event => event.preventDefault()} onClick={event => choose(place, event)}>
          {manual ? <>Search for <strong style={{overflowWrap: "anywhere"}}>&ldquo;{place}&rdquo;</strong></> : place}
        </li>
      )}
    </ul>
  </div>;
}
