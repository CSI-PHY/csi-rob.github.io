// Encrypted, periodically published snapshots. No dependency on actor transcripts.
export function mountLearning(parent, suite, taskId, decode, element, un64) {
 const el=element, box=el('section',undefined,'learning-panel');parent.append(box);
 let timer, value, selected;
 const phases={baseline:'尝试布局',review:'分析失败',audit:'检查实现',learn:'学习示范',reflect:'总结方向',design:'设计与小实验',target:'验证目标',validate:'验证候选',examine:'独立审视',complete:'本轮结束',archive:'归档'};
 const tasks=()=>value.tasks.filter(t=>(t.env?.suite===suite||(suite==='libero'&&t.env?.suite?.startsWith('libero')))&&(taskId?String(t.env.task??t.env.task_id)===taskId:!t.archived));
 const frameUrls=new Map();
 async function showFrame(frame, slot){
  slot.replaceChildren(el('p','读取原始输入帧…'));
  try{let url=frameUrls.get(frame.sha256);if(!url){const res=await fetch(frame.file);if(!res.ok)throw Error(res.status);const data=await decode(await res.json());url=URL.createObjectURL(new Blob([un64(data.data)],{type:data.type}));frameUrls.set(frame.sha256,url);}
   const img=el('img');img.src=url;img.alt=`回合 ${frame.turn+1} 调用前 · ${frame.camera}`;
   const link=el('a','打开原尺寸图片');link.href=url;link.target='_blank';link.rel='noopener';
   slot.replaceChildren(el('p',`${img.alt} · ${frame.pixels.join('×')} · 保存的原始输入 PNG（旧桥接此前经过 JPEG 压缩）`,'muted'),img,link);
  }catch(e){slot.replaceChildren(el('p','读取图片失败：'+e.message));}
 }
 function episodeView(ep){
  const panel=el('div',undefined,'learning-episode'),meta=ep.episode||{};
  panel.append(el('p',`${ep.tag} · ${meta.complete===false?'进行中':ep.complete?(meta.success?'整局成功':'整局未成功'):'进行中，尚无最终判定'} · 布局 ${meta.env?.trial_id??'?'} · ${meta.model||'见完成后的模型记录'} · v${meta.harness_version||'?'} · ${meta.executed_steps??'?'} / ${meta.step_budget??'?'} 控制步${meta.budget_scale>1?' · 扩预算 ×'+meta.budget_scale:''}`));
  if(meta.end_reason)panel.append(el('p','结束原因：'+meta.end_reason,'muted'));
  panel.append(el('p',ep.path,'run-from'));
  const frameSlot=el('div',undefined,'learning-frame'),selectors=el('div',undefined,'learning-keyframes');
  ep.keyframes.forEach(f=>{const b=el('button',`T${f.turn+1} ${f.camera.replace('cam_','')}`,'plan-link');b.onclick=()=>showFrame(f,frameSlot);selectors.append(b);});
  panel.append(el('p',ep.keyframes.length?'关键帧：起始、最近状态、最近失败及下一回合。画面在对应调用之前；下一回合才反映执行后的状态。':'追踪页只同步本任务最近两局的原始关键帧；这一局保留完整调用，历史视频见下方。','muted'),selectors,frameSlot);
  const details=el('details',undefined,'call-list');details.open=true;details.append(el('summary',`${ep.calls.length} 次调用：函数、完整参数与结果`));
  const table=el('table'),body=el('tbody');
  ep.calls.forEach(c=>{const tr=el('tr',undefined,c.result?.ok===false?'bad':'');
   const action=el('details'),summary=el('summary',`${c.action?.function||'(无有效调用)'} · ${c.steps||0} 步`);action.append(summary,el('pre',JSON.stringify(c.action,null,2)),el('pre',JSON.stringify(c.result??c.error??null,null,2)));
   const td=el('td');td.append(action);tr.append(el('td','T'+(c.turn+1)),td,el('td',c.result?.ok===true?'✓':c.result?.ok===false?'✗':'—'));body.append(tr);});
  table.append(body);details.append(table);panel.append(details);return panel;
 }
 function draw(){
  box.replaceChildren();const header=el('div',undefined,'panel-title'),refresh=el('button','刷新学习状态','plan-link');refresh.onclick=load;
  header.append(el('h3','当前学习与关键帧'),refresh);box.append(header);
  if(!value){box.append(el('p','尚未取得学习快照。'));return;}
  const age=Date.now()/1000-value.captured_at;
  box.append(el('p',`AGX 采集于 ${new Date(value.captured_at*1000).toLocaleString('zh-CN',{hour12:false})} · ${Math.max(0,Math.floor(age/60))} 分钟前。发布器每约 3 分钟尝试同步，传输及构建另计；网页每分钟检查。${age>600?' 快照已过期，请勿将下列状态视为仍在运行。':''}`,'muted'));
  const mine=tasks();if(!mine.length){box.append(el('p','当前批次及最近完成轮次中没有这个任务。历史对局见下方。'));return;}
  mine.forEach(t=>{const card=el('div',undefined,'learning-task');card.append(el('h4',`${t.active?'正在学习 · ':''}${t.env.task??t.env.task_id} · ${phases[t.phase]||t.phase}`),el('p',`轮次 ${t.id} · 基线 ${t.base_version||'?'} · ${t.adopted?'已采用改动':t.candidate_ready?'候选待整合':'未采用新版本'}`,'muted'));
   if(t.observed_at)card.append(el('p','本任务记录于 '+new Date(t.observed_at*1000).toLocaleString('zh-CN',{hour12:false})+(t.archived?' · 上次保存的轮次记录':''),'muted'));
   if(t.error)card.append(el('pre',JSON.stringify(t.error,null,2)));
   if(t.decision)card.append(el('p','轮次结论：'+JSON.stringify(t.decision)));
   const detailSlot=el('div');card.append(detailSlot);
   const fillDetails=details=>{const card=detailSlot;card.replaceChildren();
   const reports=el('details');reports.append(el('summary','子任务、诊断和修改报告'));
   Object.entries(details.reports||{}).forEach(([role,r])=>{reports.append(el('h4',phases[role]||role),el('pre',typeof r.report==='string'?r.report:JSON.stringify(r.report)),el('pre',JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k])=>k!=='report')),null,2)));});card.append(reports);
   const select=el('select');select.setAttribute('aria-label','选择布局与实验');details.episodes.forEach(e=>{const op=el('option',`${e.tag} · ${e.complete?(e.episode.success?'成功':'未成功'):'进行中'} · ${e.calls.length} 回合`);op.value=e.id;select.append(op);});
   const slot=el('div');const chosen=()=>details.episodes.find(e=>e.id===select.value)||details.episodes[0];
   if(selected&&details.episodes.some(e=>e.id===selected))select.value=selected;
   select.onchange=()=>{selected=select.value;slot.replaceChildren(episodeView(chosen()));};
   if(details.episodes.length){card.append(select,slot);slot.append(episodeView(chosen()));}else card.append(el('p','尚未产生机器人调用记录。'));
   };
   if(t.details_file){const b=el('button','查看调用、参数和关键帧','plan-link');detailSlot.append(b);
    const expand=async()=>{b.disabled=true;b.textContent='读取这个任务的详细记录…';try{const r=await fetch(t.details_file);if(!r.ok)throw Error(r.status);fillDetails(await decode(await r.json()));}catch(e){b.disabled=false;b.textContent='读取失败，重试：'+e.message;}};
    b.onclick=expand;if(taskId)expand();
   }else fillDetails(t);
   box.append(card);
  });
 }
 async function load(){
  try{const response=await fetch('data/learning.json',{cache:'no-store'});if(!response.ok)throw Error(response.status);const next=await decode(await response.json());
   if(!box.isConnected)return;if(!value||value.captured_at!==next.captured_at){value=next;draw();}
  }catch(e){if(!value)box.replaceChildren(el('p','学习快照暂不可用：'+e.message));}
  clearTimeout(timer);timer=setTimeout(()=>{if(box.isConnected)load();else{frameUrls.forEach(u=>URL.revokeObjectURL(u));}},60000);
 }
 box.append(el('p','读取当前学习状态…'));load();
}
