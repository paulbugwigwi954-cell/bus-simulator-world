import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

// Soma link ya barua pepe kabla Supabase haijaifuta kwenye URL
const h = new URLSearchParams(location.hash.slice(1));
export const recovery = h.get("type") === "recovery";
export const linkError = h.get("error_code");
const ok = !SUPABASE_URL.includes("YOUR-PROJECT");
const db = ok ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
export { db };
window.sb = db;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

window.submitScore = async function (r) {
  const box = r.box || document.getElementById("lb");
  if (!box) return;
  if (!db) { box.innerHTML = "<p>Leaderboard haijawashwa (weka config.js).</p>"; return; }
  if (!navigator.onLine) { box.innerHTML = "<p>Uko bila mtandao: alama haikutumwa.</p>"; return; }
  box.innerHTML = "<p>Inahifadhi alama...</p>";
  const route = r.route || "dar-dodoma";
  let name = "Dereva";
  try { name = (localStorage.getItem("nm") || "Dereva").trim().slice(0, 20) || "Dereva"; } catch (e) {}
  const ins = await db.from("scores").insert({ name, route, money: r.money, crashes: r.crashes, secs: r.secs, stars: r.stars });
  const { data, error } = await db.from("scores").select("name,money,stars,crashes").eq("route", route).order("money", { ascending: false }).limit(10);
  if (error || !data) { box.innerHTML = "<p>Imeshindwa kupakia leaderboard.</p>"; return; }
  box.innerHTML = "<p><b>Madereva bora: " + esc(r.rname || route) + "</b>" + (ins.error ? " (alama yako haikuhifadhiwa)" : "") + "</p><ol style='text-align:left;font-size:14px'>" +
    data.map(x => `<li>${esc(x.name)}: ${esc(r.cur || "")} ${x.money.toLocaleString("en-US")} · ${"★".repeat(x.stars)}</li>`).join("") + "</ol>";
};
