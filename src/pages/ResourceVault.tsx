import { useMemo, useState } from 'react';
import { CheckSquare, ExternalLink, Search, ShieldCheck, Square, X } from 'lucide-react';
import {
  CURATED_RESOURCES,
  PREP_CHECKLIST,
  RESOURCE_TAGS,
  type ResourceModule,
  type ResourceTag,
} from '../data/resources';
import { useVaultStore } from '../store/useVaultStore';

const TAG_BADGE_STYLE: Record<ResourceTag, string> = {
  Official: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
  PDF: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
  Video: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200',
  'Free Mock': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
  'No Login': 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200',
  'Open Source': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200',
  APS: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
};

const TAG_ACTIVE_STYLE: Record<ResourceTag, string> = {
  Official: 'bg-sky-600 text-white border-sky-600',
  PDF: 'bg-rose-600 text-white border-rose-600',
  Video: 'bg-purple-600 text-white border-purple-600',
  'Free Mock': 'bg-emerald-600 text-white border-emerald-600',
  'No Login': 'bg-teal-600 text-white border-teal-600',
  'Open Source': 'bg-indigo-600 text-white border-indigo-600',
  APS: 'bg-amber-600 text-white border-amber-600',
};

export function ResourceVault() {
  const { checklist, toggleChecklistItem } = useVaultStore();
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<ResourceTag[]>([]);
  const [moduleFilter, setModuleFilter] = useState<'All' | ResourceModule>('All');

  const toggleTag = (tag: ResourceTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const tagCounts = useMemo(() => {
    const counts = {} as Record<ResourceTag, number>;
    for (const tag of RESOURCE_TAGS) {
      counts[tag] = CURATED_RESOURCES.filter((r) => r.tags.includes(tag)).length;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_RESOURCES.filter((r) => {
      if (moduleFilter !== 'All' && r.module !== moduleFilter) return false;
      if (selectedTags.length > 0 && !selectedTags.every((t) => r.tags.includes(t))) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.provider.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.url.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, selectedTags, moduleFilter]);

  const doneCount = PREP_CHECKLIST.filter((c) => checklist[c.id]).length;
  const pct = Math.round((doneCount / PREP_CHECKLIST.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              Curated Free Resource Vault
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {CURATED_RESOURCES.length} verified official PDFs, tutorial videos, free mocks, and
              open-source tools. Official materials are <strong>linked externally only</strong> — never
              copied or hosted inside this app.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            External links only
          </span>
        </div>

        {/* Search & Module Filter */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, provider, tag, or URL..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value as 'All' | ResourceModule)}
            aria-label="Filter by module"
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="All">All Modules</option>
            <option value="Registration">Registration</option>
            <option value="Core">Core</option>
            <option value="General Academic">General Academic</option>
            <option value="Subject Module">Subject Module</option>
          </select>
        </div>

        {/* Tag Filter Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tags:
          </span>
          {RESOURCE_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleTag(tag)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? TAG_ACTIVE_STYLE[tag]
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-500'
                }`}
              >
                {tag}
                <span
                  className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                    active ? 'bg-white/25 text-white' : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tagCounts[tag]}
                </span>
              </button>
            );
          })}
          {(selectedTags.length > 0 || query.trim() || moduleFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSelectedTags([]);
                setQuery('');
                setModuleFilter('All');
              }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>

        <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          Showing <strong>{filtered.length}</strong> of {CURATED_RESOURCES.length} resources
          {selectedTags.length > 0 && ` matching all selected tags (${selectedTags.join(' + ')})`}
        </p>
      </div>

      {/* Resource Cards + Checklist Split */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {filtered.map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-sky-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {res.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${TAG_BADGE_STYLE[tag]}`}
                    >
                      {tag}
                    </span>
                  ))}
                  {res.badge && (
                    <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-slate-200 dark:text-slate-900">
                      {res.badge}
                    </span>
                  )}
                </div>
                <h2 className="mt-2.5 flex items-start justify-between gap-2 text-sm font-bold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                  <span>{res.title}</span>
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-600" />
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {res.description}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-400">
                <span className="truncate">{res.provider}</span>
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {res.module}
                </span>
              </div>
            </a>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
              No resources match your current filters. Try removing a tag filter.
            </div>
          )}
        </div>

        {/* Local Preparation Checklist */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Preparation Checklist
            </h2>
            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {doneCount}/{PREP_CHECKLIST.length} ({pct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {PREP_CHECKLIST.map((item) => {
              const checked = Boolean(checklist[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleChecklistItem(item.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    checked
                      ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/25'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/30'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        checked
                          ? 'text-emerald-900 line-through dark:text-emerald-200'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
