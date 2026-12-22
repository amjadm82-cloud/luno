/* MynaLingua – Gemini Live NUR ZUM TESTEN ZUHAUSE (Web-Version).
   Die Gemini-API-Bedingungen erlauben keine Apps für unter 18-Jährige → diese Datei ist in Store-Builds NICHT enthalten
   (app/scripts/build-www.mjs entfernt sie), und die Store-App lehnt den Anbieter «gemini» zusätzlich ab. */
(function(){
  const TR=window.MynaLiveTransport=window.MynaLiveTransport||{};
  TR.gemini={ inRate:16000, moderation:false,
    verbinden:t=>({url:"wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token="+encodeURIComponent(t.ticket),protokolle:undefined}),
    oeffnen:(ws,t)=>ws.send(JSON.stringify({setup:{model:"models/"+t.modell}})),
    audio:(ws,b)=>ws.send(JSON.stringify({realtimeInput:{audio:{data:b,mimeType:"audio/pcm;rate=16000"}}})),
    audioEnde:ws=>ws.send(JSON.stringify({realtimeInput:{audioStreamEnd:true}})),
    gruss:(ws,txt)=>ws.send(JSON.stringify({clientContent:{turns:[{role:"user",parts:[{text:txt}]}],turnComplete:true}})),
    toolAntwort:(ws,id,name,res)=>ws.send(JSON.stringify({toolResponse:{functionResponses:[{id,name,response:res}]}})),
    lesen(m){ const E=[]; if(m.setupComplete) E.push({bereit:1});
      if(m.usageMetadata){ const u=m.usageMetadata, d=(x,mod)=>(u[x]||[]).reduce((n,t)=>n+(String(t.modality||"").toUpperCase()===mod?(+t.tokenCount||0):0),0), ea=d("promptTokensDetails","AUDIO"), aa=d("responseTokensDetails","AUDIO");
        E.push({nutzung:{einA:ea,einT:Math.max(0,(+u.promptTokenCount||0)-ea),ausA:aa,ausT:Math.max(0,(+u.responseTokenCount||0)-aa)+(+u.thoughtsTokenCount||0)}}); }
      const c=m.serverContent; if(c){ if(c.inputTranscription&&c.inputTranscription.text) E.push({kind:c.inputTranscription.text});
        if(c.outputTranscription&&c.outputTranscription.text) E.push({myna:c.outputTranscription.text});
        if(c.interrupted) E.push({unterbrochen:1});
        ((c.modelTurn&&c.modelTurn.parts)||[]).forEach(p=>{ if(p.inlineData&&p.inlineData.data) E.push({audio:p.inlineData.data}); });
        if(c.turnComplete) E.push({zugFertig:1}); }
      if(m.toolCall&&m.toolCall.functionCalls) m.toolCall.functionCalls.forEach(f=>E.push({tool:{id:f.id,name:f.name,args:f.args||{}}}));
      if(m.goAway) E.push({weg:1}); return E; } };
})();
