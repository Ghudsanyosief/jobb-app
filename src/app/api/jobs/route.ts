import { NextResponse } from 'next/server';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  url: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role')?.trim() || '';
  const location = searchParams.get('location')?.trim() || '';

  const combinedQuery = `${role} ${location}`.trim();
  const searchQuery = combinedQuery ? combinedQuery : 'utvecklare';

  try {
    // EXAKT DEN URL DU BAD OM:
    const url = "https://jobsearch.api.jobtechdev.se/search";
    
    // Vi lägger till parametrarna i slutet på adressen
    const externalApiUrl = url + "?q=" + encodeURIComponent(searchQuery) + "&limit=10";

    const response = await fetch(externalApiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`JobTech API Felstatus: ${response.status}`);
      return NextResponse.json({ error: 'Kunde inte hämta jobb från JobTech API' }, { status: response.status });
    }

    const data = await response.json();

    const filteredJobs: Job[] = (data.hits || []).map((hit: any) => ({
      id: hit.id,
      title: hit.headline || 'Inget titel tillgänglig',
      company: hit.employer?.name || 'Okänt företag',
      location: hit.workplace_address?.municipality || hit.workplace_address?.region || 'Sverige',
      type: hit.employment_type?.label || 'Heltid/Deltid',
      url: hit.webpage_url || '#',
    }));

    return NextResponse.json(filteredJobs);
  } catch (error) {
    console.error('Kritiskt fel i Next.js API-rutt:', error);
    return NextResponse.json({ error: 'Internt serverfel i din Next.js-app.' }, { status: 500 });
  }
}


