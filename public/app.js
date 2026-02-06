// same-origin: сайт и API на одном порту (3000 или 3001)
const tokenKey = "token";

const el = (id) => document.getElementById(id);

function setToken(t){ localStorage.setItem(tokenKey, t); }
function getToken(){ return localStorage.getItem(tokenKey); }
function clearToken(){ localStorage.removeItem(tokenKey); }

function toast(where, msg, type="ok"){
  const t = el(where);
  t.className = "toast " + (type === "ok" ? "ok" : "err");
  t.textContent = msg;
  t.style.display = "block";
}

async function api(path, {method="GET", body, auth=false} = {}){
  const headers = {"Content-Type":"application/json"};
  if(auth && getToken()) headers["Authorization"] = "Bearer " + getToken();

  const res = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();

  if(!res.ok){
    const msg = (data && data.error) ? data.error : (typeof data === "string" ? data : "Request failed");
    throw new Error(msg);
  }
  return data;
}

function escapeHtml(s){
  return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}

function showAuth(mode){ // "login" | "register"
  el("authView").style.display = "block";
  el("tasksView").style.display = "none";
  el("navLogout").style.display = "none";

  if(mode === "login"){
    el("authTitle").textContent = "🔑 Login";
    el("authHint").textContent = "Войди, чтобы управлять задачами.";
    el("authSubmit").textContent = "Login";
    el("switchAuth").textContent = "Нет аккаунта? Register";
    el("authForm").dataset.mode = "login";
  }else{
    el("authTitle").textContent = "👤 Register";
    el("authHint").textContent = "Создаёт пользователя → появится в MongoDB.";
    el("authSubmit").textContent = "Register";
    el("switchAuth").textContent = "Уже есть аккаунт? Login";
    el("authForm").dataset.mode = "register";
  }
}

async function showTasks(){
  el("authView").style.display = "none";
  el("tasksView").style.display = "grid";
  el("navLogout").style.display = "inline-flex";

  try{
    const me = await api("/auth/me", {auth:true});
    el("me").textContent = `Logged in as: ${me.username} (${me.role})`;
  }catch{
    clearToken();
    el("me").textContent = "Not logged in";
    showAuth("login");
    return;
  }

  await loadTasks();
}

function taskCard(t){
  const id = t._id || t.id;
  const status = t.status || "pending";
  return `
    <div class="item" data-id="${id}">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;">
        <p class="itemTitle">${escapeHtml(t.title || "")}</p>
        <span class="badge">${escapeHtml(status)}</span>
      </div>
      <div class="small">${escapeHtml(t.description || "")}</div>
      <div class="actions">
        <button class="btn" data-act="toggle">${status === "completed" ? "Mark pending" : "Mark completed"}</button>
        <button class="btn" data-act="edit">Edit</button>
        <button class="btn" data-act="delete">Delete</button>
      </div>
      <div class="note">ID: ${escapeHtml(id)}</div>
    </div>
  `;
}

async function loadTasks(){
  const list = el("taskList");
  const data = await api("/tasks", {auth:true});
  const tasks = Array.isArray(data) ? data : (data.tasks || []);
  list.innerHTML = tasks.length ? tasks.map(taskCard).join("") : `<div class="small">No tasks yet.</div>`;
}

function bindNav(){
  el("navHome").onclick = () => { getToken() ? showTasks() : showAuth("login"); };
  el("navLogin").onclick = () => showAuth("login");
  el("navRegister").onclick = () => showAuth("register");
  el("navTasks").onclick = () => { getToken() ? showTasks() : showAuth("login"); };

  el("navLogout").onclick = () => {
    clearToken();
    el("me").textContent = "Not logged in";
    showAuth("login");
  };
}

async function main(){
  bindNav();

  // auth submit
  el("authForm").addEventListener("submit", async (e)=>{
    e.preventDefault();
    const mode = e.target.dataset.mode || "login";
    const username = el("username").value.trim();
    const password = el("password").value;

    try{
      if(mode === "register"){
        await api("/auth/register", {method:"POST", body:{username, password}});
        toast("toast", "✅ Registered! Now login.", "ok");
        showAuth("login");
      }else{
        const data = await api("/auth/login", {method:"POST", body:{username, password}});
        if(!data.token) throw new Error("No token returned");
        setToken(data.token);
        toast("toast", "✅ Logged in!", "ok");
        await showTasks();
      }
    }catch(err){
      toast("toast", "❌ " + err.message, "err");
    }
  });

  el("switchAuth").onclick = () => {
    const mode = el("authForm").dataset.mode || "login";
    showAuth(mode === "login" ? "register" : "login");
  };

  // create task
  el("createForm").addEventListener("submit", async (e)=>{
    e.preventDefault();
    const title = el("title").value.trim();
    const description = el("description").value.trim();

    try{
      await api("/tasks", {method:"POST", auth:true, body:{title, description}});
      el("title").value = "";
      el("description").value = "";
      await loadTasks();
      toast("toast2", "✅ Task created (check MongoDB)", "ok");
    }catch(err){
      toast("toast2", "❌ " + err.message, "err");
    }
  });

  el("refreshBtn").onclick = async () => {
    try{
      await loadTasks();
      toast("toast2", "✅ Refreshed", "ok");
    }catch(err){
      toast("toast2", "❌ " + err.message, "err");
    }
  };

  // search by id
  el("searchId").addEventListener("keydown", async (e)=>{
    if(e.key !== "Enter") return;
    e.preventDefault();
    const id = el("searchId").value.trim();
    if(!id) return;

    try{
      const t = await api(`/tasks/${id}`, {auth:true});
      el("taskList").innerHTML = taskCard(t);
      toast("toast2", "✅ Found task by ID", "ok");
    }catch(err){
      toast("toast2", "❌ " + err.message, "err");
    }
  });

  // card actions
  el("taskList").addEventListener("click", async (e)=>{
    const btn = e.target.closest("button[data-act]");
    if(!btn) return;
    const card = e.target.closest(".item");
    const id = card?.dataset?.id;
    const act = btn.dataset.act;

    try{
      if(act === "delete"){
        await api(`/tasks/${id}`, {method:"DELETE", auth:true});
        await loadTasks();
        toast("toast2", "✅ Deleted", "ok");
      }

      if(act === "toggle"){
        const current = card.querySelector(".badge")?.textContent?.trim() || "pending";
        const next = current === "completed" ? "pending" : "completed";
        await api(`/tasks/${id}`, {method:"PATCH", auth:true, body:{status: next}});
        await loadTasks();
        toast("toast2", `✅ Status -> ${next}`, "ok");
      }

      if(act === "edit"){
        const newTitle = prompt("New title:", card.querySelector(".itemTitle")?.textContent || "");
        if(newTitle === null) return;
        const newDesc = prompt("New description:", card.querySelector(".small")?.textContent || "");
        if(newDesc === null) return;

        await api(`/tasks/${id}`, {method:"PATCH", auth:true, body:{title:newTitle, description:newDesc}});
        await loadTasks();
        toast("toast2", "✅ Updated", "ok");
      }
    }catch(err){
      toast("toast2", "❌ " + err.message, "err");
    }
  });

  // старт
  if(getToken()){
    await showTasks();
  }else{
    showAuth("login");
  }
}

document.addEventListener("DOMContentLoaded", main);
