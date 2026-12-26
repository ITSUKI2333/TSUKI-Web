(function(){
function journalFormatting(md){
 // A standalone titled Markdown image uses its title as a visible caption.
 md.core.ruler.after('inline','journal_captions',state=>{
  for(let i=1;i<state.tokens.length-1;i++){
   const block=state.tokens[i],before=state.tokens[i-1],after=state.tokens[i+1];
   if(before.type!=='paragraph_open'||after.type!=='paragraph_close')continue;
   const children=block.children;
   if(children?.[0]?.type!=='image')continue;
   const style=children.length===2&&children[1].type==='text'?/^\{(center|left)(?: (half|full))?\}$/.exec(children[1].content.trim()):null;
   if(children.length!==1&&!style)continue;
   const centered=style?.[1]==='center';
   if(state.env.editImages&&block.map?.[1]===block.map?.[0]+1)children[0].attrSet('data-image-line',String(block.map[0]));
   const caption=children[0].attrGet('title');
   if(!caption&&!style)continue;
   if(style)children.pop();
   before.type='journal_figure_open';
   before.tag='figure';
   before.attrSet('class','journal-figure'+(centered?' journal-figure-centered':'')+(style?.[2]?' journal-width-'+style[2]:''));
   after.type='journal_figure_close';
   after.tag='figure';
   after.meta={caption};
  }
 });
 md.renderer.rules.journal_figure_close=(tokens,i)=>
  (tokens[i].meta.caption?'<figcaption>'+md.utils.escapeHtml(tokens[i].meta.caption)+'</figcaption>':'')+'</figure>\n';
 const tags={u:'u',yellow:'mark',green:'mark',pink:'mark',small:'span',normal:'span',large:'span',xlarge:'span',red:'span',blue:'span',inkgreen:'span',line15:'span',line18:'span',line22:'span',indent:'span',space:'span'};
 md.inline.ruler.before('text','journal_format',(state,silent)=>{
  if(state.src.charCodeAt(state.pos)!==91||state.level>=state.md.options.maxNesting)return false;
  const match=/^\[(u|yellow|green|pink|small|normal|large|xlarge|red|blue|inkgreen|line15|line18|line22|indent|space|size(?:1[2-9]|[2345]\d|6[0-4]))\]/.exec(state.src.slice(state.pos,state.pos+20));
  if(!match)return false;
  const style=match[1],closing='[/'+style+']',start=state.pos+match[0].length;
  const end=state.src.indexOf(closing,start);
  if(end<=start||end+closing.length>state.posMax)return false;
  if(!silent){
   const size=style.startsWith('size')?Number(style.slice(4)):0;
   const tag=size?'span':tags[style];
   const token=state.push('journal_open',tag,1);
   if(size)token.attrSet('style','font-size:'+size+'px');
   else token.attrSet('class','journal-'+style);
   const limit=state.posMax;
   state.pos=start;state.posMax=end;
   state.md.inline.tokenize(state);
   state.posMax=limit;
   state.push('journal_close',tag,-1);
  }
  state.pos=end+closing.length;
  return true;
 });
}
if(typeof module==='object'&&module.exports)module.exports=journalFormatting;
else window.journalFormatting=journalFormatting;
})();
