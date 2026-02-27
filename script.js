const tracks = [
  {
    title: "Dreaming Blue",
    artist: "Sample Artist",
    color: "c1",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "Midnight Drive",
    artist: "Sample Artist",
    color: "c2",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "City Lights",
    artist: "Sample Artist",
    color: "c3",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    title: "Sunset Waves",
    artist: "Sample Artist",
    color: "c4",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  },
  {
    title: "Cloud Runner",
    artist: "Sample Artist",
    color: "c5",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
  }
];

let currentTrack = 0;
let isPlaying = false;
const audio = new Audio(tracks[currentTrack].src);

const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const progress = document.getElementById("progress");
const volume = document.getElementById("volume");
const titleEl = document.getElementById("song-title");
const artistEl = document.getElementById("song-artist");
const coverEl = document.getElementById("player-cover");
const currentTimeEl = document.getElementById("current-time");
const totalTimeEl = document.getElementById("total-time");
const createPlaylistBtn = document.getElementById("create-playlist-btn");
const playlistList = document.getElementById("playlist-list");

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function loadTrack(index) {
  currentTrack = index;
  audio.src = tracks[currentTrack].src;
  audio.currentTime = 0;
  renderTrack();
}

function renderTrack() {
  const track = tracks[currentTrack];
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  totalTimeEl.textContent = formatTime(audio.duration);

  coverEl.className = "mini-cover " + track.color;
  progress.value = audio.duration
    ? Math.min(100, Math.round((audio.currentTime / audio.duration) * 100))
    : 0;

  document.querySelectorAll(".album-card").forEach((card, idx) => {
    card.style.outline = idx === currentTrack ? "1px solid #3f3f3f" : "none";
  });
}

function play() {
  isPlaying = true;
  playBtn.innerHTML = "&#10074;&#10074;";
  audio.play().catch(() => {
    isPlaying = false;
    playBtn.innerHTML = "&#9654;";
  });
}

function pause() {
  isPlaying = false;
  playBtn.innerHTML = "&#9654;";
  audio.pause();
}

function togglePlay() {
  if (isPlaying) {
    pause();
  } else {
    play();
  }
}

function next() {
  loadTrack((currentTrack + 1) % tracks.length);
  if (isPlaying) play();
}

function prev() {
  loadTrack((currentTrack - 1 + tracks.length) % tracks.length);
  if (isPlaying) play();
}

function createPlaylistItem(name) {
  const li = document.createElement("li");
  li.textContent = name;
  playlistList.appendChild(li);
}

function savePlaylists() {
  const names = Array.from(playlistList.querySelectorAll("li")).map((li) => li.textContent);
  localStorage.setItem("soundnest_playlists", JSON.stringify(names));
}

function loadPlaylists() {
  const raw = localStorage.getItem("soundnest_playlists");
  const names = raw ? JSON.parse(raw) : [];
  names.forEach(createPlaylistItem);
}

playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

progress.addEventListener("input", () => {
  if (!audio.duration) return;
  audio.currentTime = (Number(progress.value) / 100) * audio.duration;
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

volume.addEventListener("input", () => {
  const value = Number(volume.value);
  volume.style.opacity = 0.5 + value / 200;
  audio.volume = value / 100;
});

if (createPlaylistBtn && playlistList) {
  createPlaylistBtn.addEventListener("click", () => {
    const name = prompt("Enter playlist name:");
    if (!name) return;
    const trimmedName = name.trim();
    if (!trimmedName) return;
    createPlaylistItem(trimmedName);
    savePlaylists();
  });
  loadPlaylists();
}

document.querySelectorAll(".album-card").forEach((card) => {
  const cardIndex = Number(card.dataset.song);
  const playCardBtn = card.querySelector(".play-card");

  playCardBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    loadTrack(cardIndex);
    play();
  });

  card.addEventListener("click", () => {
    loadTrack(cardIndex);
  });
});

audio.addEventListener("loadedmetadata", renderTrack);
audio.addEventListener("timeupdate", renderTrack);
audio.addEventListener("ended", next);

audio.volume = Number(volume.value) / 100;
renderTrack();
