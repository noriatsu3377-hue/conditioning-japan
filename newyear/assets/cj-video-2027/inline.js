(() => {
  const tools=document.querySelector("[data-film-tools]");
  const video=tools?.closest("section")?.querySelector("video");
  if(!video)return;
  const failed=tools.querySelector("[data-film-failed]");
  function fail(){ failed.hidden=false; }
  function clear(){ failed.hidden=true; }
  video.addEventListener("error",fail);
  video.addEventListener("playing",clear);
  if(video.error)fail();
  tools.querySelector("button").addEventListener("click",()=>{
    clear();
    video.load();
    video.play()?.catch(error=>{
      if(error.name!=="AbortError"&&video.error)fail();
    });
  });
})();
