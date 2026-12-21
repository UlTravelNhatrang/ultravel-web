import type { ReactNode } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { BLOG_TEXT, type BlogItem } from "@/content/blog";
import type { CategoryGroup } from "@/lib/blog";
import { BLOG_LIST_ID, blogCategoryPath } from "@/lib/routes";
import { ArticleGrid } from "./ArticleCard";
import { FilterLink } from "./FilterLink";

const PER_CATEGORY = 2;

interface SectionProps {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}

function BlogSection({ id, title, aside, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="bl-sec">
      <div className="bl-sec-head">
        <h2 id={id}>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function SeeAll({ group }: { group: CategoryGroup<BlogItem> }) {
  return (
    <FilterLink
      href={blogCategoryPath(group.slug)}
      scrollToId={BLOG_LIST_ID}
      label={BLOG_TEXT.seeAllOf(group.label)}
      className="bl-all"
    >
      {BLOG_TEXT.seeAll} <ArrowRightIcon size={15} aria-hidden="true" />
    </FilterLink>
  );
}

/** Default view: the newest posts, then a short section per category. */
export function BlogOverview({ latest, groups }: { latest: readonly BlogItem[]; groups: CategoryGroup<BlogItem>[] }) {
  return (
    <>
      <BlogSection id="moi-nhat" title={BLOG_TEXT.latest}>
        <ArticleGrid items={latest} />
      </BlogSection>
      {groups.map((g) => (
        <BlogSection
          key={g.slug}
          id={`muc-${g.slug}`}
          title={g.label}
          aside={g.items.length > PER_CATEGORY && <SeeAll group={g} />}
        >
          <ArticleGrid items={g.items.slice(0, PER_CATEGORY)} />
        </BlogSection>
      ))}
    </>
  );
}

/** Every post of one category. */
export function BlogCategory({ group }: { group: CategoryGroup<BlogItem> }) {
  return (
    <BlogSection id={`muc-${group.slug}`} title={group.label}>
      <ArticleGrid items={group.items} />
    </BlogSection>
  );
}
