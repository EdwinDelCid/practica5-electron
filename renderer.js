// --- REFERENCIAS A ELEMENTOS DEL DOM ---
const loadMp3Btn = document.getElementById('load-mp3');
const audioPlayer = document.getElementById('audio-player');
const statusElement = document.getElementById('status');
const nowPlayingElement = document.getElementById('now-playing');
const playlistUI = document.getElementById('playlist-ui');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const repeatBtn = document.getElementById('repeat-btn');

// Mini-player inferior
const miniPlayerTitle = document.getElementById('mini-player-title');

// --- ESTADO DEL REPRODUCTOR ---
let playlist = [];
let currentTrackIndex = -1;
let repeatMode = 'none';

// === FUNCIONES PRINCIPALES ===

// Añadir pista sin duplicados
async function addTrack(filePath) {
    if (playlist.some(t => t.source === filePath)) {
        statusElement.textContent = 'Error: El archivo ya está en la lista.';
        return;
    }

    const fileName = filePath.split('\\').pop().split('/').pop();
    playlist.push({ source: filePath, title: fileName });

    statusElement.textContent = `"${fileName}" añadido.`;
    updatePlaylistUI();

    // Si no hay pista sonando, empezar con la primera
    if (currentTrackIndex === -1) {
        playTrack(0);
    }
}

// Eliminar pista
function deleteTrack(index) {
    playlist.splice(index, 1);

    if (index === currentTrackIndex) {
        audioPlayer.pause();
        audioPlayer.src = '';
        nowPlayingElement.textContent = "Ahora suena: Nada";
        miniPlayerTitle.textContent = "Nada en reproducción";
        currentTrackIndex = -1;
    } 
    else if (index < currentTrackIndex) {
        currentTrackIndex--;
    }

    updatePlaylistUI();
}

// Reproducir pista
function playTrack(index) {
    if (index < 0 || index >= playlist.length) return;

    currentTrackIndex = index;
    const track = playlist[index];

    audioPlayer.src = track.source;
    audioPlayer.play();

    nowPlayingElement.textContent = `Ahora suena: ${track.title}`;
    miniPlayerTitle.textContent = track.title;

    updatePlaylistUI();
}

// Actualizar interfaz de lista
function updatePlaylistUI() {
    playlistUI.innerHTML = "";

    playlist.forEach((track, index) => {
        const li = document.createElement("li");

        // Mini carátula circular
        const art = document.createElement("div");
        art.className = "album-art-mini";

        // Título
        const title = document.createElement("span");
        title.className = "track-title";
        title.textContent = `${index + 1}. ${track.title}`;
        title.onclick = () => playTrack(index);

        // Botón eliminar
        const del = document.createElement("button");
        del.className = "delete-btn";
        del.textContent = "X";
        del.onclick = e => {
            e.stopPropagation();
            deleteTrack(index);
        };

        if (index === currentTrackIndex) li.classList.add("playing");

        li.appendChild(art);
        li.appendChild(title);
        li.appendChild(del);
        playlistUI.appendChild(li);
    });
}

// === EVENTOS ===

// Cargar archivo MP3
loadMp3Btn.addEventListener("click", async () => {
    const filePath = await window.electronAPI.openFile();
    if (filePath) addTrack(filePath);
});

// Siguiente
nextBtn.addEventListener("click", () => {
    if (playlist.length > 0) {
        playTrack((currentTrackIndex + 1) % playlist.length);
    }
});

// Anterior
prevBtn.addEventListener("click", () => {
    if (playlist.length > 0) {
        playTrack((currentTrackIndex - 1 + playlist.length) % playlist.length);
    }
});

// Repetición
repeatBtn.addEventListener("click", () => {
    if (repeatMode === "none") {
        repeatMode = "all";
        repeatBtn.textContent = "Repetir: Todo 🔁";
    } 
    else if (repeatMode === "all") {
        repeatMode = "one";
        repeatBtn.textContent = "Repetir: Uno 🔂";
    } 
    else {
        repeatMode = "none";
        repeatBtn.textContent = "Repetir: No 🔁";
    }
});

// Cuando termina la canción
audioPlayer.addEventListener("ended", () => {
    if (repeatMode === "one") {
        playTrack(currentTrackIndex);
    } 
    else if (repeatMode === "all") {
        playTrack((currentTrackIndex + 1) % playlist.length);
    } 
    else if (currentTrackIndex < playlist.length - 1) {
        playTrack(currentTrackIndex + 1);
    } 
    else {
        miniPlayerTitle.textContent = "Nada en reproducción";
        currentTrackIndex = -1;
        updatePlaylistUI();
    }
});
