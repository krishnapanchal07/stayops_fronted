import type { BreadcrumbItem } from '@/types/ui';
import { breadcrumbsFromPath } from '@/utils/breadcrumbs';
import { cn } from '@/utils/cn';
import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  topbar?: boolean;
}

export function Breadcrumb({ items, topbar = false }: BreadcrumbProps) {
  const location = useLocation();
  const crumbs = items ?? breadcrumbsFromPath(location.pathname);
  if (!crumbs.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={topbar ? 'min-w-0' : undefined}>
      <ol className={cn('flex items-center gap-1 text-sm', topbar ? 'gap-2' : 'flex-wrap')}>
        {crumbs.map((item, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={cn('flex items-center gap-1', topbar && 'min-w-0 sm:gap-2', topbar && index === 0 && 'shrink-0')}>
              {item.href && !isLast ? (
                <Link to={item.href} className={cn('text-muted hover:text-primary', topbar && 'truncate hover:underline')}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={cn(isLast ? 'font-medium text-text' : 'text-muted', topbar && 'truncate')}>
                  {item.label}
                </span>
              )}
              {!isLast && (topbar ? <span aria-hidden="true" className="shrink-0 text-muted">/</span> :
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted" />)}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
