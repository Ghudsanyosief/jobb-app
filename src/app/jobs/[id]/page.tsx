'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import type { JobDetail } from '../../api/jobs/[id]/route';

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.id) return;

    const loadJob = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/jobs/${params.id}`);
        const data = await res.json();
        if (!res.ok || data.error) {
          throw new Error(data.error || 'Kunde inte hämta annonsen');
        }
        setJob(data);
      } catch (err: any) {
        setError(err.message || 'Ett fel uppstod');
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [params?.id]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 mb-6"
        >
          ← Tillbaka till jobbsök
        </Link>

        {loading && (
          <div className="bg-white p-10 rounded-xl shadow-sm text-center text-gray-500">
            Hämtar annonsdetaljer...
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
            ⚠️ {error}
          </div>
        )}

        {job && !loading && (
          <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
            <h1 className="text-3xl font-extrabold text-gray-900">{job.title}</h1>
            <p className="text-lg text-gray-700 font-semibold mt-1">{job.company}</p>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                📍 {job.location}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                💼 {job.type}
              </span>
              {job.publishedAt && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                  📅 Publicerad: {job.publishedAt}
                </span>
              )}
              {job.applicationDeadline && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                  ⏳ Sista ansökningsdag: {job.applicationDeadline}
                </span>
              )}
            </div>

            {/* Ansökningsknappar: Webbplats, Mejl eller Fallback */}
                       {/* Ansökningsknapp: Endast EN visas (Mejl, Webbplats eller Fallback) */}
            <div className="mt-6 p-5 bg-blue-50 rounded-xl border border-blue-100 flex flex-col sm:flex-row flex-wrap gap-3 items-start sm:items-center">
              {job.applyEmail ? (
                <a
                  href={`mailto:${job.applyEmail}?subject=${encodeURIComponent(
                    job.applyReference ? `${job.title} (${job.applyReference})` : job.title
                  )}`}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Ansök via mejl ({job.applyEmail})
                </a>
              ) : job.applyUrl && job.applyUrl.startsWith('http') ? (
                <a
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Ansök på arbetsgivarens webbplats ↗
                </a>
              ) : (
                <a
                  href={job.fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-lg transition-colors"
                >
                  Ansök via Platsbanken (Arbetsförmedlingen) ↗
                </a>
              )}

              {job.applyReference && (
                <span className="text-sm text-gray-700">
                  Ange referens: <strong>{job.applyReference}</strong>
                </span>
              )}
            </div>


                        {/* Annonstext */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h2 className="text-lg font-bold text-gray-900 mb-3">Om tjänsten</h2>
              <div
                className="text-gray-700 leading-relaxed [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4"
                dangerouslySetInnerHTML={{ __html: job.description }}
              />
            </div>

            {/* Arbetsplatsens adress */}
            <div className="mt-8 bg-gray-50 p-5 rounded-xl border border-gray-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-2">
                Arbetsplatsens adress
              </h3>
              <p className="font-semibold text-gray-900">{job.company}</p>
              {job.streetAddress && <p className="text-gray-700">{job.streetAddress}</p>}
              <p className="text-gray-700">
                {[job.postcode, job.city].filter(Boolean).join(' ') || job.location}
              </p>
              {job.region && <p className="text-sm text-gray-500 mt-1">{job.region}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
