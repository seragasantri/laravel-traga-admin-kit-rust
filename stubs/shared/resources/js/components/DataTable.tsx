import { router } from '@inertiajs/react';
import {
    functionalUpdate,
    rowPaginationFeature,
    rowSortingFeature,
    tableFeatures,
    useTable,
} from '@tanstack/react-table';
import type { ColumnDef, PaginationState, RowData, SortingState } from '@tanstack/react-table';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Inbox,
    Search,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Combobox } from '@/components/ui/Combobox';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';
import type { Paginator, TableFilters } from '@/types';

/** Server-side sorting and pagination. Column ids name the server's `sort` values. */
export const features = tableFeatures({ rowSortingFeature, rowPaginationFeature });

export type TableFeatures = typeof features;

// `any` lets each column keep its own value type.
export type Columns<TData extends RowData> = ColumnDef<TableFeatures, TData, any>[];

type Changes<F> = { [K in keyof F]?: F[K] | null } & { page?: number };

export interface ServerTable<F extends TableFilters> {
    filters: F;
    loading: boolean;
    update: (changes: Changes<F>) => void;
}

const SETTINGS = ['sort', 'direction', 'per_page'];
const PAGE_SIZES = [5, 10, 25, 50, 100].map((size) => ({ value: String(size), label: `${size} / page` }));
const NO_ROWS: never[] = [];

/**
 * Reloads only the table's prop and the filters when the query changes, so the rest of the page
 * stays as it is. Changing anything but the page goes back to the first page.
 */
export function useServerTable<F extends TableFilters>(prop: string, filters: F): ServerTable<F> {
    const [loading, setLoading] = useState(false);

    const update = (changes: Changes<F>) => {
        router.get(window.location.pathname, query({ ...filters, page: undefined, ...changes }), {
            only: [prop, 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    return { filters, loading, update };
}

function query(values: Record<string, unknown>): Record<string, string | number> {
    const entries = Object.entries(values).flatMap(([key, value]): [string, string | number][] => {
        if (typeof value === 'string' && value.trim() !== '') {
            return [[key, value.trim()]];
        }

        return typeof value === 'number' ? [[key, value]] : [];
    });

    const result = Object.fromEntries(entries);

    // Leave defaults out of the URL.
    if (!result.sort) delete result.direction;
    if (result.direction === 'asc') delete result.direction;
    if (result.per_page === 10) delete result.per_page;
    if (result.page === 1) delete result.page;

    return result;
}

export function DataTable<TData extends RowData, F extends TableFilters>({
    table: server,
    data,
    columns,
    search,
    toolbar,
    empty = 'Nothing here yet.',
}: {
    table: ServerTable<F>;
    /** Undefined while the deferred prop loads. */
    data: Paginator<TData> | undefined;
    columns: Columns<TData>;
    /** Placeholder for the search box. Leave it out to hide the search box. */
    search?: string;
    toolbar?: ReactNode;
    empty?: string;
}) {
    const { filters, loading, update } = server;
    const { sort, direction, per_page } = filters;

    const sorting = useMemo<SortingState>(
        () => (sort ? [{ id: sort, desc: direction === 'desc' }] : []),
        [sort, direction],
    );
    const pagination = useMemo<PaginationState>(
        () => ({ pageIndex: (data?.current_page ?? 1) - 1, pageSize: data?.per_page ?? per_page }),
        [data, per_page],
    );

    const table = useTable({
        features,
        columns,
        data: data?.data ?? NO_ROWS,
        rowCount: data?.total ?? 0,
        manualSorting: true,
        manualPagination: true,
        enableMultiSort: false,
        state: { sorting, pagination },
        onSortingChange: (updater) => {
            const [next] = functionalUpdate(updater, sorting);

            update({ sort: next?.id ?? null, direction: next?.desc ? 'desc' : 'asc' } as Changes<F>);
        },
        onPaginationChange: (updater) => {
            const next = functionalUpdate(updater, pagination);

            update(
                next.pageSize === pagination.pageSize
                    ? ({ page: next.pageIndex + 1 } as Changes<F>)
                    : ({ per_page: next.pageSize } as Changes<F>),
            );
        },
    });

    const filtered = Object.entries(filters).some(([key, value]) => !SETTINGS.includes(key) && value);
    const clearFilters = () =>
        update(
            Object.fromEntries(
                Object.keys(filters)
                    .filter((key) => !SETTINGS.includes(key))
                    .map((key) => [key, null]),
            ) as Changes<F>,
        );

    return (
        <Card className="overflow-hidden">
            {(search !== undefined || toolbar) && (
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                    {search !== undefined && (
                        <SearchBox
                            value={filters.search ?? ''}
                            placeholder={search}
                            onSearch={(text) => update({ search: text } as Changes<F>)}
                        />
                    )}
                    {toolbar && <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{toolbar}</div>}
                </div>
            )}

            <div className="relative">
                {loading && (
                    <div className="absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-brand-100">
                        <div className="h-full w-1/3 animate-progress bg-brand-600" />
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full min-w-160 text-left text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/70">
                            {table.getHeaderGroups().map((group) => (
                                <tr key={group.id}>
                                    {group.headers.map((header) => {
                                        const sorted = header.column.getIsSorted();

                                        return (
                                            <th
                                                key={header.id}
                                                aria-sort={
                                                    sorted === 'asc'
                                                        ? 'ascending'
                                                        : sorted === 'desc'
                                                          ? 'descending'
                                                          : undefined
                                                }
                                                className={cn(
                                                    'px-4 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase first:pl-6 last:pr-6',
                                                    header.column.id === 'actions' && 'text-right',
                                                )}
                                            >
                                                {header.isPlaceholder ? null : header.column.getCanSort() ? (
                                                    <button
                                                        type="button"
                                                        onClick={header.column.getToggleSortingHandler()}
                                                        className={cn(
                                                            'group -mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 uppercase transition hover:bg-slate-100 hover:text-slate-900',
                                                            sorted && 'text-brand-700',
                                                        )}
                                                    >
                                                        <table.FlexRender header={header} />
                                                        {sorted === 'asc' ? (
                                                            <ArrowUp className="size-3.5" />
                                                        ) : sorted === 'desc' ? (
                                                            <ArrowDown className="size-3.5" />
                                                        ) : (
                                                            <ArrowUpDown className="size-3.5 opacity-40 group-hover:opacity-100" />
                                                        )}
                                                    </button>
                                                ) : (
                                                    <table.FlexRender header={header} />
                                                )}
                                            </th>
                                        );
                                    })}
                                </tr>
                            ))}
                        </thead>

                        <tbody className={cn('divide-y divide-slate-100 transition-opacity', loading && 'opacity-50')}>
                            {data === undefined &&
                                Array.from({ length: Math.min(per_page, 8) }, (_, row) => (
                                    <tr key={row}>
                                        {columns.map((_, column) => (
                                            <td key={column} className="px-4 py-4 first:pl-6 last:pr-6">
                                                <Skeleton className={cn('h-4', column === 0 ? 'w-40' : 'w-24')} />
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                            {table.getRowModel().rows.map((row) => (
                                <tr key={row.id} className="transition-colors hover:bg-brand-50/40">
                                    {row.getAllCells().map((cell) => (
                                        <td
                                            key={cell.id}
                                            className={cn(
                                                'px-4 py-3.5 text-slate-600 first:pl-6 last:pr-6',
                                                cell.column.id === 'actions' && 'text-right',
                                            )}
                                        >
                                            <table.FlexRender cell={cell} />
                                        </td>
                                    ))}
                                </tr>
                            ))}

                            {data !== undefined && data.data.length === 0 && (
                                <tr>
                                    <td colSpan={columns.length} className="px-6 py-16">
                                        <div className="flex flex-col items-center gap-3 text-center">
                                            <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                                                <Inbox className="size-5" />
                                            </span>
                                            <p className="font-medium text-slate-900">
                                                {filtered ? 'No results match your filters.' : empty}
                                            </p>
                                            {filtered && (
                                                <Button variant="secondary" size="sm" onClick={clearFilters}>
                                                    Clear filters
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {loading && data !== undefined && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center">
                        <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-lg ring-1 shadow-slate-900/10 ring-slate-200">
                            <Spinner className="text-brand-600" />
                            Loading…
                        </span>
                    </div>
                )}
            </div>

            <footer className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                {data === undefined ? (
                    <Skeleton className="h-4 w-48" />
                ) : (
                    <p className="text-sm text-slate-500">
                        {data.total === 0 ? (
                            'No results'
                        ) : (
                            <>
                                Showing <span className="font-medium text-slate-900">{data.from}</span>–
                                <span className="font-medium text-slate-900">{data.to}</span> of{' '}
                                <span className="font-medium text-slate-900">{data.total}</span>
                            </>
                        )}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                    <Combobox
                        options={PAGE_SIZES}
                        value={String(pagination.pageSize)}
                        onChange={(size) => size && table.setPageSize(Number(size))}
                        searchPlaceholder="Rows per page…"
                        className="w-36"
                        disabled={data === undefined}
                    />

                    <nav aria-label="Pagination" className="flex items-center gap-1">
                        <PageButton
                            label="First page"
                            disabled={!table.getCanPreviousPage()}
                            onClick={() => table.firstPage()}
                        >
                            <ChevronsLeft />
                        </PageButton>
                        <PageButton
                            label="Previous page"
                            disabled={!table.getCanPreviousPage()}
                            onClick={() => table.previousPage()}
                        >
                            <ChevronLeft />
                        </PageButton>
                        {pages(pagination.pageIndex, table.getPageCount()).map((page, index) =>
                            page === null ? (
                                <span key={`gap-${index}`} className="px-1 text-slate-400">
                                    …
                                </span>
                            ) : (
                                <PageButton
                                    key={page}
                                    label={`Page ${page + 1}`}
                                    current={page === pagination.pageIndex}
                                    onClick={() => table.setPageIndex(page)}
                                >
                                    {page + 1}
                                </PageButton>
                            ),
                        )}
                        <PageButton
                            label="Next page"
                            disabled={!table.getCanNextPage()}
                            onClick={() => table.nextPage()}
                        >
                            <ChevronRight />
                        </PageButton>
                        <PageButton
                            label="Last page"
                            disabled={!table.getCanNextPage()}
                            onClick={() => table.lastPage()}
                        >
                            <ChevronsRight />
                        </PageButton>
                    </nav>
                </div>
            </footer>
        </Card>
    );
}

/** Page indexes around the current page, with `null` for gaps. */
function pages(current: number, count: number): (number | null)[] {
    const shown = [...new Set([0, current - 1, current, current + 1, count - 1])]
        .filter((page) => page >= 0 && page < count)
        .sort((a, b) => a - b);

    return shown.flatMap((page, index) => (index > 0 && page - shown[index - 1] > 1 ? [null, page] : [page]));
}

function PageButton({
    label,
    current = false,
    disabled = false,
    onClick,
    children,
}: {
    label: string;
    current?: boolean;
    disabled?: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-current={current ? 'page' : undefined}
            disabled={disabled}
            onClick={onClick}
            className={cn(
                'inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
                current
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )}
        >
            {children}
        </button>
    );
}

function SearchBox({
    value,
    placeholder,
    onSearch,
}: {
    value: string;
    placeholder: string;
    onSearch: (text: string) => void;
}) {
    const [text, setText] = useState(value);
    const search = useRef(onSearch);
    search.current = onSearch;

    useEffect(() => {
        if (text.trim() === value) {
            return;
        }

        const timer = setTimeout(() => search.current(text), 350);

        return () => clearTimeout(timer);
    }, [text, value]);

    return (
        <Input
            type="search"
            icon={<Search />}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full sm:max-w-xs"
        />
    );
}
