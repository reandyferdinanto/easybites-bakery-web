export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Descriptions and titles can be edited in the admin dashboard.
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
