<script lang="ts">
  import { eventBus } from "@polyrhythm/tracker/bus"
  import { SEARCH_INPUT_NAME } from "@polyrhythm/tracker/constants"

  interface Recording {
    id: string
    title: string
    length?: number
    "first-release-date"?: string
    disambiguation?: string
    "artist-credit"?: Array<{
      artist: {
        name: string
      }
    }>
  }

  let search = ""
  let recordings: Recording[] = []
  let loading = false
  let error: string | null = null

  eventBus.publish({
    type: "mfe:mounted",
    payload: { name: "mfeRecordings", timestamp: Date.now() },
  })

  const fetchRecordings = async (query: string) => {
    if (!query.trim()) {
      recordings = []
      return
    }

    loading = true
    error = null

    try {
      const response = await fetch(
        `https://musicbrainz.org/ws/2/recording?query=${encodeURIComponent(query)}&fmt=json&limit=10`,
        {
          headers: {
            "User-Agent": "polyrhythm/1.0.0 (https://github.com/yourusername/polyrhythm)",
          },
        }
      )

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      recordings = data.recordings || []
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to fetch recordings"
      recordings = []
    } finally {
      loading = false
    }
  }

  const handleSearch = () => {
    fetchRecordings(search)
  }

  const handleRecordingClick = (recording: Recording) => {
    eventBus.publish({
      type: "recording:played",
      payload: { id: recording.id, title: recording.title, timestamp: Date.now() },
    })
  }

  const getArtistNames = (recording: Recording): string => {
    if (!recording["artist-credit"]) return ""
    return recording["artist-credit"].map((ac) => ac.artist.name).join(", ")
  }

  const formatDuration = (ms: number | undefined): string => {
    if (!ms) return ""
    const seconds = Math.floor(ms / 1000)
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }
</script>

<div class="recordings-container">
  <h1>Recordings</h1>
  <p>Search the MusicBrainz database</p>

  <form on:submit|preventDefault={handleSearch} class="search-form">
    <input
      bind:value={search}
      type="text"
      name={SEARCH_INPUT_NAME}
      placeholder="Search for a recording..."
      class="search-input"
    />
    <button type="submit" class="search-button">Search</button>
  </form>

  {#if error}
    <div class="error-message">{error}</div>
  {/if}

  {#if loading}
    <div class="loading">Loading recordings...</div>
  {/if}

  {#if recordings.length > 0}
    <div class="recordings-list">
      {#each recordings as recording (recording.id)}
        <div class="recording-card" on:click={() => handleRecordingClick(recording)}>
          <h3>{recording.title}</h3>
          {#if getArtistNames(recording)}
            <p class="artist-name">{getArtistNames(recording)}</p>
          {/if}
          <div class="meta">
            {#if recording["first-release-date"]}
              <span class="badge">{recording["first-release-date"]}</span>
            {/if}
            {#if recording.length}
              <span class="badge">{formatDuration(recording.length)}</span>
            {/if}
            {#if recording.disambiguation}
              <span class="badge disambig">{recording.disambiguation}</span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}

  {#if !loading && recordings.length === 0 && !error && search}
    <div class="no-results">No recordings found</div>
  {/if}
</div>

<style>
  .recordings-container {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
  }

  .recordings-container h1 {
    color: #333;
    margin-bottom: 0.5rem;
  }

  .recordings-container > p {
    color: #666;
    margin-bottom: 2rem;
  }

  .search-form {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 2rem;
  }

  .search-input {
    flex: 1;
    padding: 0.75rem 1rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 1rem;
    font-family: inherit;
  }

  .search-input:focus {
    outline: none;
    border-color: #4f46e5;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
  }

  .search-button {
    padding: 0.75rem 1.5rem;
    background: #4f46e5;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
  }

  .search-button:hover {
    background: #4338ca;
  }

  .search-button:active {
    background: #3730a3;
  }

  .loading {
    padding: 2rem;
    text-align: center;
    color: #666;
    font-size: 1.1rem;
  }

  .error-message {
    padding: 1rem;
    background: #fee;
    color: #c00;
    border: 1px solid #f99;
    border-radius: 4px;
    margin-bottom: 2rem;
  }

  .no-results {
    padding: 2rem;
    text-align: center;
    color: #999;
    font-size: 1.1rem;
  }

  .recordings-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
  }

  .recording-card {
    padding: 1.5rem;
    background: #f9f9f9;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .recording-card:hover {
    border-color: #4f46e5;
    box-shadow: 0 4px 12px rgba(79, 70, 229, 0.15);
    transform: translateY(-2px);
  }

  .recording-card h3 {
    margin: 0 0 0.5rem 0;
    color: #333;
    font-size: 1.25rem;
  }

  .artist-name {
    margin: 0.25rem 0 0.75rem 0;
    color: #888;
    font-size: 0.95rem;
  }

  .meta {
    margin-bottom: 0;
  }

  .badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    margin-right: 0.5rem;
    margin-bottom: 0.5rem;
    background: #e5e7eb;
    color: #333;
    border-radius: 12px;
    font-size: 0.85rem;
    font-weight: 500;
  }

  .badge.disambig {
    background: #fef3c7;
    color: #78350f;
  }
</style>
