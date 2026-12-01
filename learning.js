import {publication} from './publication.js?v=withdrawal20261201';
// Encrypted, periodically published snapshots. No dependency on actor transcripts.
export function mountLearning(parent, suite, taskId, decode, element, un64) {
 const el=element, box=el('section',undefined,'learning-panel');parent.append(box);
 let timer, value, selected;
 const phases={baseline:'尝试布局',review:'分析失败',audit:'检查实现',learn:'学习示范',reflect:'总结方向',design:'设计与小实验',target:'验证目标',validate:'验证候选',examine:'独立审视',complete:'本轮结束',archive:'归档'};
 const tasks=()=>value.tasks.filter(t=>(t.env?.suite===suite||(suite==='libero'&&t.env?.suite?.startsWith('libero')))&&(taskId?String(t.env.task??t.env.task_id)===taskId:publication.legacy_publishers_paused||!t.archived));
 const frameUrls=new Map();
 const videoUrls=new Map();
 const replayControllers=new Map();
 const cameraName=c=>({cam_head:'头部相机',cam_left_wrist:'左腕相机',cam_right_wrist:'右腕相机'}[c]||c);
 function replayView(replay){
  if(publication.videos_withdrawn)return el('p','连续回放视频已撤下 · 历史 GT 辅助记录','muted');
  const panel=el('div',undefined,'learning-episode');
  panel.append(el('h4','连续仿真回放 · '+(replay.harness_version||'记录版本')),
   el('p',`布局 ${replay.env?.trial_id??'?'} · 原尝试${replay.original_success?'成功':'未成功'} · 回放${replay.replay_success?'成功':'未成功'} · ${replay.calls_replayed??'?'} / ${replay.calls_recorded??'?'} 次调用`),
   el('p',`${replay.diverged_turns||0} 次调用与原记录不完全一致（比较控制步、返回结果和状态）。使用当时源码和动作重新渲染；这是诊断回放，不是原始录像。`,'muted'),el('p',replay.source_episode,'run-from'));
  const button=el('button','加载连续回放视频','plan-link'),slot=el('div');panel.append(button,slot);
  let video,loading;
  const loadVideo=()=>{
   if(video)return Promise.resolve(video);
   if(loading)return loading;
   loading=(async()=>{
   button.disabled=true;button.textContent='读取回放视频…';
   try{
    let url=videoUrls.get(replay.video_sha256);
    if(!url){const response=await fetch(replay.file);if(!response.ok)throw Error(response.status);const data=await decode(await response.json());url=URL.createObjectURL(new Blob([un64(data.data)],{type:data.type}));videoUrls.set(replay.video_sha256,url);}
    const player=el('video');player.src=url;player.controls=true;player.playsInline=true;player.preload='metadata';player.style.width='100%';player.playbackRate=.5;
    const speed=el('select');speed.setAttribute('aria-label','回放速度');[.25,.5,1,2].forEach(n=>{const op=el('option',n+'× 速度');op.value=n;speed.append(op);});speed.value='0.5';speed.onchange=()=>player.playbackRate=Number(speed.value);
    const original=el('a','单独打开视频');original.href=url;original.target='_blank';original.rel='noopener';
    const jump=el('div',undefined,'learning-keyframes');
    (replay.timeline||[]).forEach(c=>{if(c.start_seconds==null)return;const b=el('button',`第${c.turn+1}次 · ${c.function}${c.differences?.length?' · 有偏差':''}`,'plan-link');b.onclick=()=>seek(c);jump.append(b);});
    const details=el('details');details.append(el('summary','逐调用回放对照与偏差'),el('pre',JSON.stringify(replay.timeline||[],null,2)));
    slot.replaceChildren(player,speed,original,el('p','逐调用回放：点击跳到该次动作的起点；播放后可查看执行过程及结果。T 是调用编号，不是控制步或视频帧号。','muted'),jump,details);button.remove();video=player;return player;
   }catch(e){button.disabled=false;button.textContent='重试读取视频：'+e.message;throw e;}
   finally{loading=null;}
   })();return loading;
  };
  const seek=async c=>{
   try{const player=await loadVideo();
    if(player.readyState<1)await new Promise((resolve,reject)=>{const done=()=>{player.removeEventListener('loadedmetadata',ok);player.removeEventListener('error',bad);};const ok=()=>{done();resolve();};const bad=()=>{done();reject(Error('视频无法解码'));};player.addEventListener('loadedmetadata',ok);player.addEventListener('error',bad);});
    player.currentTime=c.start_seconds;player.pause();panel.scrollIntoView({block:'start',behavior:'smooth'});
   }catch(e){slot.append(el('p','跳转失败：'+e.message));}
  };
  replayControllers.set(replay.source_episode,{timeline:replay.timeline||[],seek});
  button.onclick=()=>loadVideo().catch(()=>{});
  return panel;
 }
 async function showFrame(frame, slot){
  slot.replaceChildren(el('p','读取原始输入帧…'));
  try{let url=frameUrls.get(frame.sha256);if(!url){const res=await fetch(frame.file);if(!res.ok)throw Error(res.status);const data=await decode(await res.json());url=URL.createObjectURL(new Blob([un64(data.data)],{type:data.type}));frameUrls.set(frame.sha256,url);}
   const img=el('img');img.src=url;img.alt=`第${frame.turn+1}次调用前 · ${cameraName(frame.camera)}`;
   const link=el('a','打开原尺寸图片');link.href=url;link.target='_blank';link.rel='noopener';
   slot.replaceChildren(el('p',`${img.alt}${frame.turn>0?'（第'+frame.turn+'次执行后的观测）':'（初始观测）'} · ${frame.pixels.join('×')} · 保存的原始输入 PNG（旧桥接此前经过 JPEG 压缩）`,'muted'),img,link);
  }catch(e){slot.replaceChildren(el('p','读取图片失败：'+e.message));}
 }
 function episodeView(ep){
  const panel=el('div',undefined,'learning-episode'),meta=ep.episode||{};
  panel.append(el('p',`${ep.tag} · ${meta.complete===false?'原记录未结束':ep.complete?(meta.success?'整局成功':'整局未成功'):'原记录无最终判定'} · 布局 ${meta.env?.trial_id??'?'} · ${meta.model||'见完成后的模型记录'} · v${meta.harness_version||'?'} · ${meta.executed_steps??'?'} / ${meta.step_budget??'?'} 控制步${meta.budget_scale>1?' · 扩预算 ×'+meta.budget_scale:''}`));
  if(meta.end_reason)panel.append(el('p','结束原因：'+meta.end_reason+(meta.success?' · 官方判定成功':meta.step_budget&&meta.executed_steps>=meta.step_budget?' · 控制步已耗尽（不等于已证明预算不足）':''),'muted'));
  panel.append(el('p',ep.path,'run-from'));
  const frameSlot=el('div',undefined,'learning-frame'),selectors=el('div',undefined,'learning-keyframes');
  ep.keyframes.forEach(f=>{const b=el('button',`第${f.turn+1}次调用前 · ${cameraName(f.camera)}`,'plan-link');b.onclick=()=>showFrame(f,frameSlot);selectors.append(b);});
  const frameTurns=new Set(ep.keyframes.map(f=>f.turn));
  panel.append(el('p',ep.keyframes.length?`抽选原始观测：${ep.calls.length} 次调用中展示 ${frameTurns.size} 个调用时刻、${ep.keyframes.length} 张图片。选取起始、最近状态、最近失败及其下一次观测，编号跳跃不代表缺少调用。图片均在该次调用之前；同编号的不同相机属于同一时刻。`:'这一局未同步原始观测图片，完整调用仍在下方；有连续回放时可逐调用查看。','muted'),selectors,frameSlot);
  const details=el('details',undefined,'call-list');details.open=true;details.append(el('summary',`${ep.calls.length} 次调用：函数、完整参数与结果`));
  const table=el('table'),body=el('tbody');
  ep.calls.forEach(c=>{const tr=el('tr',undefined,c.result?.ok===false?'bad':'');
   const action=el('details'),summary=el('summary',`${c.action?.function||'(无有效调用)'} · ${c.steps||0} 步`);action.append(summary,el('pre',JSON.stringify(c.action,null,2)),el('pre',JSON.stringify(c.result??c.error??null,null,2)));
   const frames=ep.keyframes.filter(f=>f.turn===c.turn),views=el('div',undefined,'learning-keyframes');
   frames.forEach(f=>{const b=el('button','调用前原图 · '+cameraName(f.camera),'plan-link');b.onclick=()=>{showFrame(f,frameSlot);frameSlot.scrollIntoView({block:'center',behavior:'smooth'});};views.append(b);});
   const replay=replayControllers.get(ep.path),clip=replay?.timeline.find(x=>x.turn===c.turn&&x.start_seconds!=null);
   if(clip){const b=el('button','查看第'+(c.turn+1)+'次动作回放','plan-link');b.onclick=()=>replay.seek(clip);views.append(b);}
   if(!frames.length)views.append(el('span','此调用的原图未同步；调用记录完整。','muted'));
   if(views.childNodes.length)action.append(views);
   const td=el('td');td.append(action);tr.append(el('td','T'+(c.turn+1)),td,el('td',c.result?.episode_ended?'环境已结束，查整局判定':c.result?.ok===true?'✓':c.result?.ok===false?'✗':'—'));body.append(tr);});
  table.append(body);details.append(table);panel.append(details);return panel;
 }
 function draw(){
  replayControllers.clear();
  box.replaceChildren();const header=el('div',undefined,'panel-title'),refresh=el('button','刷新学习状态','plan-link');refresh.onclick=()=>load(true);
  header.append(el('h3','历史学习记录与关键帧'),refresh);box.append(header);
  if(!value){box.append(el('p','尚未取得学习快照。'));return;}
  const age=Date.now()/1000-value.captured_at;
  box.append(el('p',`AGX 采集于 ${new Date(value.captured_at*1000).toLocaleString('zh-CN',{hour12:false})} · ${Math.max(0,Math.floor(age/60))} 分钟前。${publication.legacy_publishers_paused?'自动发布已暂停，以下是历史快照。':'网页每分钟检查已发布快照。'}${age>600?' 快照已过期，请勿将下列状态视为仍在运行。':''}`,'muted'));
  const mine=tasks();if(!mine.length){box.append(el('p','当前批次及最近完成轮次中没有这个任务。历史对局见下方。'));return;}
  mine.forEach(t=>{const card=el('div',undefined,'learning-task');card.append(el('h4',`${t.active?'正在学习 · ':''}${t.env.task??t.env.task_id} · ${phases[t.phase]||t.phase}`),el('p',`轮次 ${t.id} · 基线 ${t.base_version||'?'} · ${t.adopted?'已采用改动':t.candidate_ready?'候选待整合':'未采用新版本'}`,'muted'));
   if(t.observed_at)card.append(el('p','本任务记录于 '+new Date(t.observed_at*1000).toLocaleString('zh-CN',{hour12:false})+(t.archived?' · 上次保存的轮次记录':''),'muted'));
   if(t.error)card.append(el('pre',JSON.stringify(t.error,null,2)));
   if(t.decision)card.append(el('p','轮次结论：'+JSON.stringify(t.decision)));
   const detailSlot=el('div');card.append(detailSlot);
   const fillDetails=details=>{const card=detailSlot;card.replaceChildren();
   (details.replays||[]).forEach(replay=>card.append(replayView(replay)));
   const reports=el('details');reports.append(el('summary','子任务、诊断和修改报告'));
   Object.entries(details.reports||{}).forEach(([role,r])=>{reports.append(el('h4',phases[role]||role),el('pre',typeof r.report==='string'?r.report:JSON.stringify(r.report)),el('pre',JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k])=>k!=='report')),null,2)));});card.append(reports);
   const select=el('select');select.setAttribute('aria-label','选择布局与实验');details.episodes.forEach(e=>{const op=el('option',`${e.tag} · ${e.complete?(e.episode.success?'成功':'未成功'):'原记录未结束'} · ${e.calls.length} 回合`);op.value=e.id;select.append(op);});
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
 async function load(force=false){
  try{const response=await fetch('data/learning.json',{cache:'no-store'});if(!response.ok)throw Error(response.status);const next=await decode(await response.json());
   if(!box.isConnected)return;if(!value||value.captured_at!==next.captured_at){value=next;if(force||!box.querySelector('video'))draw();}else if(force)draw();
  }catch(e){if(!value)box.replaceChildren(el('p','学习快照暂不可用：'+e.message));}
  clearTimeout(timer);timer=setTimeout(()=>{if(box.isConnected)load();else{frameUrls.forEach(u=>URL.revokeObjectURL(u));videoUrls.forEach(u=>URL.revokeObjectURL(u));}},60000);
 }
 box.append(el('p','读取当前学习状态…'));load();
}
