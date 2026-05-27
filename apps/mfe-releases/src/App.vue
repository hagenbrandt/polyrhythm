<script setup lang="ts">
import { ref } from "vue"
import { eventBus } from "@polyrhythm/tracker/bus"
import { SEARCH_INPUT_NAME } from "@polyrhythm/tracker/constants"

interface Release {
  id: string
  title: string
  "release-group"?: {
    "primary-type"?: string
  }
  date?: string
  status?: string
  country?: string
  "text-representation"?: {
    language?: string
  }
  "artist-credit"?: Array<{
    artist: {
      name: string
    }
  }>
}

const search = ref("")
const releases = ref<Release[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

eventBus.publish({
  type: "mfe:mounted",
  payload: { name: "mfeReleases", timestamp: Date.now() },
})

const fetchReleases = async (query: string) => {
  if (!query.trim()) {
    releases.value = []
    return
  }

  loading.value = true
  error.value = null

  try {
    const response = await fetch(
      `https://musicbrainz.org/ws/2/release?query=${encodeURIComponent(query)}&fmt=json&limit=10`,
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
    releases.value = data.releases || []
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Failed to fetch releases"
    releases.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchReleases(search.value)
}

const handleReleaseClick = (release: Release) => {
  eventBus.publish({
    type: "release:viewed",
    payload: { id: release.id, title: release.title, timestamp: Date.now() },
  })
}

const getArtistNames = (release: Release): string => {
  if (!release["artist-credit"]) return ""
  return release["artist-credit"].map((ac) => ac.artist.name).join(", ")
}
</script>

<template>
  <div class="releases-container">
    <h1>Releases</h1>
    <p>Search the MusicBrainz database</p>

    <form @submit.prevent="handleSearch" class="search-form">
      <input
        v-model="search"
        type="text"
        :name="SEARCH_INPUT_NAME"
        placeholder="Search for a release..."
        class="search-input"
      />
      <button type="submit" class="search-button">Search</button>
    </form>

    <div v-if="error" class="error-message">{{ error }}</div>
    <div v-if="loading" class="loading">Loading releases...</div>

    <div v-if="releases.length > 0" class="releases-list">
      <div
        v-for="release in releases"
        :key="release.id"
        class="release-card"
        @click="handleReleaseClick(release)"
      >
        <h3>{{ release.title }}</h3>
        <p v-if="getArtistNames(release)" class="artist-name">{{ getArtistNames(release) }}</p>
        <div class="meta">
          <span v-if="release['release-group']?.['primary-type']" class="badge">
            {{ release["release-group"]["primary-type"] }}
          </span>
          <span v-if="release.date" class="badge">{{ release.date }}</span>
          <span v-if="release.country" class="badge">{{ release.country }}</span>
          <span v-if="release.status" class="badge">{{ release.status }}</span>
        </div>
        <p v-if="release['text-representation']?.language" class="language">
          Language: {{ release["text-representation"].language }}
        </p>
      </div>
    </div>

    <div v-if="!loading && releases.length === 0 && !error && search" class="no-results">
      No releases found
    </div>
  </div>
</template>

<style scoped>
.releases-container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.releases-container h1 {
  color: #333;
  margin-bottom: 0.5rem;
}

.releases-container > p {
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

.releases-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.release-card {
  padding: 1.5rem;
  background: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.release-card:hover {
  border-color: #4f46e5;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.15);
  transform: translateY(-2px);
}

.release-card h3 {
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
  margin-bottom: 0.75rem;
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

.language {
  margin: 0.75rem 0 0 0;
  color: #666;
  font-size: 0.9rem;
}
</style>
