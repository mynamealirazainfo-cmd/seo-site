import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SeoProps {
    title: string;
    description: string;
    type?: 'website' | 'article' | 'profile';
    image?: string;
    publishedAt?: string;
    modifiedAt?: string;
    authorName?: string;
    schemaType?: 'Person' | 'ProfessionalService' | 'Article';
    customSchema?: Record<string, any>;
}

export default function Seo({
    title,
    description,
    type = 'website',
    image = '/avatar_hero.jpg',
    publishedAt,
    modifiedAt,
    authorName = 'Ali Raza',
    schemaType = 'ProfessionalService',
    customSchema
}: SeoProps) {
    const location = useLocation();
    const canonicalUrl = `https://aliraza.one${location.pathname}`;

    // Base Schema
    const schema: Record<string, any> = {
        '@context': 'https://schema.org',
        '@type': schemaType,
        name: title,
        description: description,
        url: canonicalUrl,
        image: `https://aliraza.one${image}`,
        ...(schemaType === 'ProfessionalService' || schemaType === 'Person' ? {
            telephone: '+923400798428',
            email: 'mynamealiraza.info@gmail.com',
        } : {}),
        ...(customSchema || {})
    };

    if (type === 'article') {
        schema.author = { '@type': 'Person', name: authorName };
        if (publishedAt) schema.datePublished = publishedAt;
        if (modifiedAt) schema.dateModified = modifiedAt;
    }

    return (
        <Helmet>
            <title>{title}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={canonicalUrl} />

            {/* Open Graph */}
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:type" content={type} />
            <meta property="og:url" content={canonicalUrl} />
            <meta property="og:image" content={image} />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />

            {/* JSON-LD Structured Data */}
            <script type="application/ld+json">
                {JSON.stringify(schema)}
            </script>
        </Helmet>
    );
}
