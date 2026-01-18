const form = document.getElementById("form");
const idEl = document.getElementById("id");
const titleEl = document.getElementById("title");
const bodyEl = document.getElementById("body");
const authorEl = document.getElementById("author");

const msg = document.getElementById("msg");
const list = document.getElementById("list");
const empty = document.getElementById("empty");

const refreshBtn = document.getElementById("refreshBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");

let posts = [];

function setMsg(text){ msg.textContent = text || ""; }

async function fetchJSON(url, options) {
  const r = await fetch(url, options);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || data.message || "Request failed");
  return data;
}

function escapeHTML(s){
  return String(s ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;");
}

function resetForm(){
  idEl.value = "";
  titleEl.value = "";
  bodyEl.value = "";
  authorEl.value = "";
  formTitle.textContent = "Create post";
  saveBtn.textContent = "Save";
  setMsg("");
}

function render(){
  list.innerHTML = "";
  empty.classList.toggle("hidden", posts.length !== 0);

  posts.forEach(p => {
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `
      <h3>${escapeHTML(p.title)}</h3>
      <div class="meta">
        Author: ${escapeHTML(p.author || "Anonymous")} •
        Created: ${p.createdAt ? new Date(p.createdAt).toLocaleString() : "N/A"}
      </div>
      <div class="body">${escapeHTML(p.body)}</div>
      <div class="actions">
        <button class="btn ghost small" data-edit="${p._id}">Edit</button>
        <button class="btn ghost small" data-del="${p._id}">Delete</button>
      </div>
    `;
    list.appendChild(div);
  });
}

async function load(){
  try{
    setMsg("Loading...");
    posts = await fetchJSON("/blogs");
    if (!Array.isArray(posts)) posts = [];
    render();
    setMsg("");
  }catch(e){
    setMsg("Error: " + e.message);
    posts = [];
    render();
  }
}

refreshBtn.addEventListener("click", load);
cancelBtn.addEventListener("click", resetForm);

list.addEventListener("click", async (e) => {
  const editId = e.target.dataset.edit;
  const delId = e.target.dataset.del;

  if (editId){
    const p = posts.find(x => x._id === editId);
    if (!p) return;
    idEl.value = p._id;
    titleEl.value = p.title || "";
    bodyEl.value = p.body || "";
    authorEl.value = (p.author && p.author !== "Anonymous") ? p.author : "";
    formTitle.textContent = "Edit post";
    saveBtn.textContent = "Update";
    setMsg("Editing mode...");
  }

  if (delId){
    const ok = confirm("Delete this post?");
    if (!ok) return;
    try{
      setMsg("Deleting...");
      await fetchJSON(`/blogs/${encodeURIComponent(delId)}`, { method:"DELETE" });
      await load();
      resetForm();
    }catch(err){
      setMsg("Error: " + err.message);
    }
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = titleEl.value.trim();
  const body = bodyEl.value.trim();
  const author = authorEl.value.trim();
  const id = idEl.value.trim();

  if (!title || !body){
    setMsg("Title and Body are required.");
    return;
  }

  const payload = { title, body };
  if (author) payload.author = author;

  try{
    setMsg(id ? "Updating..." : "Creating...");

    if (!id){
      await fetchJSON("/blogs", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(payload)
      });
    } else {
      await fetchJSON(`/blogs/${encodeURIComponent(id)}`, {
        method:"PUT",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(payload)
      });
    }

    resetForm();
    await load();
  }catch(err){
    setMsg("Error: " + err.message);
  }
});

load();