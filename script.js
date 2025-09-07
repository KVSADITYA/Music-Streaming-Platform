// Data Store (in-memory demo)
let users = [];
let admins = [];
let currentRole = "user";
let loggedUser = null;
let playlists = [];
let songs = [];

// Mode Switcher
document.getElementById("userMode").onclick = () => switchMode("user");
document.getElementById("adminMode").onclick = () => switchMode("admin");

function switchMode(role) {
  currentRole = role;
  document.getElementById("userMode").classList.toggle("active", role === "user");
  document.getElementById("adminMode").classList.toggle("active", role === "admin");
  document.getElementById("registerTitle").textContent = role === "user" ? "User Registration" : "Admin Registration";
  document.getElementById("loginTitle").textContent = role === "user" ? "User Login" : "Admin Login";
  document.getElementById("registerSection").style.display = "block";
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("userDashboard").style.display = "none";
  document.getElementById("adminDashboard").style.display = "none";
}

// Registration
document.getElementById("registerForm").onsubmit = function (e) {
  e.preventDefault();
  let username = document.getElementById("regUsername").value.trim();
  let password = document.getElementById("regPassword").value;
  if (username === "" || password === "") return;
  let list = currentRole === "user" ? users : admins;
  if (list.some((u) => u.username === username)) {
    alert("Account already exists.");
    return;
  }
  list.push({ username, password });
  alert("Registered! Now login.");
  document.getElementById("registerSection").style.display = "none";
  document.getElementById("loginSection").style.display = "block";
};

document.getElementById("gotoLogin").onclick = function () {
  document.getElementById("registerSection").style.display = "none";
  document.getElementById("loginSection").style.display = "block";
};

document.getElementById("gotoRegister").onclick = function () {
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("registerSection").style.display = "block";
};

// Login
document.getElementById("loginForm").onsubmit = function (e) {
  e.preventDefault();
  let username = document.getElementById("loginUsername").value.trim();
  let password = document.getElementById("loginPassword").value;
  let list = currentRole === "user" ? users : admins;
  let user = list.find((u) => u.username === username && u.password === password);
  if (!user) {
    alert("Wrong credentials.");
    return;
  }
  loggedUser = user;
  document.getElementById("loginSection").style.display = "none";
  if (currentRole === "user") {
    document.getElementById("userDashboard").style.display = "block";
    document.getElementById("userDisplay").textContent = loggedUser.username;
    renderUserSongs();
  } else {
    document.getElementById("adminDashboard").style.display = "block";
    renderAdminPanel();
  }
};

// Logout
document.getElementById("logoutUser").onclick = function () {
  loggedUser = null;
  document.getElementById("userDashboard").style.display = "none";
  document.getElementById("registerSection").style.display = "block";
};
document.getElementById("logoutAdmin").onclick = function () {
  loggedUser = null;
  document.getElementById("adminDashboard").style.display = "none";
  document.getElementById("registerSection").style.display = "block";
};

// Admin: Playlist Creation
document.getElementById("playlistForm").onsubmit = function (e) {
  e.preventDefault();
  let name = document.getElementById("playlistName").value.trim();
  if (name === "") return;
  if (playlists.find((p) => p.name === name)) {
    alert("Playlist exists!");
    return;
  }
  playlists.push({ name });
  renderAdminPanel();
  document.getElementById("playlistName").value = "";
  renderSongPlaylistSelect();
};

// Admin: Remove Playlist
function deletePlaylist(idx) {
  playlists.splice(idx, 1);
  // Remove songs assigned to deleted playlist
  songs = songs.filter((s) => s.playlist !== playlists[idx]?.name);
  renderAdminPanel();
  renderSongPlaylistSelect();
}

// Admin: Add Song / Save Changes
const songForm = document.getElementById("songForm");
const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const songURL = document.getElementById("songURL");
const songPlaylist = document.getElementById("songPlaylist");

let editIndex = null;

function addSongHandler(e) {
  e.preventDefault();
  let title = songTitle.value.trim();
  let artist = songArtist.value.trim();
  let url = songURL.value.trim();
  let playlist = songPlaylist.value;
  if (!title || !artist || !url || playlist === "") {
    alert("All fields required!");
    return;
  }
  if (editIndex !== null) {
    songs[editIndex] = { title, artist, url, playlist };
    editIndex = null;
    songForm.querySelector("button").textContent = "Add Song";
  } else {
    songs.push({ title, artist, url, playlist });
  }
  renderAdminPanel();
  songForm.reset();
}

songForm.onsubmit = addSongHandler;

// Admin: Remove Song
function removeSong(idx) {
  songs.splice(idx, 1);
  renderAdminPanel();
}

// Admin: Edit Song
function startEditSong(i) {
  const song = songs[i];
  songTitle.value = song.title;
  songArtist.value = song.artist;
  songURL.value = song.url;
  songPlaylist.value = song.playlist;
  songForm.querySelector("button").textContent = "Save Changes";
  editIndex = i;
}

// Render User Songs (playlist browsing)
function renderUserSongs() {
  if (!playlists.length || !songs.length) {
    userSongs.innerHTML = "<em>No playlists/songs found.</em>";
    return;
  }
  let html = "";
  playlists.forEach((p) => {
    html += `<h4>${p.name}</h4>`;
    let list = songs.filter((s) => s.playlist === p.name);
    if (!list.length) html += "<em>No songs in this playlist.</em>";
    else {
      list.forEach((song, idx) => {
        html += `
          <div class="songItem">
            <div class="songMeta">
              <strong>${song.title}</strong> - ${song.artist}
            </div>
            <div class="songActions">
              <button onclick="togglePlayPauseUser('${song.url}', this)">Play</button>
            </div>
          </div>`;
      });
    }
  });
  userSongs.innerHTML = html;
}

// Play song for user (simplified)
const audio = document.getElementById("audioPlayer");
let currentPlayButtonUser = null;

function togglePlayPauseUser(url, btn) {
  if (audio.src === url && !audio.paused) {
    audio.pause();
    btn.textContent = "Play";
  } else {
    audio.src = url;
    audio.style.display = "block";
    audio.play();
    if (currentPlayButtonUser) currentPlayButtonUser.textContent = "Play";
    btn.textContent = "Pause";
    currentPlayButtonUser = btn;
  }

  audio.onended = () => {
    btn.textContent = "Play";
    audio.style.display = "none";
    currentPlayButtonUser = null;
  };
}

// Admin Panel Rendering
function renderAdminPanel() {
  // Playlists
  let plHtml = playlists
    .map(
      (p, i) =>
        `<li>${p.name} <button class="deleteBtn" onclick="deletePlaylist(${i})">Delete</button></li>`
    )
    .join("");
  playlistList.innerHTML = plHtml;
  renderSongPlaylistSelect();

  // Songs
  let sHtml = songs
    .map(
      (song, i) => `
    <div class="songItem" id="song-${i}">
      <div class="songMeta"><strong>${song.title}</strong> - ${song.artist} [${song.playlist}]</div>
      <div class="songActions">
        <button class="playBtn" onclick="togglePlayPauseAdmin(${i})" id="playbtn-${i}">Play</button>
        <button class="editBtn" onclick="startEditSong(${i})">Edit</button>
        <button class="deleteBtn" onclick="removeSong(${i})">Remove</button>
      </div>
    </div>
  `
    )
    .join("");
  adminSongs.innerHTML = sHtml;
}

function renderSongPlaylistSelect() {
  songPlaylist.innerHTML = playlists.map((p) => `<option value="${p.name}">${p.name}</option>`).join("");
}

// Admin audio playback player (single audio element)
let currentPlayingAdmin = null;
function togglePlayPauseAdmin(i) {
  if (currentPlayingAdmin === i) {
    if (!audio.paused) {
      audio.pause();
      document.getElementById(`playbtn-${i}`).textContent = "Play";
    } else {
      audio.play();
      document.getElementById(`playbtn-${i}`).textContent = "Pause";
    }
  } else {
    if (currentPlayingAdmin !== null) {
      document.getElementById(`playbtn-${currentPlayingAdmin}`).textContent = "Play";
    }
    currentPlayingAdmin = i;
    audio.src = songs[i].url;
    audio.style.display = "block";
    audio.play();
    document.getElementById(`playbtn-${i}`).textContent = "Pause";
    audio.onended = () => {
      document.getElementById(`playbtn-${i}`).textContent = "Play";
      audio.style.display = "none";
      currentPlayingAdmin = null;
    };
  }
}
// Initial Mode Setup
switchMode("user");                                                 
