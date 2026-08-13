const WIKI_API = 'https://en.wikipedia.org/w/api.php';

export async function getDestinationPhoto(query) {
    if (!query) return null;

    const params = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrsearch: query,
        gsrlimit: '1',
        prop: 'pageimages',
        piprop: 'thumbnail',
        pithumbsize: '1200',
        format: 'json'
    });

    try {
        const res = await fetch(`${WIKI_API}?${params.toString()}`, {
            signal: AbortSignal.timeout(6000)
        });
        if (!res.ok) return null;

        const data = await res.json();
        const page = Object.values(data?.query?.pages || {})[0];
        if (!page?.thumbnail?.source) return null;

        return {
            url: page.thumbnail.source,
            title: page.title,
            sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`
        };
    } catch {
        return null;
    }
}
