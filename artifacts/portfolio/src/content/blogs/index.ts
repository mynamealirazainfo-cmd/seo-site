import sampleBlog from './sample-blog.md?raw';

export interface BlogPost {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    coverUrl: string | null;
    gradient: string;
    category: string;
    tags: string[];
    status: 'draft' | 'published';
    publishedAt: string | null;
    createdAt: string;
    body: string;
    keyTakeaways: string[];
}

export const blogs: BlogPost[] = [
    {
        id: "1",
        slug: "sample-seo-guide",
        title: "How to Optimize Your Website for SEO in 2024",
        excerpt: "A brief guide on leveraging search intent, core web vitals, and backlinks to rank higher on Google.",
        coverUrl: null,
        gradient: "from-blue-500 to-indigo-600",
        category: "SEO Strategy",
        tags: ["SEO", "Performance", "Content"],
        status: "published",
        publishedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        body: sampleBlog,
        keyTakeaways: ["Focus on Search Intent", "Improve Core Web Vitals", "Build high-quality backlinks"]
    }
];

export const getBlogBySlug = (slug: string) => {
    return blogs.find(b => b.slug === slug);
};
