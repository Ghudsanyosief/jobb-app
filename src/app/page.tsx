'use client';

import Link from 'next/link';

import { useState, useEffect, FormEvent } from 'react';
import { Job } from '../api/jobs/route';

export default function JobSearchPage() {
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchJobs = async (roleSearch = '', locationSearch = '') => {
    setLoading(true);
    setError('');
    try {
      const queryParams = new URLSearchParams({
        role: roleSearch,
        location: locationSearch,
      });
      
      const response = await fetch(`/api/jobs?${queryParams.toString()}`);
      if (!response.ok) throw new Error('Kunde inte hämta data från servern');
      
      const data = await response.json();
      
      if (data.error) throw new Error(data.error);
      
      setJobs(data);
    } catch (err: any) {
      setError(err.message || 'Ett fel uppstod');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    fetchJobs(role, location);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Jobbsök med JobTech API
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Sök i realtid mot Arbetsförmedlingens öppna databas.
          </p>
        </div>

        <form 
          onSubmit={handleSearch} 
          className="bg-white p-6 rounded-xl shadow-md flex flex-col md:flex-row gap-4 items-end mb-8"
        >
          <div className="flex-1 w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Yrke eller företag</label>
            <input
              type="text"
              placeholder="t.ex. Utvecklare, Sjuksköterska..."
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-800 outline-none"
            />
          </div>

          <div className="flex-1 w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Stad eller kommun</label>
            <input
              type="text"
              placeholder="t.ex. Stockholm, Göteborg..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-800 outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full md:w-auto px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            Sök jobb
          </button>
        </form>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200">
            ⚠️ {error}
          </div>
        )}

        <div className="space-y-4">
          {loading ? (
            <div className="text-center text-gray-500 py-10 font-medium">
              Hämtar live-data från JobTech...
            </div>
          ) : jobs.length > 0 ? (
            jobs.map((job) => (
              <div 
                key={job.id} 
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col sm:flex-row justify-between sm:items-center gap-4"
              >
                <div>
                  <Link href={`/jobs/${job.id}`} className="hover:underline">
  <h3 className="text-xl font-bold text-blue-700">{job.title}</h3>
</Link>
                  <p className="text-gray-600 font-medium">{job.company}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      📍 {job.location}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      💼 {job.type}
                    </span>
                  </div>
                </div>
                <a 
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-center px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors"
                >
                  Ansök på Platsbanken
                </a>
              </div>
            ))
          ) : (
            !error && (
              <div className="text-center text-gray-500 py-10 bg-white rounded-xl border border-dashed border-gray-300">
                Inga aktiva jobb matchade sökningen.
              </div>
            )
          )}
        </div>

      </div>
    </div>
  );
}
