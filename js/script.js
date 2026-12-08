/* =========================================================
   Reem's Jungle - JavaScript
   All the site's functionality: variables, functions and events
   ========================================================= */

// ===== Variables =====
const animals = document.querySelectorAll(".animal");     // all the animal cards
const bgMusic = document.getElementById("bg-music");       // background music
const musicBtn = document.getElementById("music-btn");     // play / pause button
const volumeSlider = document.getElementById("volume");    // volume slider
const nowPlaying = document.getElementById("now-playing"); // "now playing" text
const counterText = document.getElementById("counter");    // counter in the footer

let currentSound = null;  // the animal sound that is playing right now
let currentAnimal = null; // the card of the animal that is playing right now
let soundsCounter = 0;    // how many animal sounds were played
let musicStarted = false; // did the background music start already?

// Object with a fun fact for every animal.
// The property name is the animal's key (the same as data-key in the HTML).
const animalFacts = {
    l: "A lion's roar can be heard up to 8 km away!",
    e: "Elephants are the largest land animals on Earth.",
    m: "Monkeys use sounds and faces to talk to each other.",
    p: "Some parrots can learn more than 100 words.",
    t: "No two tigers have the same stripes.",
    s: "Snakes smell with their tongues.",
    f: "Frogs drink water through their skin.",
    g: "Gorillas share about 98% of their DNA with humans."
};


// ===== Functions =====

// Plays the sound of the animal card that was clicked / chosen by key
function playAnimal(animal) {
    // if another animal is still playing - stop it first
    if (currentSound !== null) {
        currentSound.pause();
        currentAnimal.classList.remove("playing");
    }

    // create a new Audio object from the path saved in data-sound
    currentSound = new Audio(animal.dataset.sound);
    currentAnimal = animal;
    currentSound.play().catch(function () {
        // the sound was stopped before it started (another animal was chosen)
    });

    // when the sound ends - remove the highlight
    currentSound.addEventListener("ended", function () {
        animal.classList.remove("playing");
        nowPlaying.textContent = "Choose an animal...";
    });

    highlightAnimal(animal);
    updateCounter();

    // show the animal's name (the text of its <h2>)
    const name = animal.querySelector("h2").textContent;
    nowPlaying.textContent = "Now playing: " + name + "!";
}

// Highlights the card and makes it "jump"
function highlightAnimal(animal) {
    animal.classList.add("playing");

    /* ************************************************************
       NEW ELEMENT (not learned in class): element.animate()
       ------------------------------------------------------------
       animate() is part of the "Web Animations API".
       It runs a CSS animation directly from JavaScript, without
       writing @keyframes in the CSS file.
       It gets two things:
         1. an array of "keyframes" - the steps of the animation
            (here: normal size -> bigger and tilted -> normal size)
         2. options - how long the animation is (duration, in ms)
            and how the speed changes (easing).
       Every time an animal is chosen, its card does a little jump.
       ************************************************************ */
    animal.animate(
        [
            { transform: "scale(1) rotate(0deg)" },
            { transform: "scale(1.12) rotate(-4deg)" },
            { transform: "scale(1) rotate(0deg)" }
        ],
        {
            duration: 450,
            easing: "ease-out"
        }
    );
}

// Shows the fun fact of the animal (mouse is over the card)
function showFact(animal) {
    const fact = animal.querySelector(".fact");
    const key = animal.dataset.key;

    fact.textContent = animalFacts[key]; // read the fact from the object
    fact.classList.add("show");
}

// Hides the fun fact (mouse left the card)
function hideFact(animal) {
    const fact = animal.querySelector(".fact");
    fact.classList.remove("show");
}

// Adds 1 to the counter and shows it on the page
function updateCounter() {
    soundsCounter++;
    counterText.textContent = soundsCounter;
}

// Starts the background music
function startMusic() {
    bgMusic.volume = volumeSlider.value;

    // play() returns a Promise. Browsers block music with sound until
    // the user does something on the page, so if it fails we start
    // the music on the first click or key press instead.
    bgMusic.play().then(function () {
        musicStarted = true;
    }).catch(function () {
        document.addEventListener("click", resumeMusic, { once: true });
        document.addEventListener("keydown", resumeMusic, { once: true });
    });
}

// Used only if the browser blocked the music when the page loaded
function resumeMusic() {
    if (musicStarted === false) {
        bgMusic.play();
        musicStarted = true;
    }
}

// Play / pause button for the background music
function toggleMusic(event) {
    musicStarted = true; // from now on only this button controls the music

    if (bgMusic.paused) {
        bgMusic.play();
        musicBtn.innerHTML = "&#9208; Pause music";
    } else {
        bgMusic.pause();
        musicBtn.innerHTML = "&#9654; Play music";
    }
}


// ===== Events (eventListeners) =====

// 1. Mouse events on every animal - a loop that adds listeners to every card
for (let i = 0; i < animals.length; i++) {
    // click - play the sound
    animals[i].addEventListener("click", function () {
        playAnimal(animals[i]);
    });

    // mouse over the card - show the fun fact
    animals[i].addEventListener("mouseover", function () {
        showFact(animals[i]);
    });

    // mouse left the card - hide the fun fact
    animals[i].addEventListener("mouseout", function () {
        hideFact(animals[i]);
    });
}

// 2. Key press - find the animal whose data-key matches the key
document.addEventListener("keydown", function (event) {
    if (event.repeat) {
        return; // ignore a key that is held down
    }

    const pressedKey = event.key.toLowerCase();

    for (let i = 0; i < animals.length; i++) {
        if (animals[i].dataset.key === pressedKey) {
            playAnimal(animals[i]);
            break; // found it - no need to keep searching
        }
    }
});

// 3. Music button and volume slider
musicBtn.addEventListener("click", toggleMusic);

volumeSlider.addEventListener("input", function () {
    bgMusic.volume = volumeSlider.value;
});

// 4. When the page finishes loading - start the background music
window.addEventListener("load", startMusic);