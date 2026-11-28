// Change this URL after deploying the FastAPI backend.
const API_URL = "https://wizpersona-api.onrender.com/predict";

const form = document.getElementById("prediction-form");
const submitButton = document.getElementById("submit-button");
const buttonLabel = submitButton.querySelector(".button-label");
const formError = document.getElementById("form-error");
const resultSection = document.getElementById("result-section");
const resultCard = document.getElementById("result-card");
const resultCrest = document.getElementById("result-crest");
const animalPhoto = document.getElementById("animal-photo");
const predictedHouse = document.getElementById("predicted-house");
const resultMessage = document.getElementById("result-message");
const houseProfessor = document.getElementById("house-professor");

// The API returns the house name. This map chooses the matching artwork and professor.
const houseDetails = {
  gryffindor: {
    name: "Gryffindor",
    professor: "Head of House: Professor Minerva McGonagall",
    crestClass: "crest-gryffindor",
    animalClass: "animal-lion",
    animalName: "Lion",
    accentClass: "result-gryffindor"
  },
  slytherin: {
    name: "Slytherin",
    professor: "Head of House: Professor Severus Snape",
    crestClass: "crest-slytherin",
    animalClass: "animal-snake",
    animalName: "Serpent",
    accentClass: "result-slytherin"
  },
  ravenclaw: {
    name: "Ravenclaw",
    professor: "Head of House: Professor Filius Flitwick",
    crestClass: "crest-ravenclaw",
    animalClass: "animal-eagle",
    animalName: "Eagle",
    accentClass: "result-ravenclaw"
  },
  hufflepuff: {
    name: "Hufflepuff",
    professor: "Head of House: Professor Pomona Sprout",
    crestClass: "crest-hufflepuff",
    animalClass: "animal-badger",
    animalName: "Badger",
    accentClass: "result-hufflepuff"
  }
};

// Keep the number shown beside each slider in sync with its current value.
document.querySelectorAll(".rating-slider").forEach((slider) => {
  const output = document.getElementById(`${slider.id}-value`);
  output.value = slider.value;
  output.textContent = slider.value;

  slider.addEventListener("input", () => {
    output.value = slider.value;
    output.textContent = slider.value;
  });
});

function buildPayload() {
  const data = new FormData(form);

  // Keep these keys identical to the Pydantic UserInput model in main.py.
  return {
    Courage: Number(data.get("Courage")),
    Ambition: Number(data.get("Ambition")),
    Intelligence: Number(data.get("Intelligence")),
    Loyalty: Number(data.get("Loyalty")),
    DADA_Skill: Number(data.get("DADA_Skill")),
    Potions_Skill: Number(data.get("Potions_Skill")),
    Charms_Skill: Number(data.get("Charms_Skill")),
    Herbology_Skill: Number(data.get("Herbology_Skill")),
    Favorite_Spell: data.get("Favorite_Spell"),
    Favorite_Muggle_Subject: data.get("Favorite_Muggle_Subject")
  };
}

function showPrediction(apiResult) {
  const normalizedHouse = String(apiResult.predicted_house || "").trim().toLowerCase();
  const house = houseDetails[normalizedHouse];

  if (!house) {
    throw new Error("The API returned an unrecognised house name. Check the label encoder output.");
  }

  predictedHouse.textContent = house.name;
  resultMessage.textContent = apiResult.message || `Congratulations! You belong to ${house.name}!`;
  houseProfessor.textContent = house.professor;

  // Clear the previous prediction's house-specific classes before applying the new ones.
  resultCrest.className = `result-crest crest-sprite ${house.crestClass}`;
  animalPhoto.className = `animal-photo animal-sprite ${house.animalClass}`;
  animalPhoto.setAttribute("aria-label", `${house.animalName}, the ${house.name} house animal`);
  resultCard.className = `result-card ${house.accentClass}`;

  resultSection.hidden = false;
  resultSection.scrollIntoView({ behavior: "smooth", block: "center" });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";
  resultSection.hidden = true;

  if (!form.reportValidity()) return;

  submitButton.disabled = true;
  buttonLabel.textContent = "Consulting the Sorting Hat...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload())
    });

    const responseData = await response.json().catch(() => ({}));

    if (!response.ok) {
      let detail = responseData.detail || `Prediction request failed (${response.status}).`;
      if (Array.isArray(detail)) {
        detail = detail.map((item) => item.msg || "Invalid input").join("; ");
      }
      throw new Error(detail);
    }

    showPrediction(responseData);
  } catch (error) {
    console.error("WizPersona prediction error:", error);
    if (error instanceof TypeError) {
      formError.textContent = "Could not connect to the prediction API. Make sure FastAPI is running and the CORS origin is correct.";
    } else {
      formError.textContent = error.message || "Something went wrong. Please try again.";
    }
  } finally {
    submitButton.disabled = false;
    buttonLabel.textContent = "Discover my house";
  }
});

document.getElementById("try-again-button").addEventListener("click", () => {
  resultSection.hidden = true;
  document.getElementById("sorting").scrollIntoView({ behavior: "smooth" });
});
