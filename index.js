import { DATA, NOTE, RESULTS } from "./data.js";


function add_note() {
    const note = document.querySelector("#section-0 .note");
    note.innerHTML = "";

    NOTE.forEach(content => {
        const li = document.createElement("li");
        li.innerHTML = content;
        note.appendChild(li);
    });
}


function add_toc(parent, id, title) {
    const li = document.createElement("li");
    li.innerHTML = `<a href='#section-${id}'>${title}</a>`;
    parent.appendChild(li);
}


function createResultsSection(results, parent) {
    // Container
    const container = document.createElement("div");

    // Toggle button
    const button = document.createElement("button");
    button.className = "toggle-btn";
    button.textContent = "Show legend";
    container.appendChild(button);

    // Explanation box
    const explanation = document.createElement("div");
    explanation.className = "results-explanation";
    explanation.style.display = "none";

    // Title paragraph
    const title = document.createElement("p");
    title.innerHTML = "<b>Explanation of labels:</b>";
    explanation.appendChild(title);

    // List
    const ul = document.createElement("ul");

    results.forEach(r => {
        const li = document.createElement("li");
        li.innerHTML = `<b>${r.title}</b>: ${r.description}`;
        ul.appendChild(li);
    });

    explanation.appendChild(ul);
    container.appendChild(explanation);

    // Toggle behavior
    button.addEventListener("click", () => {
        const hidden = explanation.style.display === "none";
        explanation.style.display = hidden ? "block" : "none";
        button.textContent = hidden ? "Hide legend" : "Show legend";
    });

    parent.appendChild(container);
}


function addResults() {
    const section0 = document.getElementById("section-0");

    // Add Results title if not already present
    const h4 = document.createElement("h4");
    h4.textContent = "Legend:";
    section0.appendChild(h4);

    // Inject results dynamically
    createResultsSection(RESULTS, section0);
}


function createDropdown({ id, placeholder }) {
    const select = document.createElement("select");
    select.id = id;

    const defaultOption = document.createElement("option");
    defaultOption.textContent = placeholder;
    defaultOption.disabled = true;
    defaultOption.selected = true;

    select.appendChild(defaultOption);

    return select;
}


function populateDropdown(select, items, getValue, getLabel) {
    select.length = 1; // keep placeholder

    items.forEach(item => {
        if (!item.hide) {
            const opt = document.createElement("option");
            opt.value = getValue(item);
            opt.textContent = getLabel(item);
            select.appendChild(opt);
        }
    });

    select.selectedIndex = 0;
}


function add_section(data) {
    const section = document.createElement("div");
    section.id = "section-" + data.id;
    section.className = "section";

    const previous = document.getElementById("section-" + (data.id - 1));

    const h2 = document.createElement("h2");
    h2.innerHTML = data.title;
    section.appendChild(h2);

    if (data.description) {
        const DESC = document.createElement("ul");

        data.description.forEach(content => {
            const li = document.createElement("li");
            li.innerHTML = content;
            DESC.appendChild(li);
        });

        section.appendChild(DESC);
    }

    // --- Création du dropdown audio uniquement ---
    const dropdownContainer = document.createElement("div");
    dropdownContainer.className = "dropdown-container";

    let currentAudio = null;

    const selectAudio = createDropdown({
        id: `dropdown-audio-${data.id}`,
        placeholder: "-- Select an audio --"
    });

    dropdownContainer.appendChild(selectAudio);
    section.appendChild(dropdownContainer);

    populateDropdown(
        selectAudio,
        data.content,
        d => d.id,
        d => `${d.id} [${d.gender}]`
    );

    // Si data.features === true, on affiche les features avec "f"
    // Si data.features === false, on affiche les bitrates avec "kbps"
    const isFeatureMode = data.features === true;
    const selectUnit = isFeatureMode ? "f" : "kbps";

    // Conteneur pour afficher les audios
    const displayDiv = document.createElement("div");
    displayDiv.className = "audio-display";
    section.appendChild(displayDiv);

    function render() {
        if (!currentAudio) return;

        displayDiv.innerHTML = "";

        const h3 = document.createElement("h3");
        h3.textContent = `${currentAudio.id} [${currentAudio.gender}]`;
        displayDiv.appendChild(h3);

        if (currentAudio.transcription) {
            const p = document.createElement("p");
            p.innerHTML = `<b>Transcription:</b> ${currentAudio.transcription}`;
            displayDiv.appendChild(p);
        }

        const playlist = document.createElement("div");
        playlist.className = "playlist";

        /* -------- Original -------- */
        const originalDiv = document.createElement("div");
        originalDiv.className = "labeled-audio labeled-audio2";
        originalDiv.innerHTML = `
            <p class="text text2">Original</p>
            <audio preload="metadata" controls>
                <source src="${currentAudio.path}">
            </audio>
        `;
        playlist.appendChild(originalDiv);

        /* -------- Tous les débits / features -------- */
        currentAudio.content.forEach(featureBlock => {
            if (!featureBlock.hide && featureBlock.content) {
                featureBlock.content.forEach(item => {
                    if (!item.hide) {
                        const div = document.createElement("div");
                        div.className = "labeled-audio labeled-audio2";

                        div.innerHTML = `
                            <p class="text text2">
                                ${item.title}
                            </p>
                            <audio preload="metadata" controls>
                                <source src="${item.path}">
                            </audio>
                        `;

                        playlist.appendChild(div);
                    }
                });
            }
        });

        displayDiv.appendChild(playlist);
    }

    // Quand on sélectionne un audio, on affiche directement tous les fichiers
    selectAudio.addEventListener("change", e => {
        currentAudio = data.content.find(d => d.id === e.target.value);
        displayDiv.innerHTML = "";
        render();
    });

    const hr = document.createElement("hr");
    previous.after(hr);
    hr.after(section);
}


function clear_sections() {
    const targetSection = document.getElementById("section-0");

    if (targetSection) {
        let current = targetSection.nextElementSibling;

        while (current) {
            const next = current.nextElementSibling;

            if (current.id && current.id.toLowerCase().includes("section")) {
                current.remove();
            }

            current = next;
        }
    }
}


function create_content() {
    add_note();
    addResults();

    const toc = document.querySelector("#section-0 .toc");
    toc.innerHTML = "";

    const hrs = document.querySelectorAll("hr");
    hrs.forEach(hr => {
        hr.remove();
    });

    const divs = document.querySelectorAll(".labeled-audio");
    divs.forEach(div => {
        div.remove();
    });

    clear_sections();

    DATA.forEach((d, pos) => {
        d.id = pos + 1;

        if (!d.hide) {
            add_toc(toc, d.id, d.title);
            add_section(d);
        }
    });
}


document.addEventListener("DOMContentLoaded", function () {
    create_content();
});
