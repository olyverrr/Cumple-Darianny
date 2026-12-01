const FLAG_COUNTRIES = {"IT": "Italia", "CH": "Suiza", "FR": "Francia", "MC": "Mónaco", "DO": "República Dominicana", "DE": "Alemania", "NL": "Ámsterdam", "KR": "Corea", "CO": "Colombia", "US": "Estados Unidos", "JP": "Japón"};
(() => {
  const files = ['STEVEN', 'SAMUEL', 'OMAR', 'ADRIAN Y JOEL', 'MARIANNY', 'YOMFREDDY', 'OLYVER', 'CLAIRE', 'GENESIS', 'WENDY', 'DANIEL'];
  const shuffle = items => { const a = [...items]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; };
  const newCodes = ['DE','NL','KR','CO','US','JP'];
  const originalCodes = ['IT','CH','FR','MC','DO'];
  const chosen = shuffle([...newCodes, ...shuffle(originalCodes).slice(0,files.length-newCodes.length)]);
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const aliases = {US:['USA','EEUU','Estados Unidos de América','EUA'],DO:['RD','Dominicana'],GB:['Gran Bretaña','UK'],NL:['Holanda','Países Bajos','Amsterdam','Amsterdan'],CZ:['República Checa'],KR:['República de Corea','Corea del Sur','Korea','South Korea'],ZA:['África del Sur'],TR:['Türkiye'],VN:['Viet Nam']};
  const grid=document.getElementById('videoGrid');
  const journey=document.getElementById('regalos');
  const fullButton=document.createElement('button');
  fullButton.type='button'; fullButton.className='journey-fullscreen-toggle';
  fullButton.textContent='⛶ Pantalla completa';
  
  const activeFull=()=>document.fullscreenElement || document.webkitFullscreenElement;
  const requestFull=journey.requestFullscreen || journey.webkitRequestFullscreen;
  async function exitJourney(){
    if(journey.classList.contains('journey-expanded')) journey.classList.remove('journey-expanded');
    if(activeFull()===journey){
      const exit=document.exitFullscreen || document.webkitExitFullscreen;
      if(exit) try { await exit.call(document); } catch(e) {}
    }
    syncFull();
  }
  function syncFull(){
    const on=activeFull()===journey || journey.classList.contains('journey-expanded');
    fullButton.textContent=on?'⛶':'⛶'; fullButton.title=on?'Salir de pantalla completa':'Pantalla completa'; fullButton.setAttribute('aria-label',fullButton.title);
    fullButton.setAttribute('aria-pressed',String(on)); const leave=grid.querySelector('.journey-leave');if(leave)leave.hidden=!on;
    const v=grid.querySelector('video'); if(v) v.setAttribute('playsinline','');
  }
  fullButton.addEventListener('click',async()=>{
    if(activeFull()===journey || journey.classList.contains('journey-expanded')) {await exitJourney();return;}
    if(requestFull){try{await requestFull.call(journey);syncFull();return;}catch(e){}}
    journey.classList.add('journey-expanded');syncFull();
  });
  document.addEventListener('fullscreenchange',syncFull);
  document.addEventListener('webkitfullscreenchange',syncFull);
  syncFull();
  let index=0, unlocked=0;
  function progress(){
    document.getElementById('videoProgress').textContent=unlocked+' '+(unlocked===1?'video desbloqueado':'videos desbloqueados');
    document.getElementById('passportStamps').textContent=Array(unlocked).fill('♥').join(' ');
    document.getElementById('passportFill').style.width=(unlocked/files.length*100)+'%';
  }
  function showChallenge(){
    if(index===files.length){
      grid.innerHTML='<article class="video-ticket journey-complete"><span aria-hidden="true">💌</span><h3>¡Lo lograste!</h3></article>';
      document.getElementById('videoFinal').textContent='¡Feliz cumpleaños, Carbuñiña! 💗'; document.getElementById('closingFooter').hidden=false; return;
    }
    const code=chosen[index];
    const card=document.createElement('article');card.className='video-ticket';
    card.innerHTML=`<header class="ticket-head"><div><h3>Video ${index+1}</h3></div><span class="ticket-lock" aria-label="Bloqueado">🔒</span></header><div class="ticket-body"><div class="flag-stage"><span class="orbit orbit-one"></span><span class="orbit orbit-two"></span><span class="flag-star">✧</span><img class="challenge-flag" src="banderas/${code}.png" alt="Bandera misteriosa"><span class="flag-star star-two">✦</span></div><form class="country-form"><label class="ticket-question" for="countryAnswer">${code==='NL'?'¿Qué destino representa esta bandera?':'¿De qué país es esta bandera?'}</label><p class="letter-hint">✦ Pista: empieza por <strong>${FLAG_COUNTRIES[code].charAt(0).toUpperCase()}</strong></p><input id="countryAnswer" type="text" placeholder="Escribe el nombre del país…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><p class="ticket-feedback" role="status">Pulsa Enter para comprobar tu respuesta. ♡</p></form></div><div class="ticket-reveal" hidden></div><footer class="ticket-footer"><span class="ticket-barcode" aria-hidden="true"></span><span>VIDEO ${index+1}</span></footer>`;
    grid.replaceChildren(card);
    if(activeFull()===journey || journey.classList.contains('journey-expanded')){const leave=document.createElement('button');leave.type='button';leave.className='journey-leave';leave.textContent='Salir de pantalla completa';leave.onclick=exitJourney;card.append(leave);}
    const form=card.querySelector('form'), input=card.querySelector('input'), feedback=card.querySelector('.ticket-feedback');
    const accepted=[FLAG_COUNTRIES[code],...(aliases[code]||[])].map(normalize);
    let opened=false;
    function check(showError=false){
      if(opened)return;
      if(!accepted.includes(normalize(input.value))){if(showError)feedback.textContent='Todavía no es ese país. ¡Intenta otra vez! ♡';return;}
      opened=true; unlocked++; progress();
      card.classList.add('is-unlocked');card.querySelector('.ticket-lock').textContent='💗';card.querySelector('.ticket-lock').setAttribute('aria-label','Desbloqueado');
      card.querySelector('.ticket-body').hidden=true;
      const reveal=card.querySelector('.ticket-reveal');reveal.hidden=false;
      const message=document.createElement('p');message.className='reveal-note';message.textContent='✦ ¡Acertaste! Disfruta el video.';
      const startPlayer=()=>{
      const video=document.createElement('video');video.controls=false;video.autoplay=true;video.playsInline=true;video.preload='auto';video.src='videos/'+files[index]+'.mp4';video.setAttribute('aria-label','Video '+(index+1));
      const next=document.createElement('p');next.className='ticket-feedback';next.textContent=index<files.length-1?'Tu próxima bandera aparecerá cuando termine el video.':'Disfruta el último video.';
      const player=document.createElement('div');player.className='continuous-player';
      const bar=document.createElement('div');bar.className='continuous-controls';
      const play=document.createElement('button');play.type='button';play.textContent='▶';play.setAttribute('aria-label','Reproducir o pausar');
      const seek=document.createElement('input');seek.type='range';seek.min=0;seek.max=1000;seek.value=0;seek.setAttribute('aria-label','Progreso del video');
      const mute=document.createElement('button');mute.type='button';mute.textContent='🔊';mute.setAttribute('aria-label','Activar o silenciar sonido');
      play.onclick=()=>video.paused?video.play().catch(()=>{}):video.pause();video.onclick=play.onclick;
      video.addEventListener('play',()=>play.textContent='❚❚');video.addEventListener('pause',()=>play.textContent='▶');
      video.addEventListener('timeupdate',()=>{if(Number.isFinite(video.duration)&&video.duration>0)seek.value=1000*video.currentTime/video.duration;});
      seek.oninput=()=>{if(Number.isFinite(video.duration))video.currentTime=video.duration*seek.value/1000;};
      mute.onclick=()=>{video.muted=!video.muted;mute.textContent=video.muted?'🔇':'🔊';};
      bar.append(play,seek,mute,fullButton);player.append(video,bar);reveal.append(message,player,next);syncFull();
      video.addEventListener('ended',async()=>{
        // Keep the entire journey in fullscreen between challenges.
        if(index===files.length-1){
          try {if(video.webkitDisplayingFullscreen && video.webkitExitFullscreen) video.webkitExitFullscreen();}catch(e){}
          await exitJourney();
        }
        index++;showChallenge();
        requestAnimationFrame(()=>{(index===files.length?document.getElementById('closingFooter'):grid).scrollIntoView({block:'center',behavior:'auto'});});
      }, {once:true});
      video.addEventListener('playing',()=>{message.textContent='✦ ¡Acertaste! Disfruta el video.';});
      video.addEventListener('error',()=>{message.textContent='No se pudo cargar el video. Comprueba que la carpeta videos esté completa.';});
      video.play().catch(()=>{message.textContent='Tu navegador bloqueó la reproducción automática. Toca el video para continuar.';});
      };
      if(code==='US'){
        const visa=document.createElement('p'); visa.className='visa-denied visa-interlude'; visa.setAttribute('role','status'); visa.textContent='VISA NEGADA 😊'; reveal.append(visa);
        setTimeout(()=>{visa.remove();startPlayer();},3000);
      }else{startPlayer();}
    }
    input.addEventListener('input',()=>{feedback.textContent='Pulsa Enter para comprobar tu respuesta. ♡';});
    form.addEventListener('submit',e=>{e.preventDefault();check(true);});
  }
  progress();
  showChallenge();
})();
