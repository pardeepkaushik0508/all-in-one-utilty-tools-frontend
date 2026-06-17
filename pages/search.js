import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ToolCard from '../components/ToolCard';
import useDebouncedSearch from '../hooks/useDebouncedSearch';
import { useSiteConfig } from '../context/SiteConfigContext';
import { trackSearchQuery } from '../hooks/useToolAnalytics';
import { filterToolsForListing } from '../utils/cms/siteConfig';
import { getToolCountLabel } from '../utils/siteStats';
import { toolCategories, tools } from '../utils/tools';
import { searchTools } from '../utils/smartSearch';

const SEARCH_DELAY = 250;

export default function SearchPage() {
  const router = useRouter();
  const { toolSettingsMap } = useSiteConfig();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const urlQuery = router.isReady && typeof router.query.q === 'string' ? router.query.q : '';
  const { value: search, debouncedValue: debouncedSearch, setValue: setSearch, isSearching, clear } =
    useDebouncedSearch(urlQuery, SEARCH_DELAY);

  useEffect(() => {
    if (!router.isReady) return;
    const q = typeof router.query.q === 'string' ? router.query.q : '';
    setSearch(q);
  }, [router.isReady, router.query.q, setSearch]);

  useEffect(() => {
    if (!router.isReady) return;

    const trimmed = debouncedSearch.trim();
    const currentQ = typeof router.query.q === 'string' ? router.query.q : '';

    if (!trimmed) {
      if (currentQ) router.replace('/search', undefined, { shallow: true });
      return;
    }

    if (trimmed === currentQ) return;
    router.replace(`/search?q=${encodeURIComponent(trimmed)}`, undefined, { shallow: true });
  }, [debouncedSearch, router]);

  useEffect(() => {
    if (debouncedSearch.trim()) trackSearchQuery(debouncedSearch);
  }, [debouncedSearch]);

  const searchableTools = useMemo(
    () => filterToolsForListing(tools, toolSettingsMap, { search: true }),
    [toolSettingsMap]
  );

  const activeQuery = search.trim();

  const searchMeta = useMemo(
    () => searchTools(searchableTools, activeQuery),
    [activeQuery, searchableTools]
  );

  const filteredTools = useMemo(() => {
    const pool = activeQuery.trim() ? searchMeta.results : searchableTools;
    return pool.filter((tool) => selectedCategory === 'All' || tool.category === selectedCategory);
  }, [activeQuery, selectedCategory, searchMeta.results, searchableTools]);

  const handleSearchChange = (nextValue) => {
    setSearch(nextValue);
    if (!nextValue.trim()) clear();
  };

  const pageTitle = activeQuery.trim()
    ? `Search: ${activeQuery} — Free Online Tools`
    : `Search Tools — ${getToolCountLabel()} Free Utilities`;

  const pageDescription = activeQuery.trim()
    ? `Search results for "${activeQuery}" across ${getToolCountLabel()} free online utility tools.`
    : `Search ${getToolCountLabel()} free online tools for PDF, image, video, text, developer, and security utilities.`;

  return (
    <Layout
      title={pageTitle}
      description={pageDescription}
      canonical={activeQuery.trim() ? `/search?q=${encodeURIComponent(activeQuery.trim())}` : '/search'}
      noindex={Boolean(activeQuery.trim())}
    >
      <nav className="breadcrumb-modern animate-fade-up">
        <Link href="/">Home</Link>
        <span className="breadcrumb-sep">/</span>
        <span className="text-heading">Search</span>
      </nav>

      <header className="home-tools-header animate-fade-up mb-6">
        <div>
          <p className="home-section-eyebrow">Search tools</p>
          <h1 className="home-section-title">
            {activeQuery.trim() ? (
              <>
                Results for <span className="gradient-text">&ldquo;{activeQuery}&rdquo;</span>
              </>
            ) : (
              <>
                Find a <span className="gradient-text">tool</span>
              </>
            )}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {activeQuery.trim()
              ? 'Results update automatically as you type.'
              : `Search across ${getToolCountLabel()} free utilities — no sign-up required.`}
          </p>
        </div>
        <div className="home-tools-count">
          <span className="home-tools-count-num">{filteredTools.length}</span>
          <span className="home-tools-count-label">
            {activeQuery.trim() ? 'matches' : `of ${searchableTools.length} tools`}
          </span>
        </div>
      </header>

      <section className="home-tools-panel animate-fade-up mb-8" aria-label="Search tools">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          isLoading={isSearching}
          placeholder={`Search ${getToolCountLabel()} tools...`}
        />
        <CategoryFilter
          categories={toolCategories}
          selected={selectedCategory}
          onChange={setSelectedCategory}
        />
      </section>

      <section className="home-tools-results" aria-live="polite">
        {!activeQuery.trim() ? (
          <div className="home-empty-state">
            <div className="home-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8">
                <path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="home-empty-title">Start typing to search</p>
            <p className="home-empty-desc">
              Enter a tool name or keyword above, or{' '}
              <Link href="/#tools" className="text-[var(--accent)] underline">
                browse all tools
              </Link>
              .
            </p>
          </div>
        ) : filteredTools.length === 0 ? (
          <div className="home-empty-state">
            <div className="home-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8">
                <path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="home-empty-title">No tools found</p>
            <p className="home-empty-desc">
              {searchMeta.didYouMean ? (
                <>
                  Did you mean <strong className="text-heading">{searchMeta.didYouMean}</strong>?
                </>
              ) : searchMeta.suggestions.length > 0 ? (
                <>Try: {searchMeta.suggestions.join(', ')}</>
              ) : (
                'Try a different search term or category filter.'
              )}
            </p>
          </div>
        ) : (
          <div className="home-tools-grid">
            {filteredTools.map((tool) => (
              <div key={tool.slug}>
                <ToolCard tool={tool} searchQuery={activeQuery} />
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-10 text-center">
        <Link href="/#tools" className="btn-secondary">
          Browse all tools
        </Link>
      </div>
    </Layout>
  );
}
