import { useMemo, useState } from 'react';
import useToolSearchRedirect from '../hooks/useToolSearchRedirect';
import Layout from '../components/Layout';
import HeroSection from '../components/home/HeroSection';
import CategoryShowcase from '../components/home/CategoryShowcase';
import FeaturesStrip from '../components/home/FeaturesStrip';
import ToolsSection from '../components/home/ToolsSection';
import BlogSection from '../components/home/BlogSection';
import CtaBanner from '../components/home/CtaBanner';
import { FeaturedToolsSection, RecentToolsSection, TrendingToolsSection } from '../components/home/ToolHighlights';
import { useSiteConfig } from '../context/SiteConfigContext';
import { fetchRemoteBlogPosts } from '../utils/cms/blogPosts';
import { fetchRemotePage, filterToolsForListing, isSectionEnabled } from '../utils/cms/siteConfig';
import { tools } from '../utils/tools';

const HOME_DESCRIPTION =
  'Free all-in-one online utility tools — merge PDF, compress images, convert video to MP3, grammar checker, JSON formatter, password generator, and more. Fast, private, no sign-up.';

export default function HomePage({ pageContent = null, featuredPosts = [] }) {
  const { toolSettingsMap } = useSiteConfig();
  const { value: search, setValue: setSearch, isSearching } = useToolSearchRedirect();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visibleTools = useMemo(
    () => filterToolsForListing(tools, toolSettingsMap, { homepage: true }),
    [toolSettingsMap]
  );

  const filteredTools = useMemo(
    () => visibleTools.filter((tool) => selectedCategory === 'All' || tool.category === selectedCategory),
    [visibleTools, selectedCategory]
  );

  const seo = pageContent?.seo || {};
  const pageTitle = seo.metaTitle || 'Free Online Utility Tools';
  const pageDescription = seo.metaDescription || HOME_DESCRIPTION;

  return (
    <Layout
      title={pageTitle}
      description={pageDescription}
      canonical={seo.canonicalUrl || '/'}
      noindex={seo.robotsIndex === false}
    >
      {isSectionEnabled(pageContent, 'hero') && (
        <HeroSection
          search={search}
          onSearchChange={setSearch}
          isSearching={isSearching}
          pageContent={pageContent}
        />
      )}

      {isSectionEnabled(pageContent, 'categoryShowcase') && (
        <CategoryShowcase
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      )}

      {isSectionEnabled(pageContent, 'featuredTools') && <FeaturedToolsSection />}

      {isSectionEnabled(pageContent, 'trendingTools') && <TrendingToolsSection />}

      {isSectionEnabled(pageContent, 'recentTools') && <RecentToolsSection />}

      {isSectionEnabled(pageContent, 'featuresStrip') && <FeaturesStrip pageContent={pageContent} />}

      {isSectionEnabled(pageContent, 'toolsSection') && (
        <ToolsSection
          search={search}
          onSearchChange={setSearch}
          isSearching={isSearching}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          filteredTools={filteredTools}
          pageContent={pageContent}
          totalTools={visibleTools.length}
        />
      )}

      {isSectionEnabled(pageContent, 'blogSection') && <BlogSection posts={featuredPosts} pageContent={pageContent} />}

      {isSectionEnabled(pageContent, 'ctaBanner') && <CtaBanner pageContent={pageContent} />}
    </Layout>
  );
}

export async function getStaticProps() {
  const [pageContent, blogResult] = await Promise.all([
    fetchRemotePage('home'),
    fetchRemoteBlogPosts()
  ]);
  return {
    props: {
      pageContent,
      featuredPosts: (blogResult.posts || []).slice(0, 3)
    },
    revalidate: 60
  };
}
