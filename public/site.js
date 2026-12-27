// The site's own settings. Change the text between the quotes, then commit.
const SITE={
  instagram:'https://www.instagram.com/my_printed_life/',
  kitForm:'' // your Kit form's number, such as '1234567'. The email signup shows once this is filled in.
};
for(const box of document.querySelectorAll('[data-follow]')){
  let h='';
  if(/^\d+$/.test(SITE.kitForm))h+=`<form action="https://app.kit.com/forms/${SITE.kitForm}/subscriptions" method="post" target="_blank"><label for="email">Get an email when there's a new design</label><div><input type="email" id="email" name="email_address" required autocomplete="email" placeholder="you@example.com"><button>Sign up</button></div><small>New designs only. Unsubscribe any time.</small></form>`;
  if(SITE.instagram)h+=`<a class="insta" href="${SITE.instagram}">Follow @${SITE.instagram.split('/').filter(Boolean).pop()} on Instagram</a>`;
  box.innerHTML=h;
}
{const s=document.createElement('style');s.textContent=`[data-follow]{display:grid;gap:16px;justify-items:start}[data-follow] form{display:grid;gap:8px;width:100%;max-width:460px}[data-follow] form div{display:flex;gap:8px;flex-wrap:wrap}[data-follow] label{font-weight:600}[data-follow] input{flex:1 1 200px;min-height:48px;border-radius:8px;border:1px solid #0004;padding:8px 12px;font:inherit;background:#fff;color:#13231b}[data-follow] button{min-height:48px;border:0;border-radius:8px;padding:8px 18px;font:inherit;font-weight:700;background:#d3262e;color:#fff}.insta{display:inline-block;font-weight:700;color:inherit;padding:10px 0;text-underline-offset:4px}`;document.head.prepend(s)}
