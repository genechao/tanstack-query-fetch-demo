import { useState } from 'react';
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query';

const DEFAULT_API_URL = 'https://api.github.com/zen';

// Create a QueryClient instance. This manages all TanStack Query caching and state.
const queryClient = new QueryClient();

// The main AppContent component contains the fetch demo UI and logic.
// It is wrapped by QueryClientProvider in the root App component below.
// The commented-out fetch code within shows how manual fetch state management differs from TanStack Query.
const AppContent = () => {
  const [url, setUrl] = useState(DEFAULT_API_URL);
  const [urlError, setUrlError] = useState('');

  // The following state is no longer necessary with TanStack Query:
  // const [fetchError, setFetchError] = useState('');
  // const [isFetching, setIsFetching] = useState(false);
  // const [status, setStatus] = useState('');
  // const [headers, setHeaders] = useState('');
  // const [body, setBody] = useState('');

  // We'll be using useQuery from TanStack Query to replace manual fetch state management.
  // status, headers, and body have been "moved" into fetchUrl and are now returned as a single object,
  // which becomes the data value from useQuery. Error and loading state are also now handled by useQuery.

  // The following state logic is no longer necessary with TanStack Query:
  // const handleFetchClick = () => {
  //   setIsFetching(true);
  //   setFetchError('');
  //   setHeaders('');
  //   setBody('');
  //   setStatus('');
  //   try {
  //     const res = await fetch(url);
  //     setStatus(`${res.status} ${res.statusText}`);
  //     setHeaders(
  //       Array.from(res.headers)
  //         .map(([key, value]) => `${key}: ${value}`)
  //         .join('\n') || '<no headers>'
  //     );
  //     const text = await res.text();
  //     try {
  //       const json = JSON.parse(text);
  //       setBody(JSON.stringify(json, null, 2));
  //     } catch {
  //       setBody(text);
  //     }
  //   } catch (e) {
  //     console.error(e);
  //     setFetchError(e instanceof Error ? e.message : String(e));
  //   } finally {
  //     setIsFetching(false);
  //   }
  // };

  // This is the query function for useQuery. It fetches the URL and returns { status, headers, body }.
  const fetchUrl = async () => {
    // No try/catch is needed here: TanStack Query automatically catches and handles errors thrown by fetch,
    // passing them to the error and isError properties for you.
    // This demo does NOT throw on !response.ok, so HTTP errors will show status/headers/body in the UI.
    // This is intentional, so users can see the full response for any status code.
    const res = await fetch(url);
    const status = `${res.status} ${res.statusText}`;
    const headers = Array.from(res.headers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n') || '<no headers>';
    const text = await res.text();
    let body;
    try {
      body = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      body = text;
    }
    return { status, headers, body };
  };

  // useQuery is the main TanStack Query hook for fetching and caching data.
  // It returns an object with many useful properties for managing async state.
  // Here are the most important ones used in this example:
  const {
    data: fetchData, // The data returned by queryFn (here: { status, headers, body }) after a successful fetch
    error: fetchError, // Any error thrown by queryFn (e.g., network error, fetch failure)
    isFetching, // Boolean: true while the query is actively fetching (shows loading state)
    isError, // Boolean: true if the last fetch resulted in an error
    refetch, // Function: manually trigger the query to run again (used for button click)
  } = useQuery({
    // queryKey: Unique identifier for this query in the cache. Changing the key refetches data.
    queryKey: ['fetch', url],
    // queryFn: The async function that actually fetches the data. Should return a value or throw an error.
    queryFn: fetchUrl,
    // enabled: false disables automatic fetching; we only fetch when refetch() is called (button click)
    enabled: false,
    // retry: false disables automatic retries on error (so errors show immediately)
    retry: false,
  });

  const handleFetchClick = () => {
    // Call refetch() to manually trigger the query.
    // Even though useQuery is set up, it won't fetch automatically because enabled: false.
    // This means nothing is fetched until the user clicks the button, so we must call refetch here.
    refetch();
  };

  // The fetch result and loading/error display below are driven by useQuery state (fetchData, isFetching, isError, etc).
  // Input value and validation are managed by local React state (url, urlError).
  // Changing the input clears the cache for all 'fetch' queries, so every fetch is always fresh.
  // This ensures that if a user re-enters a URL they've previously fetched, TanStack Query will not
  // restore the old cached response for that URL (an unexpected UI behavior).
  return (
    <div className="min-h-screen px-4 py-8 sm:px-8 md:px-16 lg:px-32 xl:px-48 2xl:px-64">
      <h1 className="mb-6 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-balance">TanStack Query Fetch Demo</h1>

      {/* Enter URL input and button */}
      <div className="mb-6">
        <label
          htmlFor="url-input"
          className="block mb-2 text-sm sm:text-base font-medium"
        >
          Enter API URL to fetch() via GET:
        </label>
        <div className="flex gap-2">
          <input
            id="url-input"
            type="url"
            placeholder={DEFAULT_API_URL}
            className={`flex h-10 w-full rounded-md border ${urlError ? 'border-destructive' : 'border-input'} bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm`}
            value={url}
            onChange={e => {
              // Remove all 'fetch' queries from the cache on every input change.
              // This ensures that no cached data is used for any URL, so every fetch is always fresh.
              // This is useful in demos or tools where you want to guarantee a network request every time,
              // or when testing cache behavior. In real apps, use with caution, as it disables caching benefits.
              queryClient.removeQueries({ queryKey: ['fetch'] });

              const value = e.target.value;
              setUrl(value);
              if (value && !/^https?:\/\//i.test(value)) {
                setUrlError('URL must start with http:// or https://');
              } else {
                setUrlError('');
              }
              // The following state logic is no longer necessary with TanStack Query:
              // setFetchError('');
            }}
          />
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2"
            disabled={!url || !!urlError || isFetching}
            onClick={handleFetchClick}
          >
            {isFetching ? 'Fetching...' : 'Fetch'}
          </button>
        </div>
        <div className="min-h-[1.5rem] mt-1">
          {(urlError || isError) ? (
            <p className="text-sm text-destructive">{urlError || (fetchError instanceof Error ? fetchError.message : String(fetchError))}</p>
          ) : null}
        </div>

        {/* Response Headers code block */}
        <div className="mt-4">
          <div className="mb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <span>Response Headers</span>
            {fetchData?.status && (
              <span className="font-normal text-foreground normal-case rounded-md border bg-muted font-mono px-2 py-0.5">{fetchData.status}</span>
            )}
          </div>
          <div className="relative rounded-md border bg-muted font-mono text-sm p-4 overflow-x-auto max-h-64 min-h-[3.5rem]">
            <pre className={`whitespace-pre-wrap break-words m-0 ${!fetchData?.headers ? 'text-muted-foreground' : ''}`}>
              {fetchData?.headers ? fetchData.headers : 'No headers yet.'}
            </pre>
          </div>
        </div>

        {/* Response Body code block */}
        <div className="mt-4">
          <div className="mb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Response Body</div>
          <div className="relative rounded-md border bg-muted font-mono text-sm p-4 overflow-x-auto max-h-64 min-h-[3.5rem]">
            <pre className={`whitespace-pre-wrap break-words m-0 ${!fetchData?.body ? 'text-muted-foreground' : ''}`}>
              {fetchData?.body ? fetchData.body : 'No body yet.'}
            </pre>
          </div>
        </div>
      </div>

    </div>
  );
};

// The root App component wraps AppContent in QueryClientProvider.
// QueryClientProvider makes the QueryClient instance available to all TanStack Query hooks in the component tree.
// This is required for useQuery and other hooks to work.
const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppContent />
  </QueryClientProvider>
);

export default App;
