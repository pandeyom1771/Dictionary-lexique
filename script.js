// ================================
// DOM REFERENCES
// ================================
// Clear, explicit references to key UI elements.
// This avoids repeated DOM queries and keeps intent obvious.

const input = document.getElementById("wordInput");
const button = document.getElementById("searchBtn");
const result = document.getElementById("result");


// ================================
// EVENT LISTENERS
// ================================

// Primary trigger: user clicks the Search button
button.addEventListener("click", searchWord);

// Secondary trigger: user presses Enter inside the input field
// This improves UX and avoids forcing mouse interaction.
input.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    searchWord();
  }
});


// ================================
// CORE FUNCTION: SEARCH WORD
// ================================
// Raison d’être:
// - Validate input
// - Fetch data from the Dictionary API
// - Delegate rendering to displayResult()
// - Handle failure cases gracefully (sans crash)

function searchWord() {
  const word = input.value.trim();

  // Guard clause: prevent naïve or empty API calls
  if (word === "") {
    alert("Please enter a word");
    return;
  }

  // Reset UI state before making a new request
  result.classList.add("hidden");
  result.innerHTML = "";

  // API call to Free Dictionary API
  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then((response) => {
      // Non-200 responses are treated as logical errors
      if (!response.ok) {
        throw new Error("Word not found");
      }
      return response.json();
    })
    .then((data) => {
      // Successful response → render content
      displayResult(data);
    })
    .catch(() => {
      // Failure case: invalid word, network issue, or API limitation
      result.innerHTML =
        `<p class="error">Word not found. Please try another word.</p>`;
      result.classList.remove("hidden");
    });
}


// ================================
// UI RENDER FUNCTION
// ================================
// Responsibility:
// - Extract required fields from API response
// - Apply safe fallbacks where data is absent
// - Update DOM dynamically (no page reload)

function displayResult(data) {
  // API returns an array; first entry is sufficient for this project
  const entry = data[0];
  const meaning = entry.meanings[0];
  const definition = meaning.definitions[0];

  // Defensive fallbacks — API data is not always exhaustive
  const example = definition.example || "Example not available";
  const phonetic = entry.phonetic || "Not available";

  // Optional chaining avoids runtime errors if audio is missing
  const audio = entry.phonetics.find(p => p.audio)?.audio;

  // Core content rendering
  result.innerHTML = `
    <div class="word">${entry.word}</div>
    <div class="part">${meaning.partOfSpeech}</div>
    <p><strong>Meaning:</strong> ${definition.definition}</p>
    <p><strong>Example:</strong> ${example}</p>
    <p><strong>Phonetic:</strong> ${phonetic}</p>
  `;

  // Audio pronunciation is conditionally rendered — jamais forced
  if (audio) {
    result.innerHTML += `
      <button 
        class="audio-btn"
        onclick="new Audio('${audio}').play()">
        🔊 Play Audio
      </button>
    `;
  }

  // Reveal the result section once content is ready
  result.classList.remove("hidden");
}