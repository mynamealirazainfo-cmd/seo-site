import { sanityClient } from './sanityClient';

export interface SanityBlogPost {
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
    body: any; // PortableText array
    keyTakeaways: string[];
}

export async function fetchBlogs(): Promise<SanityBlogPost[]> {
    const rawPosts = await sanityClient.fetch(`*[_type == "post" && defined(slug.current)]{
        "id": _id,
        "slug": slug.current,
        title,
        publishedAt,
        _createdAt,
        "coverUrl": mainImage.asset->url,
        "categories": categories[]->title,
        body
    } | order(publishedAt desc)`);

    return rawPosts.map((post: any) => {
        // Compute an excerpt from the first block of portable text
        let computedExcerpt = "No description available.";
        if (post.body && Array.isArray(post.body)) {
            const firstBlock = post.body.find((b: any) => b._type === 'block');
            if (firstBlock && Array.isArray(firstBlock.children) && firstBlock.children[0]?.text) {
                computedExcerpt = firstBlock.children[0].text.substring(0, 150) + '...';
            }
        }

        return {
            id: post.id,
            slug: post.slug,
            title: post.title,
            excerpt: computedExcerpt,
            coverUrl: post.coverUrl || null,
            gradient: "from-blue-500 to-indigo-600",
            category: post.categories?.[0] || 'Uncategorized',
            tags: post.categories || [],
            status: 'published',
            publishedAt: post.publishedAt || post._createdAt,
            createdAt: post._createdAt,
            body: post.body,
            keyTakeaways: []
        };
    });
}

export async function fetchBlogBySlug(slug: string): Promise<SanityBlogPost | null> {
    const rawPost = await sanityClient.fetch(`*[_type == "post" && slug.current == $slug][0]{
        "id": _id,
        "slug": slug.current,
        title,
        publishedAt,
        _createdAt,
        "coverUrl": mainImage.asset->url,
        "categories": categories[]->title,
        body
    }`, { slug });

    if (!rawPost) return null;

    let computedExcerpt = "No description available.";
    if (rawPost.body && Array.isArray(rawPost.body)) {
        const firstBlock = rawPost.body.find((b: any) => b._type === 'block');
        if (firstBlock && Array.isArray(firstBlock.children) && firstBlock.children[0]?.text) {
            computedExcerpt = firstBlock.children[0].text.substring(0, 150) + '...';
        }
    }

    return {
        id: rawPost.id,
        slug: rawPost.slug,
        title: rawPost.title,
        excerpt: computedExcerpt,
        coverUrl: rawPost.coverUrl || null,
        gradient: "from-blue-500 to-indigo-600",
        category: rawPost.categories?.[0] || 'Uncategorized',
        tags: rawPost.categories || [],
        status: 'published',
        publishedAt: rawPost.publishedAt || rawPost._createdAt,
        createdAt: rawPost._createdAt,
        body: rawPost.body,
        keyTakeaways: []
    };
}
