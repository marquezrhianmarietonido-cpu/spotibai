

/* =====================================
   SPOTIBAI - JAVASCRIPT
===================================== */


/* =====================================
   SAMPLE SONG COLLECTION
===================================== */

const songs = [
    {
        title: "Midnight Memories",
        artist: "The Night Lights",
        genre: "Pop",
        icon: "🌙",
        cover: "cover-pink"
    },
    {
        title: "Velvet Dreams",
        artist: "Luna Rose",
        genre: "R&B",
        icon: "💜",
        cover: "cover-purple"
    },
    {
        title: "Electric Heart",
        artist: "Neon Avenue",
        genre: "Alternative",
        icon: "⚡",
        cover: "cover-blue"
    },
    {
        title: "Pink Paradise",
        artist: "Cherry Bloom",
        genre: "Pop",
        icon: "🌸",
        cover: "cover-pink"
    },
    {
        title: "Afterglow",
        artist: "Moonlight",
        genre: "R&B",
        icon: "🌆",
        cover: "cover-orange"
    },
    {
        title: "Starlight",
        artist: "Dreamwave",
        genre: "K-Pop",
        icon: "⭐",
        cover: "cover-green"
    },
    {
        title: "Dancing Shadows",
        artist: "The Echoes",
        genre: "Alternative",
        icon: "🎧",
        cover: "cover-purple"
    },
    {
        title: "Heartbeat",
        artist: "Nova",
        genre: "K-Pop",
        icon: "💗",
        cover: "cover-pink"
    }
];


/* =====================================
   LOCAL STORAGE DATA
===================================== */

let favorites = JSON.parse(localStorage.getItem("spotibaiFavorites")) || [];

let selectedDNA = JSON.parse(localStorage.getItem("spotibaiDNA")) || [];

let currentSong = null;

let currentFilter = "All";

let isPlaying = false;

let gameScore = Number(localStorage.getItem("spotibaiScore")) || 0;

let currentQuestion = 0;

let answeredQuestion = false;

let mediaRecorder = null;

let audioChunks = [];


/* =====================================
   PAGE NAVIGATION
===================================== */

function showPage(pageId, clickedButton) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    if (clickedButton) {
        clickedButton.classList.add("active");
    } else {
        const navButtons = document.querySelectorAll(".nav-link");

        navButtons.forEach(button => {
            if (button.getAttribute("onclick")?.includes(`'${pageId}'`)) {
                button.classList.add("active");
            }
        });
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageId === "explore") {
        renderExplore(currentFilter);
        renderFavorites();
    }

    if (pageId === "karaoke") {
        renderKaraokeSongs();
    }

    if (pageId === "lyric-lab") {
        renderLeaderboard();
    }

    if (pageId === "dna") {
        renderDNA();
    }
}


/* =====================================
   SONG CARD GENERATOR
===================================== */

function createSongCard(song) {

    const isFavorite = favorites.includes(song.title);

    return `
        <div class="song-card">

            <div class="song-cover ${song.cover}">
                ${song.icon}
            </div>

            <h3>${song.title}</h3>

            <p>${song.artist}</p>

            <div class="song-card-bottom">

                <button
                    onclick="selectSong('${song.title}')"
                    title="Select song">
                    ▶
                </button>

                <button
                    onclick="toggleFavorite('${song.title}')"
                    title="Add to favorites">
                    ${isFavorite ? "♥" : "♡"}
                </button>

            </div>

        </div>
    `;
}


/* =====================================
   DISPLAY HOME SONGS
===================================== */

function renderHomeSongs() {

    const container = document.getElementById("homeSongs");

    container.innerHTML = songs.slice(0, 4)
        .map(song => createSongCard(song))
        .join("");
}


/* =====================================
   EXPLORE SONGS
===================================== */

function renderExplore(filter = "All") {

    const container = document.getElementById("exploreSongs");

    let filteredSongs = songs;

    if (filter !== "All") {
        filteredSongs = songs.filter(song => song.genre === filter);
    }

    if (filteredSongs.length === 0) {
        container.innerHTML = `
            <p class="empty-message">No songs found.</p>
        `;
        return;
    }

    container.innerHTML = filteredSongs
        .map(song => createSongCard(song))
        .join("");
}


function filterSongs(genre, clickedButton) {

    currentFilter = genre;

    const searchInput = document.getElementById("songSearch");

    if (searchInput) {
        searchInput.value = "";
    }

    renderExplore(genre);

    showPage("explore");

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.remove("active");
    });

    if (clickedButton) {
        clickedButton.classList.add("active");
    } else {
        document.querySelectorAll(".filter-btn").forEach(button => {
            if (button.textContent.trim() === genre) {
                button.classList.add("active");
            }
        });
    }
}


/* =====================================
   SEARCH SONGS
===================================== */

function searchSongs() {

    const searchValue = document
        .getElementById("songSearch")
        .value
        .toLowerCase()
        .trim();

    const filteredSongs = songs.filter(song => {

        return song.title.toLowerCase().includes(searchValue) ||
            song.artist.toLowerCase().includes(searchValue) ||
            song.genre.toLowerCase().includes(searchValue);

    });

    const container = document.getElementById("exploreSongs");

    if (filteredSongs.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                No matching songs found. Try another search.
            </p>
        `;

        return;
    }

    container.innerHTML = filteredSongs
        .map(song => createSongCard(song))
        .join("");
}


/* =====================================
   FAVORITE SONGS
===================================== */

function toggleFavorite(songTitle) {

    if (favorites.includes(songTitle)) {

        favorites = favorites.filter(song => song !== songTitle);

    } else {

        favorites.push(songTitle);

    }

    localStorage.setItem(
        "spotibaiFavorites",
        JSON.stringify(favorites)
    );

    renderHomeSongs();
    renderExplore(currentFilter);
    renderFavorites();
    renderKaraokeSongs();
}


function renderFavorites() {

    const container = document.getElementById("favoriteSongs");

    if (!container) return;

    const favoriteList = songs.filter(song =>
        favorites.includes(song.title)
    );

    if (favoriteList.length === 0) {

        container.innerHTML = `
            <p class="empty-message">
                You have no liked songs yet. Add some favorites!
            </p>
        `;

        return;
    }

    container.innerHTML = favoriteList
        .map(song => createSongCard(song))
        .join("");
}


function toggleCurrentFavorite() {

    if (!currentSong) {
        alert("Select a song first!");
        return;
    }

    toggleFavorite(currentSong.title);

    updatePlayer();
}


/* =====================================
   SELECT SONG
===================================== */

function selectSong(songTitle) {

    const song = songs.find(item => item.title === songTitle);

    if (!song) return;

    currentSong = song;

    document.getElementById("karaokeTitle").textContent = song.title;

    document.getElementById("karaokeArtist").textContent = song.artist;

    updatePlayer();

    showPage("karaoke");

}


function updatePlayer() {

    if (!currentSong) return;

    document.getElementById("playerTitle").textContent =
        currentSong.title;

    document.getElementById("playerArtist").textContent =
        currentSong.artist;

}


/* =====================================
   MAIN PLAYER DEMO
===================================== */

function toggleMainPlay() {

    if (!currentSong) {
        alert("Please select a song first!");
        return;
    }

    isPlaying = !isPlaying;

    document.getElementById("mainPlayButton").textContent =
        isPlaying ? "Ⅱ" : "▶";

}


function toggleKaraokePlay() {

    if (!currentSong) {
        alert("Please select a song first!");
        return;
    }

    isPlaying = !isPlaying;

    document.getElementById("karaokePlayIcon").textContent =
        isPlaying ? "Ⅱ" : "▶";

    document.getElementById("mainPlayButton").textContent =
        isPlaying ? "Ⅱ" : "▶";

}


/* =====================================
   KARAOKE SONG SELECTION
===================================== */

function renderKaraokeSongs() {

    const container = document.getElementById("karaokeSongs");

    container.innerHTML = songs.map(song => `

        <div class="karaoke-song">

            <div class="song-mini">
                ${song.icon}
            </div>

            <div class="karaoke-song-info">
                <strong>${song.title}</strong>
                <small>${song.artist}</small>
            </div>

            <button onclick="selectSong('${song.title}')">
                SELECT
            </button>

        </div>

    `).join("");

}


/* =====================================
   INSTRUMENTAL MODE
===================================== */

document.getElementById("instrumentalToggle")
    .addEventListener("change", function () {

        const message = document.getElementById("instrumentalMessage");

        if (this.checked) {

            message.textContent =
                "Instrumental mode selected. An instrumental audio track is needed for this feature.";

        } else {

            message.textContent =
                "Vocal mode selected. Choose your song to continue.";

        }

    });


/* =====================================
   MICROPHONE RECORDING DEMO
===================================== */

async function startRecording() {

    const status = document.getElementById("recordingStatus");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {

        status.textContent =
            "Microphone recording is not supported by this browser.";

        return;
    }

    if (!window.MediaRecorder) {

        status.textContent =
            "Your browser does not support audio recording.";

        return;
    }

    if (mediaRecorder && mediaRecorder.state === "recording") {

        mediaRecorder.stop();
        return;

    }

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioChunks = [];

        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.ondataavailable = event => {

            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }

        };

        mediaRecorder.onstop = () => {

            const audioBlob = new Blob(audioChunks, {
                type: "audio/webm"
            });

            const audioURL = URL.createObjectURL(audioBlob);

            const downloadLink = document.createElement("a");

            downloadLink.href = audioURL;
            downloadLink.download = "spotibai-recording.webm";
            downloadLink.textContent = "DOWNLOAD RECORDING";

            downloadLink.style.display = "block";
            downloadLink.style.marginTop = "12px";
            downloadLink.style.color = "var(--accent-light)";

            status.textContent = "Recording finished! ";

            status.appendChild(downloadLink);

            stream.getTracks().forEach(track => track.stop());

        };

        mediaRecorder.start();

        status.textContent =
            "● Recording... Click the recording button again to stop.";

    } catch (error) {

        status.textContent =
            "Microphone access was not allowed. Check your browser permissions.";

    }

}


/* =====================================
   LYRIC LAB GAME
===================================== */

/* Original sample lines created for this demo. */

const questions = [
    {
        question: "The night is young and the stars are ______.",
        answer: "bright"
    },
    {
        question: "Turn up the music, let the rhythm take ______.",
        answer: "control"
    },
    {
        question: "We keep on dancing until the morning ______.",
        answer: "light"
    },
    {
        question: "Follow your dreams and reach for the ______.",
        answer: "sky"
    },
    {
        question: "Let the music guide your ______.",
        answer: "heart"
    }
];


function displayQuestion() {

    const question = questions[currentQuestion];

    document.getElementById("lyricQuestion").textContent =
        question.question;

    document.getElementById("lyricAnswer").value = "";

    document.getElementById("gameFeedback").textContent = "";

    document.getElementById("gameScore").textContent = gameScore;

    answeredQuestion = false;

}


function checkAnswer() {

    if (answeredQuestion) {
        return;
    }

    const answer = document
        .getElementById("lyricAnswer")
        .value
        .trim()
        .toLowerCase();

    const correctAnswer = questions[currentQuestion].answer;

    const feedback = document.getElementById("gameFeedback");

    if (answer === "") {

        feedback.textContent = "Please enter your answer first.";

        return;
    }

    if (answer === correctAnswer) {

        gameScore += 10;

        localStorage.setItem("spotibaiScore", gameScore);

        feedback.textContent = "CORRECT! +10 POINTS 🎉";

    } else {

        feedback.textContent =
            "Not quite! The correct answer is: " + correctAnswer;

    }

    answeredQuestion = true;

    document.getElementById("gameScore").textContent = gameScore;

    renderLeaderboard();

}


function nextQuestion() {

    currentQuestion++;

    if (currentQuestion >= questions.length) {
        currentQuestion = 0;
    }

    displayQuestion();

}


/* =====================================
   LEADERBOARD
===================================== */

function renderLeaderboard() {

    const container = document.getElementById("leaderboard");

    const players = [
        {
            name: "Alex",
            score: 120
        },
        {
            name: "Mika",
            score: 100
        },
        {
            name: "You",
            score: gameScore
        },
        {
            name: "Jamie",
            score: 70
        }
    ];

    players.sort((a, b) => b.score - a.score);

    container.innerHTML = players.map((player, index) => `

        <div class="leader-row">

            <span>#${index + 1} &nbsp; ${player.name}</span>

            <strong>${player.score} PTS</strong>

        </div>

    `).join("");

}


/* =====================================
   MY CREW - DAILY STREAK
===================================== */

function getLocalDateKey() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function checkIn() {

    const today = getLocalDateKey();

    const lastCheckIn = localStorage.getItem("spotibaiLastCheckIn");

    let streak = Number(
        localStorage.getItem("spotibaiStreak")
    ) || 0;

    if (lastCheckIn === today) {

        document.getElementById("streakMessage").textContent =
            "You've already checked in today. See you tomorrow!";

        return;

    }

    if (lastCheckIn) {

        const previousDate = new Date(lastCheckIn + "T00:00:00");

        const todayDate = new Date(today + "T00:00:00");

        const difference = Math.round(
            (todayDate - previousDate) / (1000 * 60 * 60 * 24)
        );

        if (difference === 1) {
            streak++;
        } else {
            streak = 1;
        }

    } else {

        streak = 1;

    }

    localStorage.setItem("spotibaiStreak", streak);

    localStorage.setItem("spotibaiLastCheckIn", today);

    document.getElementById("streakCount").textContent = streak;

    document.getElementById("streakMessage").textContent =
        "Check-in successful! Keep the streak alive! 🔥";

}


function loadStreak() {

    const streak = Number(
        localStorage.getItem("spotibaiStreak")
    ) || 0;

    document.getElementById("streakCount").textContent = streak;

}


/* =====================================
   MY MUSIC DNA
===================================== */

function renderDNA() {

    const container = document.getElementById("dnaSongs");

    container.innerHTML = songs.map(song => `

        <label class="dna-song-option">

            <input
                type="checkbox"
                value="${song.title}"
                ${selectedDNA.includes(song.title) ? "checked" : ""}
                onchange="updateDNA(this)"
            >

            <span>${song.icon}</span>

            <div>
                <strong>${song.title}</strong>
                <small>${song.artist} · ${song.genre}</small>
            </div>

        </label>

    `).join("");

    updatePickCount();

}


function updateDNA(checkbox) {

    const title = checkbox.value;

    if (checkbox.checked) {

        if (selectedDNA.length >= 5) {

            checkbox.checked = false;

            document.getElementById("dnaMessage").textContent =
                "You can only select up to five songs.";

            return;

        }

        if (!selectedDNA.includes(title)) {
            selectedDNA.push(title);
        }

    } else {

        selectedDNA = selectedDNA.filter(song => song !== title);

    }

    updatePickCount();

    document.getElementById("dnaMessage").textContent = "";

}


function updatePickCount() {

    document.getElementById("pickCount").textContent =
        selectedDNA.length;

}


function saveDNA() {

    localStorage.setItem(
        "spotibaiDNA",
        JSON.stringify(selectedDNA)
    );

    document.getElementById("dnaMessage").textContent =
        "Your Music DNA has been saved successfully! ♡";

}


/* =====================================
   THEME SWITCHER
===================================== */

function changeTheme(theme) {

    document.body.setAttribute("data-theme", theme);

    localStorage.setItem("spotibaiTheme", theme);

}


function loadTheme() {

    const savedTheme = localStorage.getItem("spotibaiTheme");

    if (savedTheme) {

        document.body.setAttribute("data-theme", savedTheme);

        document.getElementById("themeSelect").value = savedTheme;

    }

}


/* =====================================
   INITIALIZE WEBSITE
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    renderHomeSongs();

    renderExplore();

    renderFavorites();

    renderKaraokeSongs();

    displayQuestion();

    renderLeaderboard();

    renderDNA();

    loadStreak();

    loadTheme();

});
