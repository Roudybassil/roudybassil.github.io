/* =============================================================
   STUDENTS DATA LAYER  —  shared by all pages
   ============================================================= */

const STUDENTS_KEY  = "usek_students_v1";
const ACTIVE_KEY    = "usek_active_student";

/* ── Default student: Roudy Bassil ────────────────────────── */
function defaultStudents() {
  return [
    {
      id: "roudy-bassil",
      name: "Roudy Bassil",
      major: "Business Computing",
      university: "USEK",
      email: "roudy.bassil@net.usek.edu.lb",
      phone: "",
      location: "Lebanon",
      linkedin: "https://www.linkedin.com/in/roudybassil",
      bio: "A motivated Business Computing student at USEK with a strong interest in the intersection of technology and business. Passionate about web development, information systems, and digital transformation.",
      education: [
        { degree: "Bachelor of Science in Business Computing", school: "Holy Spirit University of Kaslik (USEK) · Jounieh, Lebanon", year: "2023 – Present", note: "Faculty of Business and Commercial Sciences" },
        { degree: "Lebanese Baccalaureate", school: "Lebanon", year: "2022 – 2023", note: "" }
      ],
      experience: [
        { title: "Web Development Project — USEK Course Work", org: "Business Computing Program · USEK", year: "2025", desc: "Designed and developed a multi-page personal website using HTML5, CSS3, and JavaScript." }
      ],
      projects: [
        { title: "Personal Portfolio Website", year: "2025", desc: "Built a complete 4-page static website with a unified CSS design system, responsive navigation, an HTML table-based schedule, and JavaScript form validation." }
      ],
      skills: {
        technical: ["HTML5","CSS3","JavaScript","Microsoft Office","Excel","SQL Basics","Git"],
        business:  ["Business Analysis","Information Systems","Project Management","Data Analysis","ERP Basics"],
        languages: ["Arabic (Native)","English (Fluent)","French (Proficient)"]
      },
      schedule: buildRoudySchedule()
    }
  ];
}

function buildRoudySchedule() {
  const g = blankGrid();
  g[3][1] = { code:"Fin315", name:"Financial Analysis",   room:"" };
  g[3][3] = { code:"Fin315", name:"Financial Analysis",   room:"" };
  g[4][1] = { code:"Csc350", name:"Web Programming",      room:"" };
  g[4][3] = { code:"Csc350", name:"Web Programming",      room:"" };
  g[5][1] = { code:"Fin310", name:"Financial Management", room:"" };
  g[5][3] = { code:"Fin310", name:"Financial Management", room:"" };
  g[6][1] = { code:"Drt223", name:"Business Law",         room:"" };
  g[6][3] = { code:"Drt223", name:"Business Law",         room:"" };
  return g;
}

/* ── Schedule helpers ─────────────────────────────────────── */
const TIME_SLOTS = [
  "08:00–09:15","09:30–10:45","11:00–12:15",
  "12:30–13:45","14:00–15:15","15:30–16:45","17:00–18:15"
];
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday"];

function blankGrid() {
  return TIME_SLOTS.map(() => Array(5).fill(null));
}

/* ── Storage ──────────────────────────────────────────────── */
function loadStudents() {
  try {
    const raw = localStorage.getItem(STUDENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  const def = defaultStudents();
  saveStudents(def);
  return def;
}

function saveStudents(list) {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(list));
}

function getActiveId() {
  return localStorage.getItem(ACTIVE_KEY) || "roudy-bassil";
}

function setActiveId(id) {
  localStorage.setItem(ACTIVE_KEY, id);
}

function getActiveStudent(list) {
  const id = getActiveId();
  return list.find(s => s.id === id) || list[0];
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"") + "-" + Date.now();
}

function initials(name) {
  return name.split(" ").map(w=>w[0]||"").join("").slice(0,2).toUpperCase();
}

/* ── Inject shared nav with student switcher ─────────────── */
function injectNav(activePage) {
  const students = loadStudents();
  const active   = getActiveStudent(students);

  const pageMap = { home:"index.html", cv:"cv.html", schedule:"schedule.html", contact:"contact.html" };

  const switcher = `
    <div class="student-switcher" id="switcherWrap">
      <button class="switcher-btn" onclick="toggleSwitcher(event)">
        <span class="sw-avatar">${initials(active.name)}</span>
        <span class="sw-name">${escH(active.name)}</span>
        <span class="sw-arrow">▾</span>
      </button>
      <div class="switcher-dropdown" id="switcherDropdown">
        <div class="sw-list" id="swList"></div>
        <div class="sw-footer">
          <button class="sw-add-btn" onclick="openAddStudent()">＋ Add Student</button>
        </div>
      </div>
    </div>`;

  const navHtml = `
    <nav>
      <span class="logo">StudentPortal</span>
      <ul>
        <li><a href="index.html"    ${activePage==="home"    ?"class='active'":""}>Home</a></li>
        <li><a href="cv.html"       ${activePage==="cv"      ?"class='active'":""}>CV</a></li>
        <li><a href="schedule.html" ${activePage==="schedule"?"class='active'":""}>Schedule</a></li>
        <li><a href="contact.html"  ${activePage==="contact" ?"class='active'":""}>Contact</a></li>
      </ul>
      ${switcher}
    </nav>`;

  document.body.insertAdjacentHTML("afterbegin", navHtml);
  renderSwitcherList(students, active.id);

  // close dropdown on outside click
  document.addEventListener("click", e => {
    const wrap = document.getElementById("switcherWrap");
    if (wrap && !wrap.contains(e.target))
      document.getElementById("switcherDropdown").classList.remove("open");
  });
}

function renderSwitcherList(students, activeId) {
  const list = document.getElementById("swList");
  if (!list) return;
  list.innerHTML = students.map(s => `
    <div class="sw-item ${s.id===activeId?"sw-active":""}" onclick="switchStudent('${s.id}')">
      <span class="sw-item-avatar">${initials(s.name)}</span>
      <div class="sw-item-info">
        <strong>${escH(s.name)}</strong>
        <small>${escH(s.major)} · ${escH(s.university)}</small>
      </div>
      ${s.id!=="roudy-bassil" ? `<button class="sw-del" title="Delete student" onclick="deleteStudent(event,'${s.id}')">✕</button>` : ""}
    </div>`).join("");
}

function toggleSwitcher(e) {
  e.stopPropagation();
  document.getElementById("switcherDropdown").classList.toggle("open");
}

function switchStudent(id) {
  setActiveId(id);
  location.reload();
}

function deleteStudent(e, id) {
  e.stopPropagation();
  if (!confirm("Delete this student profile?")) return;
  let list = loadStudents();
  list = list.filter(s => s.id !== id);
  saveStudents(list);
  if (getActiveId() === id) setActiveId(list[0]?.id || "roudy-bassil");
  location.reload();
}

/* ── Add Student Modal ────────────────────────────────────── */
function openAddStudent() {
  document.getElementById("switcherDropdown").classList.remove("open");
  document.getElementById("addStudentModal").classList.add("open");
  document.getElementById("asName").focus();
}
function closeAddStudent() {
  document.getElementById("addStudentModal").classList.remove("open");
  ["asName","asMajor","asUniversity","asEmail","asPhone","asLocation","asLinkedin","asBio"]
    .forEach(id => { const el=document.getElementById(id); if(el) el.value=""; });
}
function saveNewStudent() {
  const name = document.getElementById("asName").value.trim();
  if (!name) { alert("Please enter a student name."); return; }
  const major      = document.getElementById("asMajor").value.trim()      || "Undeclared";
  const university = document.getElementById("asUniversity").value.trim() || "USEK";
  const email      = document.getElementById("asEmail").value.trim()      || "";
  const phone      = document.getElementById("asPhone").value.trim()      || "";
  const location   = document.getElementById("asLocation").value.trim()   || "Lebanon";
  const linkedin   = document.getElementById("asLinkedin").value.trim()   || "";
  const bio        = document.getElementById("asBio").value.trim()        || `${name} is a ${major} student at ${university}.`;

  const newStudent = {
    id: slugify(name),
    name, major, university, email, phone, location,
    linkedin: linkedin.startsWith("http") ? linkedin : (linkedin ? "https://"+linkedin : ""),
    bio,
    education:  [{ degree: `Bachelor in ${major}`, school: university, year: "Present", note: "" }],
    experience: [{ title: "Add Experience", org: "", year: "", desc: "Click Edit on CV page to add experience." }],
    projects:   [{ title: "Add Project",    year: "", desc: "Click Edit on CV page to add a project." }],
    skills:     { technical: [], business: [], languages: ["Arabic (Native)", "English (Fluent)"] },
    schedule:   blankGrid()
  };

  const list = loadStudents();
  list.push(newStudent);
  saveStudents(list);
  setActiveId(newStudent.id);
  closeAddStudent();
  location.reload();
}

/* ── Utility ──────────────────────────────────────────────── */
function escH(str) {
  return String(str||"")
    .replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}