// Reading the page makes no third-party requests. Track links also work without JS.
const label = document.querySelector('[data-species]');
const dinosaur = document.createElement('button');
const clue = label.textContent;
dinosaur.type = 'button';
dinosaur.textContent = clue;
dinosaur.setAttribute('aria-pressed','false');
dinosaur.addEventListener('click',()=>{
  const reveal = dinosaur.getAttribute('aria-pressed') !== 'true';
  dinosaur.setAttribute('aria-pressed',String(reveal));
  dinosaur.textContent = reveal ? label.dataset.species : clue;
});
label.replaceWith(dinosaur);

const player = document.querySelector('#player');
document.querySelectorAll('[data-track]').forEach(track => {
  track.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    document.querySelector('.track[aria-current]')?.removeAttribute('aria-current');
    track.setAttribute('aria-current','true');
    const frame = document.createElement('iframe');
    frame.src = 'https://open.spotify.com/embed/track/' + track.dataset.track + '?utm_source=generator&theme=0';
    frame.title = 'Spotify · ' + track.querySelector('strong').textContent;
    frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
    frame.referrerPolicy = 'no-referrer';
    const direct = document.createElement('a');
    direct.href = track.href;
    direct.textContent = 'Open ' + track.querySelector('strong').textContent + ' in Spotify';
    player.replaceChildren(frame,direct);
    document.querySelector('.player-note').hidden = true;
    frame.focus({preventScroll:true});
  });
});

const toggle = document.querySelector('.camera button');
const team = document.querySelector('.viewfinder .team');
team.setAttribute('aria-hidden','true');
toggle.hidden = false;
toggle.addEventListener('click', () => {
  const visible = document.querySelector('.viewfinder').classList.toggle('reveal');
  team.setAttribute('aria-hidden', String(!visible));
  team.previousElementSibling.setAttribute('aria-hidden',String(visible));
  toggle.setAttribute('aria-pressed', String(visible));
  toggle.textContent = visible ? 'Back to the camera' : 'See the photo';
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(changes => {
    for (const change of changes) if (change.isIntersecting) {
      change.target.classList.add('entered');
      observer.unobserve(change.target);
    }
  }, { rootMargin:'0px 0px -5% 0px' });
  document.querySelectorAll('section h2,section .lead,.album figure,.night,.camera,.quote,.table-talk,.cat-photos,.terrace,.king,.wall,.sunset img').forEach(el=>observer.observe(el));
}
