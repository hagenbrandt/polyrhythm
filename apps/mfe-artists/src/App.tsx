import { useState, useEffect } from "react"
import { eventBus } from "@polyrhythm/tracker/bus"
import { SEARCH_INPUT_NAME } from "@polyrhythm/tracker/constants"
import "./App.css"

interface Artist {
  id: string
  name: string
  "sort-name"?: string
  "life-span"?: {
    begin?: string
    end?: string
    ended?: boolean
  }
  country?: string
  type?: string
}

function App() {
  const [search, setSearch] = useState("")
  const [artists, setArtists] = useState<Artist[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    eventBus.publish({
      type: "mfe:mounted",
      payload: { name: "mfeArtists", timestamp: Date.now() },
    })
  }, [])

  const fetchArtists = async (query: string) => {
    if (!query.trim()) {
      setArtists([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `https://musicbrainz.org/ws/2/artist?query=${encodeURIComponent(query)}&fmt=json&limit=10`,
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
      setArtists(data.artists || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch artists")
      setArtists([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchArtists(search)
  }

  const handleArtistClick = (artist: Artist) => {
    eventBus.publish({
      type: "artist:viewed",
      payload: { id: artist.id, name: artist.name, timestamp: Date.now() },
    })
  }

  return (
    <div className="artists-container">
      <h1>Artists</h1>
      <p>Search the MusicBrainz database</p>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          name={SEARCH_INPUT_NAME}
          placeholder="Search for an artist..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}
      {loading && <div className="loading">Loading artists...</div>}

      {artists.length > 0 && (
        <div className="artists-list">
          {artists.map((artist) => (
            <div key={artist.id} className="artist-card" onClick={() => handleArtistClick(artist)}>
              <h3>{artist.name}</h3>
              {artist["sort-name"] && artist["sort-name"] !== artist.name && (
                <p className="sort-name">{artist["sort-name"]}</p>
              )}
              {artist.type && <span className="badge">{artist.type}</span>}
              {artist.country && <span className="badge">{artist.country}</span>}
              {artist["life-span"] && (
                <p className="lifespan">
                  {artist["life-span"].begin || "?"} -{" "}
                  {artist["life-span"].ended ? artist["life-span"].end || "?" : "Present"}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && artists.length === 0 && !error && search && (
        <div className="no-results">No artists found</div>
      )}
    </div>
  )
}

export default App
