import { useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { getServiceBySlug } from '../data/services';
import Seo from '../components/Seo';

export default function ServicePage() {
    const { slug } = useParams();
    const service = slug ? getServiceBySlug(slug) : null;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    if (!service) {
        return <div className="max-w-6xl mx-auto px-6 py-24 text-center text-2xl font-bold">Service not found.</div>;
    }

    return (
        <>
            <Seo
                title={`${service.title} | Ali Raza SEO`}
                description={service.description}
                schemaType="ProfessionalService"
            />
            <div className="max-w-6xl mx-auto px-6 py-24 min-h-[60vh]">
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#0F172A] dark:text-white mb-6">
                    {service.title}
                </h1>
                <p className="text-xl text-[#334155] dark:text-[#94A3B8] leading-relaxed max-w-3xl">
                    {service.description}
                </p>
                <hr className="my-10 border-[#E2E8F0] dark:border-[#334155]" />
                <div className="prose dark:prose-invert max-w-none">
                    <p>Detailed service offering page specifically optimized for this keyword coming soon...</p>
                </div>
            </div>
        </>
    );
}
