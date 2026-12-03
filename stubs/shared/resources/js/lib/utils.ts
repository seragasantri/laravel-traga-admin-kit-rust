/** Join class names, skipping falsy ones. */
export function cn(...classes: (string | false | null | undefined)[]): string {
    return classes.filter(Boolean).join(' ');
}

export function initials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const letters = parts.length > 1 ? [parts[0][0], parts[parts.length - 1][0]] : [parts[0]?.[0] ?? '?'];

    return letters.join('').toUpperCase();
}

const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

export function formatDate(value: string): string {
    return date.format(new Date(value));
}

export function formatDateTime(value: string): string {
    return dateTime.format(new Date(value));
}

/** "3 days ago", "in 2 hours", and so on. */
export function timeAgo(value: string): string {
    const seconds = (new Date(value).getTime() - Date.now()) / 1000;
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['year', 31_536_000],
        ['month', 2_592_000],
        ['week', 604_800],
        ['day', 86_400],
        ['hour', 3_600],
        ['minute', 60],
    ];

    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) {
            return relative.format(Math.round(seconds / size), unit);
        }
    }

    return 'just now';
}

/** Group permission names such as `users.view` by the part before the dot. */
export function groupPermissions(names: string[]): [string, string[]][] {
    const groups = new Map<string, string[]>();

    for (const name of names) {
        const group = name.includes('.') ? name.slice(0, name.indexOf('.')) : 'other';
        groups.set(group, [...(groups.get(group) ?? []), name]);
    }

    return [...groups.entries()];
}

export function titleCase(value: string): string {
    return value.replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}
