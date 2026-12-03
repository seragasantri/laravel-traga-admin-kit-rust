import { Check, ChevronsUpDown, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode, RefObject } from 'react';

import { cn } from '@/lib/utils';

export interface ComboboxOption {
    value: string;
    label: string;
    description?: string;
}

interface Shared {
    options: ComboboxOption[];
    /** Submits the selection with forms under this name. Multiple values use `name[]`. */
    name?: string;
    id?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    disabled?: boolean;
    invalid?: boolean;
    className?: string;
}

/** A select whose options can be searched. */
export function Combobox({
    value,
    defaultValue = null,
    onChange,
    clearable = false,
    placeholder = 'Select an option',
    ...shared
}: Shared & {
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    clearable?: boolean;
}) {
    const [own, setOwn] = useState(defaultValue);
    const selected = value === undefined ? own : value;
    const option = shared.options.find((option) => option.value === selected);

    const choose = (next: string | null) => {
        setOwn(next);
        onChange?.(next);
    };

    return (
        <ComboboxShell
            {...shared}
            isSelected={(candidate) => candidate === selected}
            onPick={(candidate, close) => {
                choose(candidate);
                close();
            }}
            hidden={shared.name && <input type="hidden" name={shared.name} value={selected ?? ''} />}
            trigger={
                <>
                    <span className={cn('truncate', !option && 'text-slate-400')}>{option?.label ?? placeholder}</span>
                    {clearable && option && !shared.disabled && (
                        <ClearButton label="Clear selection" onClear={() => choose(null)} />
                    )}
                </>
            }
        />
    );
}

/** A searchable select that picks any number of options. */
export function MultiCombobox({
    value,
    defaultValue = [],
    onChange,
    placeholder = 'Select options',
    ...shared
}: Shared & {
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
}) {
    const [own, setOwn] = useState(defaultValue);
    const selected = value ?? own;
    const chosen = shared.options.filter((option) => selected.includes(option.value));

    const choose = (next: string[]) => {
        setOwn(next);
        onChange?.(next);
    };

    return (
        <ComboboxShell
            {...shared}
            isSelected={(candidate) => selected.includes(candidate)}
            onPick={(candidate) =>
                choose(
                    selected.includes(candidate)
                        ? selected.filter((item) => item !== candidate)
                        : [...selected, candidate],
                )
            }
            hidden={
                shared.name &&
                selected.map((item) => <input key={item} type="hidden" name={`${shared.name}[]`} value={item} />)
            }
            trigger={
                chosen.length === 0 ? (
                    <span className="truncate text-slate-400">{placeholder}</span>
                ) : (
                    <span className="flex min-w-0 flex-wrap gap-1.5 py-1">
                        {chosen.map((option) => (
                            <span
                                key={option.value}
                                className="inline-flex items-center gap-1 rounded-md bg-brand-50 py-0.5 pr-1 pl-2 text-xs font-medium text-brand-700 ring-1 ring-brand-200 ring-inset"
                            >
                                {option.label}
                                {!shared.disabled && (
                                    <ClearButton
                                        label={`Remove ${option.label}`}
                                        onClear={() => choose(selected.filter((item) => item !== option.value))}
                                    />
                                )}
                            </span>
                        ))}
                    </span>
                )
            }
        />
    );
}

function ClearButton({ label, onClear }: { label: string; onClear: () => void }) {
    return (
        <span
            role="button"
            tabIndex={-1}
            aria-label={label}
            onClick={(event) => {
                event.stopPropagation();
                onClear();
            }}
            onKeyDown={(event) => event.key === 'Enter' && onClear()}
            className="ml-auto inline-flex rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
            <X className="size-3.5" />
        </span>
    );
}

function ComboboxShell({
    options,
    id,
    searchPlaceholder = 'Search…',
    emptyMessage = 'No results found.',
    disabled,
    invalid,
    className,
    trigger,
    hidden,
    isSelected,
    onPick,
}: Shared & {
    trigger: ReactNode;
    hidden: ReactNode;
    isSelected: (value: string) => boolean;
    onPick: (value: string, close: () => void) => void;
}) {
    const listId = useId();
    const root = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);

    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return needle === ''
            ? options
            : options.filter((option) => `${option.label} ${option.description ?? ''}`.toLowerCase().includes(needle));
    }, [options, query]);

    const close = () => {
        setOpen(false);
        setQuery('');
        setActive(0);
    };

    useOutsideClick(root, open, close);

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive((index) => Math.min(index + 1, filtered.length - 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive((index) => Math.max(index - 1, 0));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const option = filtered[active];

            if (option) {
                onPick(option.value, close);
            }
        } else if (event.key === 'Escape') {
            event.preventDefault();
            close();
            button.current?.focus();
        } else if (event.key === 'Tab') {
            close();
        }
    };

    return (
        <div ref={root} className={cn('relative', className)}>
            {hidden}
            <button
                ref={button}
                id={id}
                type="button"
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                aria-invalid={invalid || undefined}
                onClick={() => (open ? close() : setOpen(true))}
                onKeyDown={(event) => {
                    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                        event.preventDefault();
                        setOpen(true);
                    }
                }}
                className={cn(
                    'flex min-h-10 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-left text-sm text-slate-900 shadow-xs transition hover:border-slate-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 aria-invalid:border-red-400',
                    open && 'border-brand-500 ring-4 ring-brand-100',
                )}
            >
                <span className="flex min-w-0 flex-1 items-center gap-2">{trigger}</span>
                <ChevronsUpDown className="size-4 shrink-0 text-slate-400" />
            </button>

            {open && (
                <div className="absolute inset-x-0 top-full z-40 mt-1.5 min-w-56 animate-slide-in overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
                    <div className="flex items-center gap-2 border-b border-slate-100 px-3">
                        <Search className="size-4 shrink-0 text-slate-400" />
                        <input
                            autoFocus
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setActive(0);
                            }}
                            onKeyDown={onKeyDown}
                            placeholder={searchPlaceholder}
                            aria-label={searchPlaceholder}
                            aria-controls={listId}
                            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                        />
                    </div>

                    <ul id={listId} role="listbox" className="max-h-64 overflow-y-auto p-1.5">
                        {filtered.length === 0 && (
                            <li className="px-3 py-6 text-center text-sm text-slate-500">{emptyMessage}</li>
                        )}
                        {filtered.map((option, index) => (
                            <OptionItem
                                key={option.value}
                                option={option}
                                active={index === active}
                                selected={isSelected(option.value)}
                                onHover={() => setActive(index)}
                                onPick={() => onPick(option.value, close)}
                            />
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function OptionItem({
    option,
    active,
    selected,
    onHover,
    onPick,
}: {
    option: ComboboxOption;
    active: boolean;
    selected: boolean;
    onHover: () => void;
    onPick: () => void;
}) {
    const item = useRef<HTMLLIElement>(null);

    useEffect(() => {
        if (active) {
            item.current?.scrollIntoView({ block: 'nearest' });
        }
    }, [active]);

    return (
        <li
            ref={item}
            role="option"
            aria-selected={selected}
            onMouseEnter={onHover}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onPick}
            className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700',
                active && 'bg-brand-50 text-brand-900',
            )}
        >
            <span className="grid min-w-0 flex-1">
                <span className={cn('truncate', selected && 'font-medium')}>{option.label}</span>
                {option.description && <span className="truncate text-xs text-slate-500">{option.description}</span>}
            </span>
            {selected && <Check className="size-4 shrink-0 text-brand-600" />}
        </li>
    );
}

export function useOutsideClick(ref: RefObject<HTMLElement | null>, active: boolean, onOutside: () => void) {
    const callback = useRef(onOutside);
    callback.current = onOutside;

    useEffect(() => {
        if (!active) {
            return;
        }

        const listener = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                callback.current();
            }
        };

        document.addEventListener('mousedown', listener);

        return () => document.removeEventListener('mousedown', listener);
    }, [ref, active]);
}

/** Turn plain names into options, such as role or permission names. */
export function toOptions(names: string[]): ComboboxOption[] {
    return names.map((name) => ({ value: name, label: name }));
}
