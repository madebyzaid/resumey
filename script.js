// Which fields each repeatable section has
const fields = {
  education: ["school", "degree", "year"],
  projects: ["title", "description"],
  experience: ["role", "company", "duration", "description"],
};

// Load saved data (or start fresh)
const defaults = {
  name: "", email: "", phone: "", summary: "", skills: "",
  education: [], projects: [], experience: [],
  template: "classic", color: "#2563eb", font: "Arial, sans-serif",
};
let data = { ...defaults, ...JSON.parse(localStorage.getItem("resume") || "{}") };

// Escape text so typed HTML can't break the preview
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- simple fields (name, email, template, color...) ----------
["name", "email", "phone", "summary", "skills", "template", "color", "font"].forEach((id) => {
  const el = document.getElementById(id);
  el.value = data[id];
  el.addEventListener("input", () => {
    data[id] = el.value;
    update();
  });
});

// ---------- repeatable sections (add / remove entries) ----------
function renderEntries(section) {
  const box = document.getElementById(section);
  box.innerHTML = "";

  data[section].forEach((entry, i) => {
    const div = document.createElement("div");
    div.className = "entry";

    fields[section].forEach((f) => {
      const input = document.createElement(f === "description" ? "textarea" : "input");
      input.placeholder = f;
      input.value = entry[f];
      input.addEventListener("input", () => {
        entry[f] = input.value;
        update();
      });
      div.appendChild(input);
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.onclick = () => {
      data[section].splice(i, 1);
      renderEntries(section);
      update();
    };
    div.appendChild(remove);

    box.appendChild(div);
  });
}

document.querySelectorAll("[data-add]").forEach((btn) => {
  btn.onclick = () => {
    const section = btn.dataset.add;
    const entry = {};
    fields[section].forEach((f) => (entry[f] = ""));
    data[section].push(entry);
    renderEntries(section);
    update();
  };
});

// ---------- live preview + save ----------
function update() {
  const preview = document.getElementById("preview");
  preview.className = data.template;                       // classic / modern
  preview.style.setProperty("--accent", data.color);
  preview.style.fontFamily = data.font;

  const skills = data.skills.split(",").map((s) => s.trim()).filter(Boolean);

  preview.innerHTML = `
    <header>
      <h1>${esc(data.name) || "Your Name"}</h1>
      <p>${[data.email, data.phone].filter(Boolean).map(esc).join(" | ")}</p>
    </header>

    ${data.summary ? `<h2>Summary</h2><p>${esc(data.summary)}</p>` : ""}

    ${skills.length ? `<h2>Skills</h2>${skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}` : ""}

    ${data.experience.length ? `<h2>Experience</h2>` + data.experience.map((e) => `
      <div><b>${esc(e.role)}</b>, ${esc(e.company)}
      <span class="date">${esc(e.duration)}</span>
      <p>${esc(e.description)}</p></div>`).join("") : ""}

    ${data.projects.length ? `<h2>Projects</h2>` + data.projects.map((p) => `
      <div><b>${esc(p.title)}</b><p>${esc(p.description)}</p></div>`).join("") : ""}

    ${data.education.length ? `<h2>Education</h2>` + data.education.map((e) => `
      <div><b>${esc(e.school)}</b>, ${esc(e.degree)}
      <span class="date">${esc(e.year)}</span></div>`).join("") : ""}
  `;

  localStorage.setItem("resume", JSON.stringify(data));    // save to LocalStorage
}

// ---------- start ----------
Object.keys(fields).forEach(renderEntries);
update();
