/**
 * Local stand-in for `@neutron/react` (HCA's private design system).
 *
 * vite.config.ts and tsconfig.json alias `@neutron/react` to this file, so the app's components
 * import it unchanged. Only the components and props the app uses are implemented.
 * To go back to the real package, remove the alias.
 *
 * Layout/spacing utility classes (d-flex, mt-3, col-lg-6 …) come from Bootstrap's grid + utilities CSS;
 * the `neu-*` color/typography classes and component styles are in ./neutron.css.
 */
import React, { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import 'bootstrap/dist/css/bootstrap-utilities.min.css';
import '@fontsource/nunito-sans/400.css';
import '@fontsource/nunito-sans/600.css';
import '@fontsource/nunito-sans/700.css';
import './neutron.css';

const cx = (...classes: Array<string | number | false | null | undefined>) => classes.filter(Boolean).join(' ');

/** Neutron components emit `onNeuChange` with the new value in `detail.value`. */
export type NeuChangeEvent = { detail: { value: string } };

/* ---------------------------------------------------------------- icons */

const paths: Record<string, ReactNode> = {
  search: <path d="M10.5 3a7.5 7.5 0 0 1 5.96 12.05l4.25 4.24-1.42 1.42-4.24-4.25A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z" />,
  close: <path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5Z" />,
  'chevron-down': <path d="m6.4 8.6 5.6 5.6 5.6-5.6L19 10l-7 7-7-7 1.4-1.4Z" />,
  list: <path d="M4 5h2v2H4V5Zm4 0h12v2H8V5Zm-4 6h2v2H4v-2Zm4 0h12v2H8v-2Zm-4 6h2v2H4v-2Zm4 0h12v2H8v-2Z" />,
  map: <path d="m15 4.1 6-2v17.8l-6 2-6-2-6 2V4.1l6-2 6 2ZM10 5.7v12.5l4 1.3V7L10 5.7ZM8 5.6 5 6.6v12.5l3-1V5.6Zm11-.9-3 1v12.6l3-1V4.7Z" />,
};

export const NeuIcon = ({ name, className }: { name: string; className?: string }) => (
  <svg className={cx('neu-icon', className)} viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
    {paths[name]}
  </svg>
);

/* ---------------------------------------------------------------- NeuApp */

type NeuAppProps = { unit?: 'header' | 'content' | 'footer'; header?: 'sticky' | 'static'; className?: string; children?: ReactNode };

export const NeuApp = ({ unit, header, className, children }: NeuAppProps) => {
  if (unit === 'header') return <header className={cx('neu-app__header', className)}>{children}</header>;
  if (unit === 'content') return <main className={cx('neu-app__content', className)}>{children}</main>;
  if (unit === 'footer') return <footer className={cx('neu-app__footer', className)}>{children}</footer>;
  return <div className={cx('neu-app', header === 'sticky' && 'neu-app--sticky', className)}>{children}</div>;
};

/* ---------------------------------------------------------------- NeuButton */

type NeuButtonProps = {
  kind?: 'primary' | 'secondary' | 'tertiary';
  color?: string;
  disabled?: boolean;
  icon?: string;
  iconPosition?: 'start' | 'end';
  className?: string;
  type?: 'button' | 'submit';
  'aria-label'?: string;
  onNeuClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children?: ReactNode;
};

export const NeuButton = ({ kind = 'primary', disabled, icon, iconPosition = 'start', className, type = 'button', onNeuClick, children, ...rest }: NeuButtonProps) => (
  <button type={type} className={cx('neu-button', `neu-button--${kind}`, className)} disabled={disabled} onClick={onNeuClick} aria-label={rest['aria-label']}>
    {icon && iconPosition === 'start' && <NeuIcon name={icon} />}
    <span className="neu-button__label">{children}</span>
    {icon && iconPosition === 'end' && <NeuIcon name={icon} />}
  </button>
);

/* ---------------------------------------------------------------- NeuCard */

type NeuCardProps = { unit?: 'header' | 'content'; color?: string; kind?: 'elevated' | 'flat'; className?: string; children?: ReactNode };

export const NeuCard = ({ unit, kind = 'elevated', className, children }: NeuCardProps) => {
  if (unit === 'header') return <div className={cx('neu-card__header', className)}>{children}</div>;
  if (unit === 'content') return <div className={cx('neu-card__content', className)}>{children}</div>;
  return <article className={cx('neu-card', `neu-card--${kind}`, className)}>{children}</article>;
};

/* ---------------------------------------------------------------- NeuFeedback */

type NeuFeedbackProps = { kind?: 'spinner'; color?: string; label?: string; size?: string; text?: string; className?: string };

export const NeuFeedback = ({ label, text, className }: NeuFeedbackProps) => (
  <div className={cx('neu-feedback', className)} role="status" aria-live="polite">
    <span className="neu-spinner" aria-hidden="true" />
    {label && <div className="neu-feedback__label">{label}</div>}
    {text && <div className="neu-feedback__text">{text}</div>}
  </div>
);

/* ---------------------------------------------------------------- NeuGrid */

type NeuGridProps = {
  unit: 'container' | 'row' | 'column';
  fluid?: boolean;
  gutter?: 'standard' | 'none';
  gutterY?: boolean;
  col?: number;
  colSm?: number;
  colMd?: number;
  colLg?: number;
  colXl?: number;
  className?: string;
  children?: ReactNode;
};

export const NeuGrid = ({ unit, fluid, gutter, gutterY, col, colSm, colMd, colLg, colXl, className, children }: NeuGridProps) => {
  if (unit === 'container') return <div className={cx(fluid ? 'container-fluid' : 'container', className)}>{children}</div>;
  if (unit === 'row')
    return <div className={cx('row', gutter === 'none' ? 'g-0' : gutter === 'standard' && 'gx-4', gutterY && 'gy-4', className)}>{children}</div>;
  return (
    <div
      className={cx(
        col ? `col-${col}` : 'col',
        colSm && `col-sm-${colSm}`,
        colMd && `col-md-${colMd}`,
        colLg && `col-lg-${colLg}`,
        colXl && `col-xl-${colXl}`,
        className
      )}
    >
      {children}
    </div>
  );
};

/* ---------------------------------------------------------------- NeuSpacing */

type NeuSpacingProps = { kind?: 'standard'; size?: 'sm' | 'md' | 'lg'; className?: string; children?: ReactNode };

export const NeuSpacing = ({ size = 'md', className, children }: NeuSpacingProps) => (
  <div className={cx('neu-spacing', `neu-spacing--${size}`, className)}>{children}</div>
);

/* ---------------------------------------------------------------- shared: close on outside click */

const useOutsideClick = (ref: React.RefObject<HTMLElement>, active: boolean, onOutside: () => void) => {
  useEffect(() => {
    if (!active) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, active, onOutside]);
};

/* ---------------------------------------------------------------- NeuSearch */

type NeuSearchProps = {
  label: string;
  labelHidden?: boolean;
  color?: string;
  dropdown?: boolean;
  required?: boolean;
  value?: string;
  invalid?: string;
  tip?: string;
  placeholder?: string;
  autocomplete?: string;
  className?: string;
  onNeuChange?: (e: NeuChangeEvent) => void;
  /** Dropdown content (rendered while the input has focus). */
  children?: ReactNode;
};

export const NeuSearch = ({
  label,
  labelHidden,
  dropdown,
  required,
  value = '',
  invalid,
  tip,
  placeholder = 'Search',
  autocomplete,
  className,
  onNeuChange,
  children,
}: NeuSearchProps) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  useOutsideClick(rootRef, open, () => setOpen(false));

  const showInvalid = required && touched && !open && !value && invalid;
  const change = (v: string) => onNeuChange?.({ detail: { value: v } });

  return (
    <div ref={rootRef} className={cx('neu-field', 'neu-search', className)}>
      <label htmlFor={id} className={cx('neu-field__label', labelHidden && 'visually-hidden')}>
        {label}
      </label>
      <div className={cx('neu-input', showInvalid && 'neu-input--invalid')}>
        <NeuIcon name="search" className="neu-input__icon" />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role={dropdown ? 'combobox' : undefined}
          aria-expanded={dropdown ? open : undefined}
          aria-controls={dropdown ? `${id}-list` : undefined}
          aria-describedby={`${id}-tip`}
          aria-invalid={showInvalid ? true : undefined}
          aria-required={required}
          autoComplete={autocomplete}
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTouched(true)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          onChange={(e) => {
            setOpen(true);
            change(e.target.value);
          }}
        />
        {value && (
          <button
            type="button"
            className="neu-input__clear"
            aria-label="Clear search"
            onClick={() => {
              change('');
              inputRef.current?.focus();
            }}
          >
            <NeuIcon name="close" />
          </button>
        )}
      </div>
      {dropdown && open && (
        // mousedown is prevented so the input keeps focus while an option is clicked
        <div id={`${id}-list`} className="neu-search__dropdown" role="listbox" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
      {showInvalid ? (
        <div id={`${id}-tip`} className="neu-field__invalid">
          {invalid}
        </div>
      ) : (
        tip && (
          <div id={`${id}-tip`} className="neu-field__tip">
            {tip}
          </div>
        )
      )}
    </div>
  );
};

/* ---------------------------------------------------------------- NeuSelect */

type NeuSelectProps = {
  /** `unit="option"` marks a child option; it renders nothing on its own. */
  unit?: 'option';
  value?: string;
  label?: string;
  filter?: boolean;
  kind?: 'single';
  invalid?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  onNeuChange?: (e: NeuChangeEvent) => void;
  children?: ReactNode;
};

const textOf = (node: ReactNode): string =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : Array.isArray(node) ? node.map(textOf).join('') : '';

export const NeuSelect = (props: NeuSelectProps) => {
  if (props.unit === 'option') return null;
  return <NeuSelectRoot {...props} />;
};

const NeuSelectRoot = ({ value = '', label, filter, invalid, required, placeholder, className, onNeuChange, children }: NeuSelectProps) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const options = React.Children.toArray(children)
    .filter(React.isValidElement)
    .map((el) => {
      const p = el.props as { value: string | number; children?: ReactNode };
      return { value: String(p.value), label: textOf(p.children) };
    });
  const visible = filter && query ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : options;
  const selected = options.find((o) => o.value === String(value));
  const placeholderText = placeholder ?? label ?? 'Select';

  const close = (focusTrigger = false) => {
    setOpen(false);
    setQuery('');
    setTouched(true);
    if (focusTrigger) triggerRef.current?.focus();
  };
  useOutsideClick(rootRef, open, () => close());

  const openList = () => {
    setActive(Math.max(0, visible.findIndex((o) => o.value === String(value))));
    setOpen(true);
  };
  const choose = (v: string) => {
    onNeuChange?.({ detail: { value: v } });
    close(true);
  };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') setActive((i) => Math.min(visible.length - 1, i + 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(0, i - 1));
    else if (e.key === 'Enter' && visible[active]) choose(visible[active].value);
    else if (e.key === 'Escape') close(true);
    else return;
    e.preventDefault();
  };

  const showInvalid = required && touched && !open && !value && invalid;

  return (
    <div ref={rootRef} className={cx('neu-field', 'neu-select', className)}>
      {label && (
        <div id={`${id}-label`} className="neu-field__label">
          {label}
        </div>
      )}
      <button
        ref={triggerRef}
        type="button"
        className={cx('neu-input', 'neu-select__trigger', open && 'neu-input--focus', showInvalid && 'neu-input--invalid')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? `${id}-label ${id}-value` : undefined}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            openList();
          }
        }}
      >
        <span id={`${id}-value`} className="neu-select__value">
          {selected ? selected.label : placeholderText}
        </span>
        <NeuIcon name="chevron-down" className={cx('neu-select__chevron', open && 'neu-select__chevron--open')} />
      </button>
      {open && (
        <div className="neu-select__panel" onKeyDown={onListKey}>
          {filter && (
            <div className="neu-input neu-select__filter">
              <NeuIcon name="search" className="neu-input__icon" />
              <input
                autoFocus
                type="text"
                aria-label="Filter options"
                placeholder="Filter by keyword"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
              />
            </div>
          )}
          <ul className="neu-select__list" role="listbox" aria-labelledby={label ? `${id}-label` : undefined} tabIndex={filter ? -1 : 0} ref={(el) => !filter && el?.focus()}>
            {visible.length === 0 && <li className="neu-select__empty">No matches</li>}
            {visible.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === String(value)}
                className={cx('neu-select__option', i === active && 'neu-select__option--active', o.value === String(value) && 'neu-select__option--selected')}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o.value)}
              >
                {o.label}
              </li>
            ))}
          </ul>
        </div>
      )}
      {showInvalid && <div className="neu-field__invalid">{invalid}</div>}
    </div>
  );
};
