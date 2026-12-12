const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// 2026-12-11 (owner: «3 прибрати»): English lab names (Muscle Lab, Cell Lab…) are not shown next to the Ukrainian title;
// they stay in the catalog for search. Only a Ukrainian subtitle (e.g. «Досьє та докази») is shown.
export const shownSubtitle=value=>/[А-ЯҐЄІЇа-яґєії]/.test(value||'')?value:'';

// Build-time presentation of the canonical home topics, not another catalog.
export function homeDirectionsHTML(topics){
  // Owner-approved split: the same raster meets at the centre when closed.
  const half=side=>`<div class="home-lens-half home-lens-half--${side}"><img class="home-lens-art" src="./home-lens-core.webp" width="900" height="900" loading="lazy" decoding="async" alt=""></div>`;
  const images={muscle:'muscle-v1-cosmic',cell:'cell-v1-cosmic',nutrition:'nutrition-v1-cosmic',supplements:'supplements-v1-cosmic',movement:'movement-v2-cosmic',sleep:'sleep-v2-cosmic'};
  // Owner 2026-11-15 («давай всі 4»): the opened core shows the six directions themselves as small round frames; each frame is a direct link.
  // The name is real link text (shown in the caption line on hover and keyboard focus); the picture is decorative. Same pictures as the chooser.
  const peek='<ul class="home-lens-peek" data-lens-peek aria-label="Напрями: швидкий перехід">'+topics.map(topic=>`<li><a class="home-lens-cell" data-peek-area="${esc(topic.id)}" href="${esc(topic.href)}">${images[topic.id]?`<img src="./card-art-${images[topic.id]}.webp" width="160" height="120" loading="lazy" decoding="sync" alt="">`:''}<span class="home-lens-cell-name">${esc(topic.title)}</span></a></li>`).join('')+'</ul>';
  const art='<div class="home-lens-stage" data-lens-stage><div class="home-lens-decoration" aria-hidden="true"><img class="home-lens-nebula" src="./home-lens-nebula.webp" width="1440" height="901" loading="lazy" decoding="async" alt=""><div class="home-lens-core">'+half('left')+half('right')+'</div></div><div class="home-lens-interior"><p class="home-lens-count">'+topics.length+' напрямів</p>'+peek+'<p class="home-lens-invitation">Знайди свою тему</p><a class="home-lens-jump" data-lens-reveal href="./directions.html">Обрати напрям <span aria-hidden="true">→</span></a></div></div>';
  // Owner 2026-10-31: the pictures sit on the cosmic violet of the home, not on teal. The -cosmic files are the owner's originals with only the dark teal recoloured (scripts/recolor-card-art.py); the originals stay in dist as history.
  const cards=topics.map((topic,index)=>`<a class="topic-card" data-area="${esc(topic.id)}" href="${esc(topic.href)}" style="--lens-order:${index}">${images[topic.id]?`<img class="home-picker-image" src="./card-art-${images[topic.id]}.webp" width="160" height="120" loading="lazy" decoding="async" alt="">`:''}<span class="topic-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><strong>${esc(topic.title)}</strong>${shownSubtitle(topic.subtitle)?`<small>${esc(topic.subtitle)}</small>`:''}<span class="topic-state">${esc(topic.state)}</span><span class="topic-open">Відкрити «${esc(topic.title)}»&nbsp;<span aria-hidden="true">→</span></span></a>`).join('');
  // Owner 2026-10-31: scrolling reveals the core action, never the choices.
  return art+'<p class="home-lens-hint">Прокрути — відкрий ядро</p><dialog id="home-directions-picker" class="home-lens-picker" data-lens-picker aria-labelledby="home-picker-title"><div class="home-picker-top"><div><p class="home-picker-eyebrow">ТЕМИ EVIDENCE UA</p><h2 id="home-picker-title">Куди рушимо далі?</h2></div><button type="button" class="home-picker-dismiss" data-lens-picker-close aria-label="Закрити вибір напряму"><span aria-hidden="true">×</span></button></div><div class="cards" id="cards" aria-label="Тематичні напрями Evidence UA">'+cards+'</div></dialog>';
}
