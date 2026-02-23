let hls;

function playVideo(){
  const url=document.getElementById("url").value;
  const video=document.getElementById("player");
  const qualitySelect=document.getElementById("quality");

  if(Hls.isSupported() && url.endsWith(".m3u8")){

    if(hls) hls.destroy();

    hls=new Hls();
    hls.loadSource(url);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, function(event,data){

      qualitySelect.innerHTML='<option value="-1">Auto</option>';

      data.levels.forEach((level,i)=>{
        qualitySelect.innerHTML +=
        `<option value="${i}">${level.height}p</option>`;
      });

    });

    qualitySelect.onchange=()=>{
      hls.currentLevel=qualitySelect.value;
    };

  } else {
    video.src=url;
  }
}
/* hover preview */

const video=document.getElementById("player");
const preview=document.getElementById("previewBox");

video.addEventListener("mousemove", e=>{
  if(!video.duration) return;

  const rect=video.getBoundingClientRect();
  const percent=(e.clientX-rect.left)/rect.width;
  const time=percent*video.duration;

  const frame=Math.floor(time/5)+1;

  preview.style.backgroundImage=`url(previews/${frame}.jpg)`;
  preview.style.left=e.clientX-rect.left-80+"px";
  preview.style.top="-100px";
  preview.style.display="block";
});

video.addEventListener("mouseleave",()=>{
  preview.style.display="none";
});
document.addEventListener("keydown", e=>{
  const v=document.getElementById("player");

  if(!v.src) return;

  switch(e.key){

    case " ":
      e.preventDefault();
      v.paused ? v.play() : v.pause();
      break;

    case "ArrowRight":
      v.currentTime+=10;
      break;

    case "ArrowLeft":
      v.currentTime-=10;
      break;

    case "ArrowUp":
      v.volume=Math.min(1,v.volume+0.1);
      break;

    case "ArrowDown":
      v.volume=Math.max(0,v.volume-0.1);
      break;

    case "m":
      v.muted=!v.muted;
      break;

    case "f":
      if(document.fullscreenElement){
        document.exitFullscreen();
      } else{
        v.requestFullscreen();
      }
      break;
  }
});
let recognition;
let captionsOn=false;

document.getElementById("captionBtn").onclick=()=>{

 if(!('webkitSpeechRecognition' in window)){
   alert("Speech recognition not supported in your browser");
   return;
 }

 if(!captionsOn){

   recognition=new webkitSpeechRecognition();
   recognition.continuous=true;
   recognition.interimResults=true;

   recognition.onresult=e=>{
     const text=e.results[e.results.length-1][0].transcript;

     let track=document.getElementById("captions").track;

     if(track.cues.length>0)
       track.removeCue(track.cues[0]);

     track.addCue(new VTTCue(
       document.getElementById("player").currentTime,
       document.getElementById("player").currentTime+3,
       text
     ));
   };

   recognition.start();
   captionsOn=true;

 } else{
   recognition.stop();
   captionsOn=false;
 }
};
const player=document.getElementById("player");

/* SAVE TIME */

player.addEventListener("timeupdate",()=>{
  const url=document.getElementById("url").value;
  if(url){
    localStorage.setItem("time_"+url,player.currentTime);
  }
});


/* LOAD TIME */

player.addEventListener("loadedmetadata",()=>{
  const url=document.getElementById("url").value;
  const saved=localStorage.getItem("time_"+url);

  if(saved){
    player.currentTime=parseFloat(saved);
  }
});