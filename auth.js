// Aether AI - email/password login (Supabase)
const SUPABASE_URL = 'https://mbtllyarekdsbzqsvscx.supabase.co';
const SUPABASE_KEY = 'YAHAN_PUBLISHABLE_KEY_PASTE_KAREIN'; // sb_publishable_... (secret key kabhi nahi)

(function () {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#07140d;display:flex;align-items:center;justify-content:center;padding:24px;font-family:sans-serif';
  box.innerHTML = `
    <form style="width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px;color:#fff">
      <h2 style="margin:0;text-align:center">Aether AI</h2>
      <input id="a-email" type="email" placeholder="Email" required autocomplete="email" style="padding:14px;border-radius:10px;border:0;font-size:16px">
      <input id="a-pass" type="password" placeholder="Password (6+ akshar)" required minlength="6" autocomplete="current-password" style="padding:14px;border-radius:10px;border:0;font-size:16px">
      <button type="submit" style="padding:14px;border-radius:10px;border:0;background:#22c55e;font-size:16px">Login</button>
      <button type="button" id="a-signup" style="padding:14px;border-radius:10px;border:1px solid #22c55e;background:none;color:#22c55e;font-size:16px">Naya account banayein</button>
      <button type="button" id="a-forgot" style="background:none;border:0;color:#aaa">Password bhool gaye?</button>
      <p id="a-msg" style="margin:0;text-align:center"></p>
    </form>`;

  const out = document.createElement('button');
  out.textContent = 'Logout';
  out.style.cssText = 'position:fixed;left:8px;bottom:90px;z-index:2147483646;padding:6px 10px;border-radius:8px;border:0;opacity:.7;display:none';
  document.body.append(box, out);

  const $ = (id) => box.querySelector(id);
  const say = (t) => { $('#a-msg').textContent = t; };
  const creds = () => ({ email: $('#a-email').value.trim(), password: $('#a-pass').value });

  if (!window.supabase) { say('Internet check karke page dobara kholein.'); return; }
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const show = (session) => {
    box.style.display = session ? 'none' : 'flex';
    out.style.display = session ? 'block' : 'none';
  };

  db.auth.onAuthStateChange((event, session) => {
    show(session);
    if (event === 'PASSWORD_RECOVERY') {
      setTimeout(async () => {
        const password = prompt('Naya password likhein (6+ akshar)');
        if (!password) return;
        const { error } = await db.auth.updateUser({ password });
        alert(error ? error.message : 'Password badal gaya');
      }, 0);
    }
  });

  box.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    say('Ruk jaiye...');
    const { error } = await db.auth.signInWithPassword(creds());
    say(error ? error.message : '');
  });

  $('#a-signup').onclick = async () => {
    if (!box.querySelector('form').reportValidity()) return;
    say('Ruk jaiye...');
    const { data, error } = await db.auth.signUp(creds());
    say(error ? error.message : data.session ? '' : 'Email kholkar confirm karein, phir Login karein.');
  };

  $('#a-forgot').onclick = async () => {
    const { email } = creds();
    if (!email) return say('Pehle email likhein.');
    const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    say(error ? error.message : 'Reset link email par bheja gaya.');
  };

  out.onclick = () => db.auth.signOut();
})();
