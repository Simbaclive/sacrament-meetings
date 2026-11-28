import Link from 'next/link';

interface PaginationProps {
  query: string;
  page: number;
  totalPages: number;
}

export default function Pagination({ query, page, totalPages }: PaginationProps) {
  const pageHref = (target: number) => {
    const params = new URLSearchParams({ page: String(target) });
    if (query) params.set('query', query);
    return `/meetings?${params.toString()}`;
  };
  const linkClass = 'rounded border border-border px-3 py-2 text-sm text-brand underline';

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={pageHref(page - 1)} className={linkClass}>
          Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm">
        Page {page} of {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={pageHref(page + 1)} className={linkClass}>
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
