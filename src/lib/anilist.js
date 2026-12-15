const QUERY =
  'query($s:String){Page(perPage:6){media(search:$s,type:MANGA,sort:SEARCH_MATCH){id title{romaji english} chapters status format countryOfOrigin coverImage{large}}}}';

export async function searchManga(term) {
  const r = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { s: term } }),
  });
  return (await r.json()).data.Page.media;
}
