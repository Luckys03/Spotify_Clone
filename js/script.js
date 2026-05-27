let currentSong = new Audio();
let songs = [];
let currFolder;
let allPlaylistsData = {};

const foldersList = [
    "lofi_chill",
    "classic_ghazals",
    "punjabi_hits",
    "romantic_hindi",
    "pop_english"
];

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

async function loadAllPlaylists() {
    for (const folder of foldersList) {
        try {
            let res = await fetch(`/songs/${folder}/info.json`);
            if (res.ok) {
                let data = await res.json();
                data.folder = folder;
                allPlaylistsData[folder] = data;
            }
        } catch (e) {
            console.error("Error pre-loading playlist: " + folder, e);
        }
    }
}

function searchSongs(query) {
    query = query.toLowerCase().trim();
    let results = [];
    if (query === "") return results;

    for (const folder of foldersList) {
        let playlist = allPlaylistsData[folder];
        if (playlist && playlist.songs) {
            for (const song of playlist.songs) {
                if (song.title.toLowerCase().includes(query) || song.artist.toLowerCase().includes(query)) {
                    results.push({
                        folder: folder,
                        playlistTitle: playlist.title,
                        cover: playlist.cover || `/songs/${folder}/cover.jpg`,
                        file: song.file,
                        title: song.title,
                        artist: song.artist
                    });
                }
            }
        }
    }
    return results;
}

async function getSongs(folder) {
    currFolder = folder; // e.g. "songs/lofi_chill"
    let key = folder.split("/").filter(Boolean).pop(); // "lofi_chill"
    let playlist = allPlaylistsData[key];

    if (playlist && playlist.songs) {
        songs = playlist.songs.map(s => s.file);
    } else {
        try {
            let a = await fetch(`/${folder}/`);
            let response = await a.text();
            let div = document.createElement("div");
            div.innerHTML = response;
            let as = div.getElementsByTagName("a");
            songs = [];
            for (let index = 0; index < as.length; index++) {
                const element = as[index];
                if (element.href.endsWith(".mp3")) {
                    songs.push(element.href.split(`/${folder}/`)[1]);
                }
            }
        } catch (error) {
            console.warn("Failed to read directory, using fallbacks.", error);
        }
    }

    // Update left sidebar list UI
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";
    
    for (const songFile of songs) {
        let title = decodeURIComponent(songFile).split("/").pop().replaceAll(".mp3", "");
        let artist = "SoundHelix";
        
        if (playlist && playlist.songs) {
            let meta = playlist.songs.find(s => s.file === songFile);
            if (meta) {
                title = meta.title;
                artist = meta.artist;
            }
        }

        songUL.innerHTML += `<li>
            <img class="invert" src="img/music.svg" alt="">
            <div class="info">
                <div>${title}</div>
                <div>${artist}</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>
        </li>`;
    }

    // Attach click listeners to sidebar li elements
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            let songTitle = e.querySelector(".info").firstElementChild.innerHTML.trim();
            let matchedSongFile = songs.find(s => {
                let decoded = decodeURIComponent(s);
                if (decoded.includes(songTitle)) return true;
                if (playlist && playlist.songs) {
                    let meta = playlist.songs.find(m => m.file === s);
                    if (meta && meta.title === songTitle) return true;
                }
                return false;
            });
            if (matchedSongFile) {
                playMusic(matchedSongFile);
            }
        });
    });

    return songs;
}

const playMusic = (track, pause = false) => {
    // Resolve audio path relative to the parent songs/ folder
    currentSong.src = "/songs/" + track;
    if (!pause) {
        currentSong.play();
        document.querySelector("#play").src = "img/pause.svg";
    }

    let key = currFolder.split("/").filter(Boolean).pop(); // "lofi_chill"
    let playlist = allPlaylistsData[key];
    let displayTitle = decodeURIComponent(track).split("/").pop().replaceAll(".mp3", "");
    let displayArtist = "SoundHelix";

    if (playlist && playlist.songs) {
        let meta = playlist.songs.find(s => s.file === track);
        if (meta) {
            displayTitle = meta.title;
            displayArtist = meta.artist;
        }
    }

    document.querySelector(".songinfo").innerHTML = `
        <div style="font-weight: 600; font-size: 14px; word-break: break-word;">${displayTitle}</div>
        <div style="font-size: 12px; opacity: 0.7; word-break: break-word;">${displayArtist}</div>
    `;
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}

async function displayAlbums() {
    let heading = document.querySelector(".spotifyPlaylists h1");
    heading.innerHTML = "Spotify Playlists";

    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (const key of foldersList) {
        let playlist = allPlaylistsData[key];
        if (!playlist) continue;
        
        let coverSrc = playlist.cover || `/songs/${key}/cover.jpg`;
        
        cardContainer.innerHTML += `
            <div data-folder="${key}" class="card">
                <div class="play">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 20V4L19 12L5 20Z" fill="#000000" stroke="#000000" stroke-width="1.5" stroke-linejoin="round" />
                    </svg>
                </div>
                <img src="${coverSrc}" alt="${playlist.title}">
                <h2>${playlist.title}</h2>
                <p>${playlist.description}</p>
            </div>`;
    }

    // Attach click listeners to cards
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            let folder = item.currentTarget.dataset.folder;
            songs = await getSongs(`songs/${folder}`);
            if (songs.length > 0) {
                playMusic(songs[0]);
            }
        });
    });
}

function showSearchUI() {
    let heading = document.querySelector(".spotifyPlaylists h1");
    heading.innerHTML = "Search Music";

    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = `
        <div class="search-wrapper">
            <div class="search-bar-container">
                <img src="img/search.svg" alt="Search">
                <input type="text" placeholder="What do you want to listen to?" class="search-input" id="searchInput" autofocus>
            </div>
            <div class="search-results-list" id="searchResults">
                <p style="color: #b3b3b3; font-size: 15px; margin-top: 10px;">Type to search by song title or artist name...</p>
            </div>
        </div>
    `;

    let searchInput = document.getElementById("searchInput");
    let searchResults = document.getElementById("searchResults");

    searchInput.addEventListener("input", () => {
        let query = searchInput.value;
        let results = searchSongs(query);
        
        if (query.trim() === "") {
            searchResults.innerHTML = '<p style="color: #b3b3b3; font-size: 15px; margin-top: 10px;">Type to search by song title or artist name...</p>';
            return;
        }

        if (results.length === 0) {
            searchResults.innerHTML = '<p style="color: #b3b3b3; font-size: 15px; margin-top: 10px;">No results found. Try a different search term.</p>';
            return;
        }

        searchResults.innerHTML = "";
        results.forEach(res => {
            let resultItem = document.createElement("div");
            resultItem.className = "search-result-item";
            resultItem.innerHTML = `
                <div class="search-result-info">
                    <img src="${res.cover}" alt="${res.title}">
                    <div class="search-result-text">
                        <h3>${res.title}</h3>
                        <p>${res.artist} &bull; <span>From: ${res.playlistTitle}</span></p>
                    </div>
                </div>
                <div class="search-result-playnow">
                    <span>Play Now</span>
                    <img src="img/play.svg" alt="Play">
                </div>
            `;

            resultItem.addEventListener("click", async () => {
                songs = await getSongs(`songs/${res.folder}`);
                playMusic(res.file);
            });

            searchResults.appendChild(resultItem);
        });
    });
}

async function main() {
    // Pre-load all info.json files for playlists
    await loadAllPlaylists();

    // Default load lofi_chill playlist
    songs = await getSongs("songs/lofi_chill");
    if (songs.length > 0) {
        playMusic(songs[0], true);
    }

    // Display albums on the home grid
    await displayAlbums();

    // Bind Home and Search buttons click events
    document.getElementById("homeBtn").addEventListener("click", () => {
        displayAlbums();
    });

    document.getElementById("searchBtn").addEventListener("click", () => {
        showSearchUI();
    });

    // Attach play event listener
    let playBtn = document.querySelector("#play");
    playBtn.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            playBtn.src = "img/pause.svg";
        } else {
            currentSong.pause();
            playBtn.src = "img/play.svg";
        }
    });

    // Listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let rect = e.currentTarget.getBoundingClientRect();
        if (e.target.className === "circle") {
            rect = e.target.parentElement.getBoundingClientRect();
        }
        let percent = (e.clientX - rect.left) / rect.width * 100;
        if (percent >= 0 && percent <= 100) {
            document.querySelector(".circle").style.left = percent + "%";
            currentSong.currentTime = (currentSong.duration * percent) / 100;
        }
    });

    // Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    // Add an event listener for close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-130%";
    });

    // Add an event listener to previous
    document.querySelector("#previous").addEventListener("click", () => {
        currentSong.pause();
        let currentFileName = decodeURIComponent(currentSong.src.split("/songs/")[1]);
        let index = songs.findIndex(song => decodeURIComponent(song) === currentFileName);
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1]);
        } else {
            playMusic(songs[songs.length - 1]);
        }
    });

    // Add an event listener to next
    document.querySelector("#next").addEventListener("click", () => {
        currentSong.pause();
        let currentFileName = decodeURIComponent(currentSong.src.split("/songs/")[1]);
        let index = songs.findIndex(song => decodeURIComponent(song) === currentFileName);
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1]);
        } else {
            playMusic(songs[0]);
        }
    });

    // Add an event to volume
    let volumeInput = document.querySelector(".range input");
    volumeInput.value = 50;
    currentSong.volume = 0.5;

    volumeInput.addEventListener("input", (e) => {
        let val = parseInt(e.target.value) / 100;
        currentSong.volume = val;
        if (val > 0) {
            document.querySelector(".volume>img").src = "img/volume.svg";
        } else {
            document.querySelector(".volume>img").src = "img/mute.svg";
        }
    });

    // Add event listener to mute/unmute the track
    document.querySelector(".volume>img").addEventListener("click", e => {
        if (e.target.src.includes("volume.svg")) {
            e.target.src = "img/mute.svg";
            currentSong.volume = 0;
            volumeInput.value = 0;
        } else {
            e.target.src = "img/volume.svg";
            currentSong.volume = 0.5;
            volumeInput.value = 50;
        }
    });
}

main();
