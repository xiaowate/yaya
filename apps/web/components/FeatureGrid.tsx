import type { ContentCard } from '@/lib/types';

interface FeatureGridProps {
  items: ContentCard[];
}

export function FeatureGrid({ items }: FeatureGridProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <article
          key={item.title}
          className="card-stagger panel p-5"
          style={{ animationDelay: `${index * 90}ms` }}
        >
          <h3 className="text-lg font-bold text-[var(--text-900)]">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-600)]">{item.description}</p>
        </article>
      ))}
    </div>
  );
}
