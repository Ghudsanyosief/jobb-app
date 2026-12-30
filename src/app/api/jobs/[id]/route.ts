import { NextResponse } from 'next/server';

export interface JobDetail {
  id: string;
  title: string;
  company: string;
  location: string;
  streetAddress?: string;
  postcode?: string;
  city?: string;
  region?: string;
  type: string;
  publishedAt: string;
  applicationDeadline?: string;
  description: string;
  applyUrl?: string;
  applyEmail?: string;
  applyReference?: string;
  fallbackUrl: string;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

       const searchUrl = "https://jobsearch.api.jobtechdev.se/search";
    const apiUrl = searchUrl.replace("/search", "/ad/") + encodeURIComponent(id);


    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Kunde inte hämta annonsdetaljer från JobTech API.' },
        { status: response.status }
      );
    }

    const ad = await response.json();
 const rawDescription = ad.description?.text_formatted || ad.description?.text || 'Ingen beskrivning tillgänglig.';
    const cleanDescription = rawDescription
      .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .trim();

    const detail: JobDetail = {
      id: ad.id,
      title: ad.headline || 'Ingen rubrik tillgänglig',
      company: ad.employer?.name || 'Okänt företag',
      location: ad.workplace_address?.municipality || ad.workplace_address?.region || 'Sverige',
      streetAddress: ad.workplace_address?.street_address || undefined,
      postcode: ad.workplace_address?.postcode || undefined,
      city: ad.workplace_address?.city || ad.workplace_address?.municipality || undefined,
      region: ad.workplace_address?.region || undefined,
      type: ad.employment_type?.label || ad.working_hours_type?.label || 'Heltid/Deltid',
      publishedAt: ad.publication_date ? ad.publication_date.slice(0, 10) : '',
      applicationDeadline: ad.application_deadline ? ad.application_deadline.slice(0, 10) : undefined,
      description: cleanDescription,
      applyUrl: ad.application_details?.url || undefined,
      applyEmail: ad.application_details?.email || undefined,
      applyReference: ad.application_details?.reference || undefined,
      fallbackUrl: ad.webpage_url || ["https:/", "arbetsformedlingen.se", "platsbanken", "annonser", id].join("/"),

           

    };

    return NextResponse.json(detail);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internt serverfel vid hämtning av annons.' },
      { status: 500 }
    );
  }
}
