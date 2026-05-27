# Lucky's Spotify Clone 🎵

A premium, state-of-the-art music streaming web application clone built using vanilla HTML5, CSS3, and modern JavaScript. Featuring a dark glassmorphic design, dynamic playlist generation, global real-time search, and fluid audio micro-interactions that mirror the premium Spotify desktop experience.

---

## 🌟 Key Features

* **Dynamic Genre Playlists**: Restructured into five premium curated genre playlists preloaded in-memory for zero-lag page transitions:
  * ☕ **Lofi & Chill Vibes**
  * 📻 **Classic Ghazals & Legends**
  * ⚡ **Punjabi Hits & Hip-Hop**
  * 💖 **Romantic & Melodious Hindi**
  * 🎸 **Modern Pop & Acoustic English**
* **Instant Global Search**: A glassmorphic search panel that scans song titles and artist names across *all* playlists simultaneously as you type, supporting direct playback from search results.
* **Premium Audio Interactions**:
  * **Scrubbing-Perfect Seekbar**: Real-time progress updates with a Spotify green highlight track and custom client-coordinate scrubbing (preventing the common "jump-to-beginning" hover bug).
  * **Volume & Mute Control**: Responsive range volume adjustment with a quick-click mute/unmute toggle.
  * **Playlist Wrapping Control**: Next and previous playback triggers that wrap around when reaching the start or end of the tracklist.
* **Fluid UI & Dark Glassmorphism**: Elegant card-lift transitions, hovering slide-up play button animations, custom styled scrollbars, and modern font imports.
* **Responsive Mobile Views**: Smooth sliding navigation drawer triggered by custom hamburger and close button interactions on mobile and tablet widths.

---

## 🛠️ Technology Stack

* **Structure**: Semantic HTML5.
* **Styling**: Vanilla CSS3 (Custom properties, grid systems, flexbox layout, dark glassmorphism).
* **Playback Logic**: Modern ES6+ JavaScript, Native Web Audio API, `Fetch` API, in-memory state preloading.
* **Icons & Fonts**: Google Fonts (Roboto), Custom SVGs.

---

## 📂 Project Architecture

```directory
Spotify/
│
├── index.html          # Main application interface and structure
│
├── css/
│   ├── style.css       # Premium visual layouts, hover animations & search panels
│   └── utility.css     # Helper classes (flex, invert, border-radius)
│
├── js/
│   └── script.js       # Core audio engine, seek bar calculations, search filters
│
├── img/                # UI icons (SVGs) and cover art
│
├── songs/              # Music databases
│   ├── lofi_chill/       # Playlist folders with config (info.json)
│   ├── classic_ghazals/
│   ├── punjabi_hits/
│   ├── romantic_hindi/
│   └── pop_english/
│
└── .gitignore          # Automatically excludes heavy .mp3 files from git commits
```

---

## 🚀 How to Run Locally

Because JavaScript uses the `fetch` API to read local files and JSON files dynamically, the project **must** be served through a local server:

1. Open this project folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Click the **Go Live** button in your bottom-right status bar, or right-click `index.html` and select **Open with Live Server**.
4. The application will launch immediately at `http://127.0.0.1:5500`.

---

## ⚙️ Adding Your Own Music

It is extremely simple to add your favorite songs to the player!
1. Paste your downloaded `.mp3` files into the `songs/new songs/` directory or any other subdirectory.
2. Open the respective playlist's `info.json` file under `songs/<genre>/info.json`.
3. Add your song details to the `"songs"` array:
   ```json
   {
       "file": "new songs/YourSongName.mp3",
       "title": "Your Song Title",
       "artist": "Artist Name"
   }
   ```
4. Refresh your browser—the player will dynamically read your file and display the correct title and artist on the playbar instantly!
