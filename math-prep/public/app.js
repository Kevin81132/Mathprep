import {workedSolutionPages} from './worked-solutions-index.mjs';
import {paperQuestions,paperQuestionId,paperQuestionUrl} from './paper-questions.mjs';
import {pastPapers} from './archive-data.mjs';
import {courses as baseCourses,topicsFor,questions,practiceQuestions,questionTypeKey} from './bank.mjs';
import {rvCourses,ensureRvCourseLoaded,isRvCourseLoaded} from './rv-courses.mjs';

const courses = [...rvCourses];
const allCourses = [...rvCourses, ...baseCourses];
const mathTracks = [
  { id: 'rv_math_aa_hl', label: 'AA HL · Full Questionbank' },
  { id: 'aahl', label: 'AA HL · Chapters & Ultra' },
  { id: 'aihl', label: 'AI HL' },
  { id: 'aasl', label: 'AA SL' },
  { id: 'aisl', label: 'AI SL' },
];
const isMathCourse = c => Boolean(c && (c.id === 'rv_math_aa_hl' || ['aahl', 'aihl', 'aasl', 'aisl'].includes(c.id)));
let paperTrack = 'aahl';
let lastMathTrack = 'rv_math_aa_hl';

import {sources} from './curriculum.mjs';

const paths={
 home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
 book:'<path d="M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15"/>',
 spark:'<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4zM20 2v4m-2-2h4"/>',
 chart:'<path d="M4 3v17h17M8 16v-4m5 4V8m5 8V5"/>',
 graduation:'<path d="m2 9 10-5 10 5-10 5zM6 11v5c4 4 8 4 12 0v-5m4-2v6"/>',
 function:'<path d="M16 5c-1-3-5-3-6 2l-3 12c-.4 2-2 2-3 1M5 11h10m2 3 4 5m0-5-4 5"/>',
 hash:'<path d="M5 9h15M3 15h15M11 4 7 20M17 4l-4 16"/>',
 triangle:'<path d="M3 20h18L12 4zM7 20a4 4 0 0 0-2-4"/>',
 integral:'<path d="M17 5c-1-3-5-2-5 2l-2 10c-.5 4-4 5-5 2"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 tick:'<path d="m5 12 4 4L19 6"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 circle:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/>'
};
const icon=name=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(element=>element.innerHTML=icon(element.dataset.icon));
const questionBody=q=>q.questionHtml
 ? `<div class="prompt">${q.questionHtml}</div>`
 : `<p class="prompt">${q.prompt}</p>`;
function workedSolution(question){
 const original=question.solutionHtml??`<ol>${question.rubric.map(step=>`<li>${step}</li>`).join('')}</ol>`;
 const pages=workedSolutionPages[question.id];
 if(!pages)return original;
 return `<div class="detailed-working" data-worked-id="${question.id}">
 <p class="muted" role="status">Loading detailed working…</p>
 <a class="text-link" href="/worked-solutions.pdf#page=${pages[0][0]}" target="_blank" rel="noopener">Open source solution PDF</a>
 </div><details class="solution"><summary>Original markscheme</summary>${original}</details>`;
}
const navItems=[['dashboard','Dashboard','home'],['practice','Topic practice','book'],['papers','Past papers','book'],['daily','Daily Practice','spark'],['checker','Answer checker','spark'],['progress','My progress','chart']];
const main=document.querySelector('#main');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let activeCourse=allCourses.find(c=>c.id===read('mathprep-course','rv_math_aa_hl'))??courses[0];
if(isMathCourse(activeCourse))lastMathTrack=activeCourse.id;
const completed=new Set(read('mathprep-completed',[]));
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Keep the current session usable. */}};
const topics=()=>activeCourse.rv?activeCourse.topics:topicsFor(activeCourse.id);
const visibleTopics=()=>topics().filter(t=>activeCourse.id!=='aahl'||t.bankTopic);
const unitLabel=()=>activeCourse.id==='aahl'?'Chapter':'Topic';
const courseContext=()=>activeCourse.rv
 ? `Full Questionbank for ${activeCourse.name} — Questions & Worked Mark Schemes.`
 : activeCourse.id==='aahl'
 ? 'Explore AA HL chapters, subtopics, and Ultra Challenge questions.'
 : `Explore the five IB syllabus topics and subtopics for ${activeCourse.name}.`;
const forTopic=(number,course=activeCourse)=>practiceQuestions.filter(q=>q.course===course.id&&q.topic===number);
const theme=item=>`--accent:${item.accent};--tint:${item.tint}`;
const rvCourseBar=()=>activeCourse.rv?`<div class="rv-course-bar"><div><strong>${activeCourse.name} — Questionbank</strong><div class="muted">${activeCourse.subtitle} · Questions &amp; Worked Mark Schemes</div></div></div>`:'';
function mathTrackBar(){
 if(!isMathCourse(activeCourse))return '';
 return `<div class="sg-math-bar" role="group" aria-label="Math course tracks"><span class="sg-math-label">Math Course:</span>${mathTracks.map(t=>`<button type="button" class="sg-math-pill ${activeCourse.id===t.id?'active':''}" data-math-track="${t.id}" aria-pressed="${activeCourse.id===t.id}">${t.label}</button>`).join('')}</div>`;
}

function coursePicker(){
 return `<div class="courses">${courses.map(c=>{
   const isSelected=c.id==='rv_math_aa_hl'?isMathCourse(activeCourse):c===activeCourse;
   return `<button class="course ${isSelected?'active':''}" style="${theme(c)}" data-course="${c.id}" aria-pressed="${isSelected}"><span class="course-icon">${icon(c.icon)}</span><span><strong>${c.name}</strong><small>${c.subtitle}</small></span>${isSelected?`<span class="tick">${icon('tick')}</span>`:''}</button>`;
 }).join('')}</div>${mathTrackBar()}`;
}
function topicCards(){
 const cards=items=>`<div class="topic-grid">${items.map(t=>{
   const qCount=activeCourse.rv?t.count:forTopic(t.number).filter(q=>t.bankTopic||!q.challenge).length;
   const ultraCount=activeCourse.rv?0:forTopic(t.number).filter(q=>difficultyOf(q)==='Ultra').length;
   return `<a href="#practice/${t.number}" class="topic-card" style="${theme(t)}"><div class="topic-top"><span class="topic-icon">${icon(t.icon)}</span><span class="unit">${t.bankTopic?'TOPIC '+t.bankTopic:unitLabel().toUpperCase()+' '+t.number}</span></div><h3>${t.name}</h3><p>${t.description}</p><div class="topic-bottom"><span>${qCount} ${activeCourse.id==='rv_english_sl'?'case studies':'questions'}${ultraCount?` · ${ultraCount} Ultra`:''}</span><strong>Practice ${icon('arrow')}</strong></div></a>`;
 }).join('')}</div>`;
 return cards(visibleTopics());
}
function dashboard(){
 const subjectCards=courses.map(c=>{
   const total=c.topics.reduce((s,t)=>s+t.count,0);
   const done=[...completed].filter(id=>id.startsWith(c.id+'-')).length;
   const unit=c.id==='rv_english_sl'?'case studies':'questions';
   return `<article class="rv-subject-card ${c===activeCourse?'active':''}" style="${theme(c)}">
     <div class="rv-subject-top">
       <div class="rv-subject-meta"><span class="course-icon">${icon(c.icon)}</span><div><h3>${c.name}</h3><small>${total.toLocaleString()} ${unit} · ${done} done</small></div></div>
     </div>
     <p class="muted">${c.subtitle}</p>
     <div class="rv-subject-foot">
       <button type="button" class="primary" data-open-course="${c.id}">Questionbank ${icon('arrow')}</button>
     </div>
   </article>`;
 }).join('');
 return `<section class="hero"><canvas id="graph" aria-hidden="true"></canvas><div class="hero-content"><span class="eyebrow">${icon('graduation')} IB Diploma Programme</span><h1>Master your<br><span>IB Diploma exams.</span></h1><p>Build confidence with targeted practice and worked mark schemes across your IB Diploma subjects.</p><a class="primary" href="#daily">Daily Practice ${icon('arrow')}</a></div></section>
 <section class="section"><div class="section-head"><div><h2>My Subjects</h2><p>Select any of your 6 IB Diploma subjects to open its Questionbank.</p></div></div><div class="rv-subject-grid">${subjectCards}</div></section>`;
}
function title(heading,description){return `<div class="page-title"><h1>${heading}</h1><p>${description}</p></div>`;}
function curriculumSources(){
 const note=activeCourse.id==='aahl'
  ? 'Subsection codes follow the supplied AA HL question bank.'
  : 'The five topic names follow the IB guide for the syllabus first assessed in 2021. The IB’s revised syllabus starts assessment in 2029. Numbered subsections group the practice material on this site.';
 return `<section class="section muted"><p>${note}</p><p>${sources[activeCourse.id].map(([url,label])=>`<a class="text-link" href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join(' · ')}</p></section>`;
}
const practicePreferences = new Map();
const questionPageSize = 8;

function difficultyOf(question) {
 if (question.difficulty) return question.difficulty;
 const steps = question.rubric.length;
 if (question.challenge) return 'Ultra';
 if (question.id.startsWith('aa-hl-') || question.marks >= 7 || steps >= 7) return 'Hard';
 return question.marks <= 2 && steps <= 2 ? 'Easy' : 'Medium';
}

function questionCard(question, label, title, section) {
 const difficulty = difficultyOf(question);
 return `<article class="panel study-card">
  <header class="study-card-heading"><div><p class="study-section">${escapeText(section)}</p><h2 class="question-title">${escapeText(label)}${title ? ` <span>· ${escapeText(title)}</span>` : ''}</h2></div>
  <div class="study-metadata">${question.calculator?`<span class="tag">${escapeText(question.calculator)}</span>`:''}<span class="difficulty-pill ${difficulty.toLowerCase()}">${difficulty}</span><span class="tag">${question.marks} marks</span></div></header>
  <div class="study-card-grid"><div class="study-problem">${questionBody(question)}
   ${question.id==='aa-hl-1.08-q03'?'<p class="muted">The prime assertion in part (c) is an open conjecture and carries no marks.</p>':''}</div>
   <div class="study-actions">${question.course?.startsWith('rv_')?`<button type="button" class="primary" data-rv-modal="${question.id}">Mark Scheme (Split)</button>`:''}<button type="button" class="secondary" data-solution aria-expanded="false" aria-controls="solution-${question.id}">Show markscheme</button>
    <button type="button" class="secondary" data-complete="${question.id}" aria-pressed="${completed.has(question.id)}" title="${completed.has(question.id)?'Click to mark incomplete':'Mark this question complete'}">${completed.has(question.id)?'✓ Completed · Undo':'Mark complete'}</button>
   </div></div>
   <div class="solution study-solution" id="solution-${question.id}" hidden><h3>Worked markscheme</h3>${workedSolution(question)}</div>
 </article>`;
}

function practice(unit,id) {
 const topic=topics().find(item=>item.number===unit);
 if(!topic)return title('Topic practice',courseContext())+coursePicker()+rvCourseBar()+`<section class="section">${topicCards()}</section>${activeCourse.rv?'':curriculumSources()}`;
 const back='<a class="text-link back" href="#practice">← All topics</a>';
 if(activeCourse.rv&&!isRvCourseLoaded(activeCourse.id)){
   ensureRvCourseLoaded(activeCourse.id,questions,practiceQuestions).then(()=>render());
   return back+title(topic.name,activeCourse.name)+rvCourseBar()+`<div class="panel rv-loading">Loading ${escapeText(activeCourse.name)} Questionbank…</div>`;
 }
 if(id==='past'&&!topic.bankTopic)return back+title(topic.name,activeCourse.name)+coursePicker()+paperLibrary(unit,true);
 const available=forTopic(unit);
 const linked=questions.find(item=>item.id===id&&item.course===activeCourse.id&&item.topic===unit);
 const key=activeCourse.id+'/'+unit;
 const filters=practicePreferences.get(key)??{section:'all',type:'all',levels:new Set(),view:'all',page:0};
 if(filters.link!==id){
   filters.link=id;
   if(linked) {
     filters.section=String(linked.subtopic);
     filters.type='all';
     filters.view='all';
     filters.levels.clear();
   }
   filters.page=0;
 }
 practicePreferences.set(key,filters);
 const pool=linked&&!available.includes(linked)?[...available,linked]:available;
 const hasUltraSection=pool.some(question=>question.subtopic===0);
 const matches=pool.filter(question=>
   (filters.section==='all'||filters.section===String(question.subtopic))&&
   (filters.type==='all'||(filters.type==='pdf')===question.id.startsWith('aa-hl-'))&&
   (!filters.levels.size||filters.levels.has(difficultyOf(question)))&&
   (filters.view==='all'||(filters.view==='complete')===completed.has(question.id))
 );
 if(linked&&filters.located!==id){
   const index=matches.indexOf(linked);
   if(index>=0)filters.page=Math.floor(index/questionPageSize);
   filters.located=id;
 } else if(!linked) filters.located=undefined;
 const pages=Math.max(1,Math.ceil(matches.length/questionPageSize));
 filters.page=Math.min(filters.page,pages-1);
 const first=filters.page*questionPageSize;
 const tSections=topic.sections??[];
 const sectionOptions=tSections.map((section,i)=>`<option value="${i+1}" ${filters.section===String(i+1)?'selected':''} ${section.unavailable?'disabled':''}>${escapeText(section.code??`${unit}.${i+1}`)} · ${escapeText(section.name)}${section.unavailable?' (HL only)':''}</option>`).join('');
 const filterBar=`<form class="study-filters" id="study-filters" aria-label="Filter practice questions">
  ${tSections.length?`<label>Subsection<select name="section"><option value="all">All subsections</option>${sectionOptions}
  ${hasUltraSection?`<option value="0" ${filters.section==='0'?'selected':''}>Ultra Challenge</option>`:''}</select></label>`:''}
  ${topic.bankTopic?`<label>Question type<select name="type"><option value="all">All questions</option><option value="original" ${filters.type==='original'?'selected':''}>Original practice</option><option value="pdf" ${filters.type==='pdf'?'selected':''}>Challenge bank</option></select></label>`:''}
  <fieldset><legend>Difficulty</legend><div class="study-segments">${(activeCourse.rv?['Easy','Medium','Hard']:['Easy','Medium','Hard','Ultra']).map(level=>`<label><input type="checkbox" name="level" value="${level}" ${filters.levels.has(level)?'checked':''}>${level}</label>`).join('')}</div></fieldset>
  <fieldset><legend>Progress</legend><div class="study-segments">${[['all','All'],['complete','Complete'],['incomplete','Incomplete']].map(([value,label])=>`<label><input type="radio" name="view" value="${value}" ${filters.view===value?'checked':''}>${label}</label>`).join('')}</div></fieldset>
 </form>`;
 const cards=matches.slice(first,first+questionPageSize).map((question,index)=>{
   if(question.course?.startsWith('rv_')){
     return questionCard(question,`Question ${question.number ?? (first+index+1)}`,'',question.topicName??topic.name);
   }
   const pdf=question.id.startsWith('aa-hl-');
   const section=tSections[question.subtopic-1];
   const name=section?`${section.code??`${unit}.${question.subtopic}`} · ${section.name}`:'Ultra Challenge';
   return questionCard(question,`Question ${first+index+1}`,pdf||question.id.startsWith('aasl-shared-aa-hl-mp-')?'':question.title,name);
 }).join('');
 const pagination=pages>1?`<nav class="study-pages" aria-label="Question pages"><button class="secondary" type="button" data-practice-page="-1" ${filters.page===0?'disabled':''}>Previous</button><span>Page ${filters.page+1} of ${pages}</span><button class="secondary" type="button" data-practice-page="1" ${filters.page===pages-1?'disabled':''}>Next</button></nav>`:'';
 return back+title(topic.name,`${activeCourse.name} · ${available.length} questions`)+coursePicker()+rvCourseBar()+filterBar+
 `<p class="study-count muted" id="study-count" tabindex="-1">${matches.length?`Showing ${first+1}–${Math.min(first+questionPageSize,matches.length)} of ${matches.length} questions`:'No questions match these filters.'}</p>`+
 `<div class="study-cards">${cards}</div>`+pagination;
}

function setupPractice(unit) {
 const form=get('study-filters');
 if(!form)return;
 const filters=practicePreferences.get(activeCourse.id+'/'+unit);
 form.onchange=event=>{
   const {name,value,checked}=event.target;
   if(name==='level')checked?filters.levels.add(value):filters.levels.delete(value);
   else filters[name]=value;
   filters.page=0;
   render();
   [...get('study-filters').elements].find(control=>control.name===name&&(control.tagName==='SELECT'||control.value===value))?.focus({preventScroll:true});
 };
 main.querySelectorAll('[data-practice-page]').forEach(button=>button.onclick=()=>{
   filters.page+=Number(button.dataset.practicePage);
   render();
   get('study-count').focus();
 });
 main.querySelectorAll('[data-solution]').forEach(button=>button.onclick=()=>{
   const solution=get(button.getAttribute('aria-controls'));
   solution.hidden=!solution.hidden;
   button.setAttribute('aria-expanded',String(!solution.hidden));
   button.textContent=solution.hidden?'Show markscheme':'Hide markscheme';
 });
 main.querySelectorAll('[data-rv-modal]').forEach(button=>button.onclick=()=>{
   const q=questions.find(item=>item.id===button.dataset.rvModal);
   if(!q)return;
   get('rv-ms-title').textContent=`${q.courseName||activeCourse.name} · Question ${q.number??''}`;
   get('rv-ms-subtitle').textContent=`${q.topicName||''} · ${q.difficulty||'Medium'} · ${q.marks} marks`;
   get('rv-ms-question').innerHTML=questionBody(q);
   get('rv-ms-answer').innerHTML=workedSolution(q);
   get('rv-ms-modal').showModal();
 });
 main.querySelectorAll('[data-complete]').forEach(button=>button.onclick=()=>{
   const id=button.dataset.complete;
   completed.has(id)?completed.delete(id):completed.add(id);
   save('mathprep-completed',[...completed]);
   if(filters.view!=='all'){
     render();
     get('study-count').focus({preventScroll:true});
   }else{
     button.setAttribute('aria-pressed',String(completed.has(id)));
     button.title=completed.has(id)?'Click to mark incomplete':'Mark this question complete';
     button.textContent=completed.has(id)?'✓ Completed · Undo':'Mark complete';
   }
 });
}
const archiveSources={
 aa:'https://dl.ibdocs.re/past-papers-by-subject/mathematics-analysis-and-approaches',
 ai:'https://dl.ibdocs.re/past-papers-by-subject/mathematics-applications-and-interpretation'
};
const escapeText=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const archiveFilter={session:'',paper:''};
function paperTitle(p){
 return `${p.session} · Paper ${p.paper}${p.zone?` · TZ${p.zone}`:''}`;
}
function papers(unit){
 const trackButtons=baseCourses.map(c=>`<button type="button" class="course ${c.id===paperTrack?'active':''}" style="${theme(c)}" data-paper-track="${c.id}"><span class="course-icon">${icon(c.icon)}</span><span><strong>${c.name}</strong><small>${c.subtitle}</small></span>${c.id===paperTrack?`<span class="tick">${icon('tick')}</span>`:''}</button>`).join('');
 return title('Past papers','Browse IB Mathematics past papers by track, session, and topic.')+`<div class="courses">${trackButtons}</div>`+paperLibrary(unit,false);
}
const paperCourseId=()=>paperTrack;
function paperLibrary(unit,locked){
 const pCourse=paperCourseId();
 const pTopics=topicsFor(pCourse);
 const list=pastPapers.filter(p=>p.course===pCourse);
 const sessions=[...new Set(list.map(p=>p.session))].sort((a,b)=>Date.parse(b)-Date.parse(a));
 return `<section class="panel paper-library">
 <div class="paper-filters"><label for="paper-topic" ${locked?'hidden':''}>Topic<select id="paper-topic" ${locked?'disabled':''}><option value="">All topics</option>${pTopics.filter(t=>!t.bankTopic).map(t=>`<option value="${t.number}" ${t.number===Number(unit)?'selected':''}>${t.number}. ${t.name}</option>`).join('')}<option value="unclassified" ${unit==='unclassified'?'selected':''}>Unclassified questions</option></select></label>
 <label for="paper-session">Session<select id="paper-session"><option value="">All sessions</option>${sessions.map(s=>`<option ${s===archiveFilter.session?'selected':''}>${escapeText(s)}</option>`).join('')}</select></label>
 <label for="paper-number">Paper<select id="paper-number"><option value="">All papers</option>${[1,2,3].map(n=>`<option value="${n}" ${String(n)===archiveFilter.paper?'selected':''}>Paper ${n}</option>`).join('')}</select></label></div>
 <p class="muted paper-note">Choose a question to view its extracted text, source PDF, or markscheme.</p>
 <div id="paper-results"></div>
 <a class="text-link muted" href="${archiveSources[pCourse.slice(0,2)]}" target="_blank" rel="noopener">Browse the source archive ↗</a></section>`;
}
function setupPapers(){
 const topic=get('paper-topic'),session=get('paper-session'),number=get('paper-number'),result=get('paper-results');
 const pCourse=paperCourseId();
 function update(){
   archiveFilter.session=session.value;archiveFilter.paper=number.value;
   const unit=topic.value;
   const chapterNames=topicsFor(pCourse).map(t=>t.name);
   const list=pastPapers.filter(p=>p.course===pCourse&&(!session.value||p.session===session.value)&&(!number.value||p.paper===Number(number.value)))
     .map(p=>({...p,visible:unit?p.questions.filter(q=>unit==='unclassified'?!q.t.length:q.t.includes(Number(unit))):p.questions}))
     .filter(p=>!unit||p.visible.length)
     .sort((a,b)=>Date.parse(b.session)-Date.parse(a.session)||a.paper-b.paper||a.zone.localeCompare(b.zone));
   result.innerHTML=`<p class="status" role="status">${list.length} papers · ${list.reduce((sum,p)=>sum+p.visible.length,0)} indexed question references</p>`+
   (list.length?list.map(p=>`<details class="paper-result"><summary><strong>${escapeText(paperTitle(p))}</strong><span>${p.visible.length?`${p.visible.length} questions`:'Source document'}</span></summary>
   <div class="paper-body"><a class="secondary" href="${p.url}" target="_blank" rel="noopener">Open source paper ↗</a>${p.markscheme?` <a class="secondary" href="${p.markscheme}" target="_blank" rel="noopener">Markscheme ↗</a>`:''}
   <p class="muted paper-source-label">${escapeText(p.label)}${p.partial?' · Partial or unverified question index':p.reviewed?' · Topic tags reviewed':''}</p>
   ${p.visible.length?`<ul>${p.visible.map(q=>`<li><a data-paper-question="${paperQuestionId(p,q)}" href="${paperQuestionUrl(p,q)}" target="_blank" rel="noopener">Question ${q.n} ↗</a><span>${q.m} marks</span><small>${q.t.length?q.t.map(t=>chapterNames[t-1]).join(' · '):'Unclassified'}</small></li>`).join('')}</ul>`:'<p class="muted">Use the source paper to browse questions.</p>'}</div></details>`).join(''):'<p class="muted">No papers match these filters.</p>');
 }
 result.onclick=event=>{
   const link=event.target.closest('a[data-paper-question]');
   if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
   const entry=paperQuestions.get(link.dataset.paperQuestion);
   if(!entry)return;
   event.preventDefault();
   const viewer=get('paper-viewer');
   get('paper-viewer-title').textContent=`Question ${entry.question.n}`;
   get('paper-viewer-content').innerHTML=paperQuestionBody(entry);
   viewer.showModal();
   setupPaperPages(viewer);
 };
 topic.onchange=()=>{
   history.replaceState(null,'',topic.value?`#papers/${topic.value}`:'#papers');
   update();
 };
 session.onchange=number.onchange=update;
 update();
}
function paperQuestionBody(entry){
 const {paper,question,text,rewritten}=entry;
 const hasPage=question.p>=1&&question.p<=paper.pages;
 const slug=paper.url.split('/').at(-1);
 const source=paperQuestionUrl(paper,question);
 const transcript=text?`<div class="panel" style="margin-top:10px;padding:14px"><p class="paper-transcript" style="margin:0">${escapeText(text.text)}</p></div>`:'';
 return `<p class="paper-attribution">${escapeText(paperTitle(paper))} · Question ${question.n} · ${question.m} marks</p>
 ${transcript}
 ${hasPage?`<details class="paper-page" data-paper-slug="${slug}" data-page="${question.p}" data-page-count="${paper.pages}">
 <summary>Original paper page (PDF preview)</summary>
 <div class="paper-page-controls"><button class="secondary" type="button" data-page-step="-1">Previous page</button><span class="muted" data-page-status role="status"></span><button class="secondary" type="button" data-page-step="1">Next page</button></div>
 <img class="paper-page-image" alt="Original source paper page with the question’s notation and layout">
 <p class="muted" data-page-error hidden>PDF preview unavailable (external archive unreachable). Use the extracted question above or <button type="button" class="secondary" data-retry-paper>Try again</button>.</p></details>`:''}
 ${!text&&!hasPage?'<p class="muted">Open the source PDF to read the question.</p>':''}
 <div class="actions"><a class="secondary" href="${source}" target="_blank" rel="noopener">Open source PDF ↗</a>
 ${paper.markscheme?`<a class="secondary" href="${paper.markscheme}" target="_blank" rel="noopener">Markscheme ↗</a>`:''}</div>`;
}

let pdfRenderer;
let detailedSolutionsPdf;

function loadPdfRenderer(){
 pdfRenderer??=import('/pdfjs/pdf.min.mjs').then(pdf=>{
   pdf.GlobalWorkerOptions.workerSrc='/pdfjs/pdf.worker.min.mjs';
   return pdf;
 }).catch(error=>{pdfRenderer=undefined;throw error;});
 return pdfRenderer;
}

const detailedWorkingObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
   if(!entry.isIntersecting)continue;
   detailedWorkingObserver.unobserve(entry.target);
   renderDetailedWorking(entry.target);
 }
});

const detailedWorkingMutationObserver=new MutationObserver(records=>{
 for(const record of records){
   for(const node of record.removedNodes){
     if(node.nodeType!==1)continue;
     if(node.matches('[data-worked-id]'))detailedWorkingObserver.unobserve(node);
     node.querySelectorAll('[data-worked-id]').forEach(item=>detailedWorkingObserver.unobserve(item));
   }
   for(const node of record.addedNodes){
     if(node.nodeType!==1)continue;
     if(node.matches('[data-worked-id]'))detailedWorkingObserver.observe(node);
     node.querySelectorAll('[data-worked-id]').forEach(item=>detailedWorkingObserver.observe(item));
   }
 }
});
detailedWorkingMutationObserver.observe(main,{childList:true,subtree:true});

async function renderDetailedWorking(container){
 const status=container.querySelector('[role=status]');
 try{
   const pdf=await loadPdfRenderer();
   detailedSolutionsPdf??=pdf.getDocument({
     url:'/worked-solutions.pdf',disableRange:true,disableStream:true,isEvalSupported:false
   }).promise.catch(error=>{detailedSolutionsPdf=undefined;throw error;});
   const doc=await detailedSolutionsPdf;
   for(const [number,top,bottom] of workedSolutionPages[container.dataset.workedId]){
     if(!container.isConnected)return;
     const page=await doc.getPage(number);
     const scale=2;
     const viewport=page.getViewport({scale});
     const inset=50;
     const canvas=document.createElement('canvas');
     canvas.width=Math.ceil(viewport.width-2*inset*scale);
     canvas.height=Math.ceil((bottom-top)*scale);
     canvas.setAttribute('role','img');
     canvas.setAttribute('aria-label',`Detailed working and mark allocations, PDF page ${number}`);
     await page.render({canvas,viewport,transform:[1,0,0,1,-inset*scale,-top*scale]}).promise;
     container.insertBefore(canvas,status);
   }
   status.remove();
 }catch{
   status.textContent='The detailed working could not load here. Open the source PDF or the original markscheme below.';
 }
}


function setupPaperPages(root){
 root.querySelectorAll('.paper-page').forEach(section=>{
   const image=section.querySelector('img');
   const message=section.querySelector('[data-page-error]');
   const controls=[...section.querySelectorAll('[data-page-step]')];
   const status=section.querySelector('[data-page-status]');
   const maximum=Number(section.dataset.pageCount);
   let page=Number(section.dataset.page);
   let request=0;
   let renderedPage;
   async function load(){
     if(!section.open||renderedPage===page)return;
     const current=++request;
     renderedPage=undefined;
     const requestedPage=page;
     const label=`PDF page ${page} of ${maximum}`;
     const isCurrent=()=>current===request&&section.isConnected;
     message.hidden=true;
     image.hidden=true;
     status.textContent=`${label} · Loading…`;
     controls[0].disabled=page===1;
     controls[1].disabled=page===maximum;
     let documentTask;
     try{
       const pdf=await loadPdfRenderer();
       if(!isCurrent())return;
       documentTask=pdf.getDocument({
         url:`/paper-pdf/${section.dataset.paperSlug}.pdf`,
         disableRange:true, disableStream:true, isEvalSupported:false
       });
       const doc=await documentTask.promise;
       if(!isCurrent())return;
       const sourcePage=await doc.getPage(requestedPage);
       const original=sourcePage.getViewport({scale:1});
       const viewport=sourcePage.getViewport({scale:Math.min(2,1450/Math.max(original.width,original.height))});
       const canvas=document.createElement('canvas');
       canvas.width=Math.ceil(viewport.width);
       canvas.height=Math.ceil(viewport.height);
       await sourcePage.render({canvas,viewport}).promise;
       if(!isCurrent())return;
       image.src=canvas.toDataURL();
       image.hidden=false;
       status.textContent=label;
       renderedPage=requestedPage;
     }catch{
       if(!isCurrent())return;
       status.textContent=label;
       message.hidden=false;
     }finally{
       if(documentTask)await documentTask.destroy().catch(()=>{});
     }
   }
   section.ontoggle=()=>{
     if(section.open)load();
     else request++;
   };
   controls.forEach(button=>button.onclick=()=>{
     page+=Number(button.dataset.pageStep);
     load();
   });
   section.querySelector('[data-retry-paper]').onclick=load;
   load();
 });
}

const dailyQueues=new Map();
const dailyState=new Map();
const dailySources=[['mixed','Mixed'],['original','Original'],['past','Past paper']];
let dailySource='mixed';
function localDay(){
 const date=new Date();
 return `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
}
function nextDaily(course,source){
 const key=`${course.id}/${source}`;
 let queue=dailyQueues.get(key);
 if(!queue?.length){
   const pastCourse=course.id==='rv_math_aa_hl'?'aahl':course.id;
   queue=source==='original'
     ? practiceQuestions.filter(q=>q.course===course.id)
     : [...new Map([...paperQuestions.values()]
         .filter(q=>q.paper.course===pastCourse&&q.text?.daily)
         .map(q=>[q.text.text.replace(/\s+/g,' '),q])).values()];
   for(let i=queue.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [queue[i],queue[j]]=[queue[j],queue[i]];
   }
   dailyQueues.set(key,queue);
 }
 return queue.pop();
}
function dailyEntry(previous){
 const order=dailySource==='mixed'
   ? previous?.kind==='past'?['original','past']:['past','original']
   : [dailySource];
 for(const kind of order){
   const item=nextDaily(activeCourse,kind);
   if(item)return {kind,item};
 }
 return null;
}
function currentDaily(){
 const key=`${localDay()}/${activeCourse.id}/${dailySource}`;
 if(!dailyState.has(key))dailyState.set(key,dailyEntry());
 return {key,entry:dailyState.get(key)};
}
const tenSessions=new Map();
const tenSettings=new Map();

function shuffled(items){
 const copy=[...items];
 for(let i=copy.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}

function tenQuestionPool(source,level){
 const original=source==='past'?[]:practiceQuestions
   .filter(q=>q.course===activeCourse.id)
   .filter(q=>level==='all'||difficultyOf(q)===level)
   .map(item=>({kind:'original',item,marks:item.marks,level:difficultyOf(item)}));
 const pastCourse=activeCourse.id==='rv_math_aa_hl'?'aahl':activeCourse.id;
 const past=source==='original'?[]:[...new Map([...paperQuestions.values()]
   .filter(q=>q.paper.course===pastCourse&&q.text?.daily&&q.paper.markscheme&&q.question.m>0)
   .map(q=>[q.text.text.replace(/\s+/g,' '),q])).values()]
   .map(item=>({kind:'past',item,marks:Number(item.question.m),
     level:item.question.m<=4?'Easy':item.question.m<=8?'Medium':'Hard'}))
   .filter(q=>level==='all'||q.level===level);
 return {original,past};
}

function startTenQuestionSet({source,level}){
 const {original,past}=tenQuestionPool(source,level);
 if(original.length+past.length<10)return;
 const originals=source==='mixed'?Math.min(original.length,Math.max(5,10-past.length)):Math.min(10,original.length);
 const entries=shuffled([...shuffled(original).slice(0,originals),...shuffled(past).slice(0,10-originals)]);
 tenSessions.set(activeCourse.id,{entries,results:[]});
}

function tenMarkscheme(entry){
 if(entry.kind==='original')return workedSolution(entry.item);
 const {paper,question}=entry.item;
 return `<p>Use the official markscheme for question ${question.n}.</p>
 <a class="secondary" href="${escapeText(paper.markscheme)}" target="_blank" rel="noopener">Open official markscheme</a>`;
}

function tenFeedback(result,entry){
 if(!result)return '<p class="muted">Continued without an AI score.</p>';
 return `<p><strong>Estimated marks: ${result.score}/${entry.marks}</strong></p>
 <p>${escapeText(result.summary)}</p>
 <ul>${result.steps.map(step=>`<li>${escapeText(step.criterion)} · ${step.awarded}/1 — ${escapeText(step.comment)}</li>`).join('')}</ul>
 <p>${escapeText(result.advice)}</p>`;
}

function tenQuestionView(configure, route='practice-set'){
 let session=tenSessions.get(activeCourse.id);
 if(!configure&&!session){
   startTenQuestionSet(tenSettings.get(activeCourse.id)??{source:'mixed',level:'all'});
   session=tenSessions.get(activeCourse.id);
 }
 const settings=tenSettings.get(activeCourse.id)??{source:'mixed',level:'all'};
 if(configure||!session){
   const {original,past}=tenQuestionPool(settings.source,settings.level);
   const count=original.length+past.length;
   return `<form id="ten-setup" class="panel ten-panel"><h2>Build a 10-question set</h2>
   <div class="ten-settings"><label>Question source<select name="source">${dailySources.map(([key,label])=>`<option value="${key}" ${settings.source===key?'selected':''}>${label}</option>`).join('')}</select></label>
   <label>Difficulty<select name="level">${[['all','Any difficulty'],...['Easy','Medium','Hard','Ultra'].map(v=>[v,v])].map(([key,label])=>`<option value="${key}" ${settings.level===key?'selected':''}>${label}</option>`).join('')}</select></label></div>
   <p class="muted" role="status">${count} eligible questions (${original.length} original, ${past.length} past paper).${count<10?' Choose broader filters to start a full set.':''}</p>
   <p class="muted">Submit your working for AI marking where available. Past-paper difficulty is estimated from marks.</p>
   ${session?`<a class="text-link" href="#${route}">Return to current set</a>`:''}
   <button class="primary" ${count<10?'disabled':''}>Start set</button></form>`;
 }
 const {entries,results}=session;
 if(results.length===entries.length){
   const graded=results.filter(Boolean).length;
   const score=results.reduce((sum,result)=>sum+(result?.score??0),0);
   const max=entries.reduce((sum,entry,index)=>sum+(results[index]?entry.marks:0),0);
   return `<section class="panel ten-panel"><h2>Set complete</h2>
   <p class="ten-score">${graded?`${score} / ${max} estimated marks`:'No AI score recorded'}</p>
   <p class="muted">${graded} of ${entries.length} questions graded by AI</p>
   <ol class="ten-results">${entries.map((entry,i)=>`<li><details><summary>Question ${i+1} · ${results[i]?`${results[i].score}/${entry.marks}`:'Unscored'}</summary>
   ${tenFeedback(results[i],entry)}<details class="solution"><summary>Full markscheme</summary>${tenMarkscheme(entry)}</details></details></li>`).join('')}</ol>
   <a class="primary" href="#${route}/setup">Build another set</a></section>`;
 }
 const entry=entries[results.length];
 const {kind,item,marks,level}=entry;
 const isPast=kind==='past';
 const body=isPast?paperQuestionBody(item):questionBody(item);
 return `<section class="panel ten-panel"><h2>Question ${results.length+1} of 10</h2>
 <p class="muted">${isPast?'Past paper':'Original'} · ${level} · ${marks} marks</p>${body}
 ${isPast?'':`<details class="solution"><summary>Get AI marking</summary>
 <form id="ten-ai"><label>Typed working<textarea name="working" maxlength="8000"></textarea></label>
 <label>Photo of your working<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <button class="secondary" disabled>Submit answer</button>
 <p class="muted" id="ten-ai-status" role="status">Checking whether AI marking is available…</p>
 </form></details>`}
 <details class="solution" id="ten-markscheme"><summary>Full markscheme</summary>${tenMarkscheme(entry)}</details>
 <button class="secondary" type="button" id="ten-continue">Continue without a score</button>
 ${results.length&&results.at(-1)?`<details class="solution"><summary>Feedback for Question ${results.length}</summary>${tenFeedback(results.at(-1),entries[results.length-1])}</details>`:''}
 </section>`;
}

function setupTenAi(courseId){
 const form=get('ten-ai');
 if(!form)return;
 const status=get('ten-ai-status');
 const button=form.querySelector('button');
 fetch('/api/status').then(response=>response.json()).then(({available})=>{
   button.disabled=!available;
   status.textContent=available?'':'AI marking needs a configured API key. You can still view the markscheme and continue.';
 }).catch(()=>{status.textContent='The grading server is unavailable.';});
 form.onsubmit=async event=>{
   event.preventDefault();
   const session=tenSessions.get(courseId);
   const entry=session.entries[session.results.length];
   const working=form.elements.working.value.trim();
   const photo=form.elements.photo.files[0];
   if(!working&&!photo){status.textContent='Type your working or choose a photo.';return;}
   if(photo&&(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>5*1024*1024)){
     status.textContent='Choose a JPG, PNG or WebP up to 5 MB.';
     return;
   }
   button.disabled=true;
   status.textContent='Reviewing your working…';
   try{
     const image=photo?await new Promise((resolve,reject)=>{
       const reader=new FileReader();
       reader.onload=()=>resolve(reader.result);
       reader.onerror=()=>reject(new Error('Could not read the photo.'));
       reader.readAsDataURL(photo);
     }):null;
     const response=await fetch('/api/grade',{method:'POST',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({id:entry.item.id,working,image})});
     const data=await response.json();
     if(!response.ok)throw new Error(data.error);
     if(!form.isConnected)return;
     const canUse=data.readable&&Number.isInteger(data.score)&&data.score>=0&&data.score<=entry.marks;
     if(!canUse){
       status.textContent='The grader could not read or score this answer. Try again or continue without a score.';
       return;
     }
     session.results.push(data);
     render();
     main.querySelector('.ten-panel h2')?.scrollIntoView({block:'start'});
   }catch(error){status.textContent=error.message||'AI marking failed. Try again.';}
   finally{button.disabled=false;}
 };
}

function setupTenQuestions(route='practice-set'){
 const courseId=activeCourse.id;
 const form=get('ten-setup');
 if(form){
   form.onchange=event=>{
     tenSettings.set(courseId,Object.fromEntries(new FormData(form)));
     render();
     get('ten-setup').elements.namedItem(event.target.name)?.focus({preventScroll:true});
   };
   form.onsubmit=event=>{
     event.preventDefault();
     const {source,level}=Object.fromEntries(new FormData(form));
     startTenQuestionSet({source,level});
     location.hash=route;
   };
 }
 setupTenAi(courseId);
 const next=get('ten-continue');
 if(next)next.onclick=()=>{
   tenSessions.get(courseId).results.push(null);
   render();
   main.querySelector('.ten-panel h2')?.scrollIntoView({block:'start'});
 };

}

function daily(part,id){
 if(activeCourse.rv&&!isRvCourseLoaded(activeCourse.id)){
   ensureRvCourseLoaded(activeCourse.id,questions,practiceQuestions).then(()=>render());
   return title('Daily Practice',activeCourse.name)+coursePicker()+`<div class="panel rv-loading">Loading ${escapeText(activeCourse.name)} questions…</div>`;
 }
 const modes=`<nav class="practice-switch daily-modes" aria-label="Daily Practice mode">
 <a href="#daily" class="${part==='ten'?'':'active'}">One question at a time</a>
 <a href="#daily/ten" class="${part==='ten'?'active':''}">10-question set</a></nav>`;
 if(part==='ten')return title('Daily Practice',activeCourse.name)+coursePicker()+modes+
   (id==='setup'?'':'<p class="daily-modes"><a class="text-link" href="#daily/ten/setup">Set options</a></p>')+
   tenQuestionView(id==='setup','daily/ten');

 const {entry}=currentDaily();
 const log=read('mathprep-daily',{});
 const count=log[localDay()]??0;
 const sourceButtons=dailySources.map(([id,label])=>`<button type="button" class="${dailySource===id?'active':''}" aria-pressed="${dailySource===id}" data-daily-source="${id}">${label}</button>`).join('');
 let card='<p class="muted">No readable past-paper questions are available in this course. Choose Mixed or Original to continue.</p>';
 if(entry?.kind==='past')card=`<span class="tag">Past paper</span><h2>Question ${entry.item.question.n}</h2>${paperQuestionBody(entry.item)}`;
 if(entry?.kind==='original'){
   const q=entry.item;
   const isDone=completed.has(q.id);
   card=`<span class="tag">Original</span><span class="tag">${q.marks} marks</span>${isDone?'<span class="tag" style="background:#dcfce7;color:#166534">✓ Completed</span>':''}<h2>${q.title}</h2>${questionBody(q)}
   <details class="solution"><summary>Worked solution and marks</summary>${workedSolution(q)}</details>`;
 }
 const dailyDone=entry?.kind==='original'&&completed.has(entry.item.id);
 return title('Daily Practice','Keep going at your own pace with original questions, past papers, or both.')+coursePicker()+modes+
 `<div class="daily-bar"><div class="practice-switch" aria-label="Daily question source">${sourceButtons}</div><span class="muted">${count} completed today</span></div>
 <article class="panel daily-card">${card}${entry?`<div class="actions daily-actions"><button class="primary" id="daily-next">Complete &amp; next ${icon('arrow')}</button>${dailyDone?'<button class="secondary" type="button" id="daily-uncomplete">Mark incomplete</button>':''}<button class="secondary" id="daily-skip">Skip question</button></div>`:''}</article>`;
}
function setupDaily(){
 main.querySelectorAll('[data-daily-source]').forEach(button=>button.onclick=()=>{
   dailySource=button.dataset.dailySource;
   render();
   main.querySelector('[data-daily-source="'+dailySource+'"]')?.focus({preventScroll:true});
 });
 function advance(complete,id){
   const {key,entry}=currentDaily();
   if(complete){
     const day=localDay(),log=read('mathprep-daily',{});
     save('mathprep-daily',{...log,[day]:(log[day]??0)+1});
     if(entry.kind==='original'){
       completed.add(entry.item.id);
       save('mathprep-completed',[...completed]);
     }
   }
   dailyState.set(key,dailyEntry(entry));
   render();
   get(id)?.focus({preventScroll:true});
 }
 if(get('daily-next'))get('daily-next').onclick=()=>advance(true,'daily-next');
 if(get('daily-skip'))get('daily-skip').onclick=()=>advance(false,'daily-skip');
 if(get('daily-uncomplete'))get('daily-uncomplete').onclick=()=>{
   const {entry}=currentDaily();
   if(entry?.kind==='original'){
     completed.delete(entry.item.id);
     save('mathprep-completed',[...completed]);
     render();
   }
 };
}
function progress(){
 const mathNote=isMathCourse(activeCourse)
   ? `<p class="muted" style="margin:6px 0 14px">Switch between all 4 IB Mathematics courses above (AA HL, AI HL, AA SL, AI SL) to view or reset progress for each track.</p>`
   : '';
 const courseDoneIds=activeCourse.rv
   ?[...completed].filter(id=>id.startsWith(`${activeCourse.id}-`))
   :visibleTopics().flatMap(t=>forTopic(t.number).filter(q=>completed.has(q.id)).map(q=>q.id));
 const rows=visibleTopics().map(t=>{
   const total=activeCourse.rv?t.count:forTopic(t.number).length;
   const topicIds=activeCourse.rv
     ?[...completed].filter(id=>id.startsWith(`${activeCourse.id}-t${t.number}-`))
     :forTopic(t.number).filter(q=>completed.has(q.id)).map(q=>q.id);
   const done=topicIds.length;
   const itemsList=done?`<details class="sg-done-list"><summary>Manage ${done} completed question${done===1?'':'s'}</summary><ul>${topicIds.map(id=>{
     const qNum=id.includes('-q')?`Question ${id.split('-q')[1]}`:(questions.find(q=>q.id===id)?.title||id);
     return `<li><a class="text-link" href="#practice/${t.number}/${id}">${escapeText(qNum)}</a><button type="button" class="secondary sg-mini-btn" data-uncomplete-id="${escapeText(id)}">Uncomplete</button></li>`;
   }).join('')}</ul></details>`:'';
   return `<div class="progress-block"><div class="progress-row"><a href="#practice/${t.number}" class="text-link">${t.name}</a><progress aria-label="${t.name}" value="${done}" max="${Math.max(1,total)}"></progress><span class="muted">${done}/${total}</span>${done?`<button type="button" class="secondary sg-mini-btn" data-reset-topic="${t.number}">Reset</button>`:''}</div>${itemsList}</div>`;
 }).join('');
 const headingName=isMathCourse(activeCourse)?`Math (${mathTracks.find(t=>t.id===activeCourse.id)?.label||activeCourse.name})`:activeCourse.name;
 return title('My progress','Track or uncomplete questions you’ve marked complete on this device.')+coursePicker()+`<section class="panel"><div class="section-head"><h2>${escapeText(headingName)} progress</h2>${courseDoneIds.length?`<button type="button" class="secondary sg-mini-btn" id="reset-course-progress">Reset all</button>`:''}</div>${mathNote}${rows}</section>`;
}
function setupProgress(){
 main.querySelectorAll('[data-uncomplete-id]').forEach(btn=>btn.onclick=()=>{
   completed.delete(btn.dataset.uncompleteId);
   save('mathprep-completed',[...completed]);
   render();
 });
 main.querySelectorAll('[data-reset-topic]').forEach(btn=>btn.onclick=()=>{
   const unit=Number(btn.dataset.resetTopic);
   if(activeCourse.rv){
     const prefix=`${activeCourse.id}-t${unit}-`;
     for(const id of [...completed])if(id.startsWith(prefix))completed.delete(id);
   }else{
     for(const q of forTopic(unit))completed.delete(q.id);
   }
   save('mathprep-completed',[...completed]);
   render();
 });
 get('reset-course-progress')?.addEventListener('click',()=>{
   if(activeCourse.rv){
     const prefix=`${activeCourse.id}-`;
     for(const id of [...completed])if(id.startsWith(prefix))completed.delete(id);
   }else{
     for(const t of visibleTopics())for(const q of forTopic(t.number))completed.delete(q.id);
   }
   save('mathprep-completed',[...completed]);
   render();
 });
}
function checker(id){
 if(activeCourse.rv&&!isRvCourseLoaded(activeCourse.id)){
   ensureRvCourseLoaded(activeCourse.id,questions,practiceQuestions).then(()=>render());
   return title('Answer checker','Review your working against the question’s marking criteria.')+coursePicker()+`<div class="panel rv-loading">Loading ${escapeText(activeCourse.name)} questions…</div>`;
 }
 const q=questions.find(item=>item.id===id);
 return title('Answer checker','Review your working against the question’s marking criteria.')+coursePicker()+
 `<div class="checker-layout"><form class="panel" id="grade"><h2>Submit your solution</h2>
 <label for="question">Practice question</label><select id="question">${topics().filter(topic=>visibleTopics().includes(topic)||topic.number===q?.topic).map(topic=>`<optgroup label="${escapeText(topic.name)}">${[...forTopic(topic.number),...(q?.topic===topic.number&&!practiceQuestions.includes(q)?[q]:[])].map(item=>`<option value="${item.id}" ${q===item?'selected':''}>${item.course?.startsWith('rv_')?`Q${item.number}`:(item.challenge?'Ultra':item.bankCode??`${topic.number}.${item.subtopic}`)} · ${escapeText(item.title)}</option>`).join('')}</optgroup>`).join('')}</select>
 <div id="checker-prompt"></div>
 <label for="photo">Photo of your working</label><div class="upload"><input type="file" id="photo" accept="image/png,image/jpeg,image/webp"><p class="muted">JPG, PNG or WebP · up to 5 MB</p><img id="photo-preview" alt="Preview of your submitted working" hidden></div>
 <label for="working">Typed working (optional if you upload a photo)</label><textarea id="working" maxlength="8000" placeholder="Enter your steps, one per line"></textarea>
 <p class="status" id="grader-status" role="status">Checking whether AI feedback is available…</p>
 <div class="actions"><button class="primary" id="grade-button" disabled>${icon('spark')} Check answer</button><button class="secondary" type="button" id="rubric">Show marking guide</button></div></form>
 <section class="panel feedback" id="feedback" aria-live="polite"><h2>Feedback</h2><p class="muted">Your estimated marks and advice will appear here. You can also use the marking guide to check your own steps.</p></section></div>`;
}
const get=id=>document.getElementById(id);
function setupChecker(){
 const form=get('grade'),pick=get('question'),preview=get('photo-preview'),file=get('photo'),status=get('grader-status'),button=get('grade-button'),feedback=get('feedback');
 const question=()=>questions.find(q=>q.id===pick.value);
 let previewUrl,available=false;
 let changed=false;
 function resetFeedback(){
   get('checker-prompt').innerHTML=questionBody(question());
   feedback.innerHTML='<h2>Feedback</h2><p class="muted">Your estimated marks and advice will appear here. You can also use the marking guide to check your own steps.</p>';
 }
 resetFeedback();
 pick.onchange=()=>{changed=true;resetFeedback();};
 file.onchange=()=>{
   if(previewUrl)URL.revokeObjectURL(previewUrl);
   preview.removeAttribute('src');preview.hidden=true;
   const photo=file.files[0];
   if(photo&&(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>5*1024*1024)){
      file.value='';status.textContent='Choose a JPG, PNG or WebP image up to 5 MB.';return;
   }
   if(photo){
      previewUrl=URL.createObjectURL(photo);
      preview.onload=()=>URL.revokeObjectURL(previewUrl);
      preview.src=previewUrl;preview.hidden=false;
   }
   showAvailability();
 };
 function showAvailability(){status.textContent=available?'Submitting sends your working to the configured AI provider.':'AI feedback needs a server API key. The marking guide is available now.';}
 fetch('/api/status').then(r=>r.json()).then(data=>{available=data.available;button.disabled=!available;showAvailability();}).catch(()=>{status.textContent='The grading server is unavailable. You can still use the marking guide.';});
 get('rubric').onclick=()=>{
   changed=true;
   const q=question();
   feedback.innerHTML=`<h2>Marking guide</h2><p class="muted">${q.marks} marks available · Compare the criteria with your own working.</p>${workedSolution(q)}`;
 };
 form.onsubmit=async event=>{
   event.preventDefault();
   const working=get('working').value.trim(),photo=file.files[0];
   if(!working&&!photo){status.textContent='Add a photo or type your working first.';return;}
   const id=question().id;
   button.disabled=true;changed=false;status.textContent='Reviewing your solution…';
   try{
     const image=photo?await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(photo);}):null;
     const response=await fetch('/api/grade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,working,image})});
     const data=await response.json();
     if(!response.ok)throw new Error(data.error);
     if(!changed){
       feedback.replaceChildren();
       const append=(parent,tag,value)=>{const item=document.createElement(tag);item.textContent=value;parent.append(item);return item;};
       append(feedback,'h2',data.readable?`Estimated marks: ${data.score}/${data.max}`:'Insufficient readable working');
       append(feedback,'p',data.summary);
       const list=append(feedback,'ul','');
       data.steps.forEach(step=>append(list,'li',`${step.criterion} · ${step.awarded}/1 — ${step.comment}`));
       append(feedback,'h3','Next step');append(feedback,'p',data.advice);
     }
     showAvailability();
   }catch(error){status.textContent=error.message||'Grading failed. Try again.';}
   finally{button.disabled=!available;}
 };
}
function drawGraph(){
 const canvas=get('graph');
 if(!canvas)return;
 const rect=canvas.getBoundingClientRect(),scale=window.devicePixelRatio||1;
 canvas.width=rect.width*scale;canvas.height=rect.height*scale;
 const ctx=canvas.getContext('2d');ctx.scale(scale*rect.width/460,scale*rect.height/280);
 ctx.strokeStyle='#b9a2ff55';ctx.lineWidth=1;
 for(let x=14;x<460;x+=26){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,280);ctx.stroke();}
 for(let y=10;y<280;y+=26){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(460,y);ctx.stroke();}
 ctx.strokeStyle='#aa91f0';ctx.beginPath();ctx.moveTo(40,166);ctx.lineTo(446,166);ctx.moveTo(258,18);ctx.lineTo(258,256);ctx.moveTo(440,161);ctx.lineTo(446,166);ctx.lineTo(440,171);ctx.moveTo(253,24);ctx.lineTo(258,18);ctx.lineTo(263,24);ctx.stroke();
 const curve=x=>208-.0055*(x-286)**2;
 ctx.beginPath();ctx.moveTo(70,curve(70));for(let x=71;x<=458;x++)ctx.lineTo(x,curve(x));ctx.lineTo(458,280);ctx.lineTo(70,280);ctx.closePath();
 const gradient=ctx.createLinearGradient(0,55,0,280);gradient.addColorStop(0,'#8055f351');gradient.addColorStop(1,'#8055f304');ctx.fillStyle=gradient;ctx.fill();
 ctx.beginPath();for(let x=70;x<=458;x++)x===70?ctx.moveTo(x,curve(x)):ctx.lineTo(x,curve(x));ctx.strokeStyle='#7953f2';ctx.lineWidth=3.5;ctx.stroke();
 for(const x of [198,286,373]){ctx.beginPath();ctx.arc(x,curve(x),5,0,2*Math.PI);ctx.fillStyle='#7550ec';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();}
 ctx.font='italic 19px Georgia';ctx.fillStyle='#825dc9';ctx.fillText('f(x)',383,94);ctx.fillText('x',432,188);ctx.fillText('y',270,29);ctx.font='italic 25px Georgia';ctx.fillStyle='#9875de';ctx.fillText('∫ f(x) dx',119,229);ctx.fillText('π',334,60);
}
function render(){
 let [view='dashboard',part,id]=(location.hash.slice(1)||'dashboard').split('/');
 if(view!=='practice-set'&&!navItems.some(item=>item[0]===view))view='dashboard';
 if(view==='checker'&&part){
   if(part.startsWith('rv_')){
     const cId=part.split('-t')[0];
     const foundCourse=courses.find(c=>c.id===cId);
     if(foundCourse){activeCourse=foundCourse;save('mathprep-course',activeCourse.id);}
   }else{
     const q=questions.find(item=>item.id===part);
     if(q){activeCourse=courses.find(c=>c.id===q.course);save('mathprep-course',activeCourse.id);}
   }
 }
 if(view==='practice'&&id){
   const q=questions.find(item=>item.id===id&&item.course===activeCourse.id);
   if(q&&String(q.topic)!==part){
     part=String(q.topic);
     history.replaceState(null,'',`#practice/${part}/${id}`);
   }
 }
 get('nav').innerHTML=navItems.filter(([key])=>key!=='practice'&&key!=='papers'&&key!=='checker').map(([key,label,symbol])=>`<a href="#${key}" ${key===view?'class="active" aria-current="page"':''}>${icon(symbol)}${label}</a>`).join('');
 document.querySelectorAll('[data-top]').forEach(a=>a.classList.toggle('active',a.dataset.top===view||(view==='practice-set'&&a.dataset.top==='daily')));
 const subMenu=get('rv-subjects-menu');
 if(subMenu){
   subMenu.innerHTML=courses.map(c=>{
     const isSel=c.id==='rv_math_aa_hl'?isMathCourse(activeCourse):c===activeCourse;
     const countLabel=c.id==='rv_math_aa_hl'?'4 tracks':`${c.topics.reduce((s,t)=>s+t.count,0)} Qs`;
     return `<button type="button" class="rv-dropdown-item ${isSel?'active':''}" data-pick-subject="${c.id}"><span>${c.name}</span><small>${countLabel}</small></button>`;
   }).join('');
   subMenu.querySelectorAll('[data-pick-subject]').forEach(btn=>btn.onclick=()=>{
     const targetId=btn.dataset.pickSubject==='rv_math_aa_hl'?lastMathTrack:btn.dataset.pickSubject;
     activeCourse=allCourses.find(c=>c.id===targetId)??courses[0];
     save('mathprep-course',activeCourse.id);
     subMenu.hidden=true;
     get('rv-subjects-btn')?.setAttribute('aria-expanded','false');
     location.hash='#practice';
     render();
   });
 }
 main.innerHTML=({dashboard,'practice-set':()=>title('10-question practice',activeCourse.name)+
   (part==='setup'?'':'<p class="daily-modes"><a class="text-link" href="#practice-set/setup">Set options</a></p>')+
   tenQuestionView(part==='setup'),practice:()=>practice(Number(part),id),papers:()=>papers(part),daily:()=>daily(part,id),checker:()=>checker(part),progress})[view]();
 main.querySelectorAll('[data-open-course]').forEach(btn=>btn.onclick=()=>{
   const targetId=btn.dataset.openCourse==='rv_math_aa_hl'?lastMathTrack:btn.dataset.openCourse;
   activeCourse=allCourses.find(c=>c.id===targetId)??courses[0];
   save('mathprep-course',activeCourse.id);
   location.hash='#practice';
 });
 main.querySelectorAll('[data-math-track]').forEach(btn=>btn.onclick=()=>{
   lastMathTrack=btn.dataset.mathTrack;
   activeCourse=allCourses.find(c=>c.id===lastMathTrack)??courses[0];
   save('mathprep-course',activeCourse.id);
   if(view==='practice'&&part)history.replaceState(null,'','#practice');
   render();
 });
 main.querySelectorAll('[data-paper-track]').forEach(btn=>btn.onclick=()=>{
   paperTrack=btn.dataset.paperTrack;
   archiveFilter.session='';archiveFilter.paper='';
   history.replaceState(null,'','#papers');
   render();
 });
 main.querySelectorAll('[data-course]').forEach(item=>item.onclick=()=>{
   const targetId=item.dataset.course==='rv_math_aa_hl'?lastMathTrack:item.dataset.course;
   activeCourse=allCourses.find(c=>c.id===targetId)??courses[0];
   save('mathprep-course',activeCourse.id);
   if(view==='practice'&&part)history.replaceState(null,'','#practice');
   archiveFilter.session='';archiveFilter.paper='';
   if(view==='papers')history.replaceState(null,'','#papers');
   render();
   main.querySelector('[data-course="'+item.dataset.course+'"]')?.focus({preventScroll:true});
 });
 if(view==='checker')setupChecker();
 if(view==='papers'||view==='practice'&&id==='past'&&get('paper-results'))setupPapers();
 if(view==='daily'){if(part==='ten')setupTenQuestions('daily/ten');else setupDaily();setupPaperPages(main);}
 if(view==='practice-set'){setupTenQuestions();setupPaperPages(main);}
 if(view==='dashboard')drawGraph();
 if(view==='practice')setupPractice(Number(part));
 if(view==='progress')setupProgress();
 main.classList.remove('sg-view-enter');
 void main.offsetWidth;
 main.classList.add('sg-view-enter');
}
window.addEventListener('resize',drawGraph);
window.addEventListener('hashchange',()=>{
  const dr=get('rv-mobile-drawer');if(dr)dr.hidden=true;
  get('menu').setAttribute('aria-expanded','false');
  if(location.hash==='#auth'){openAuthOverlay(true);return;}
  render();window.scrollTo(0,0);
});
get('menu').setAttribute('aria-expanded','false');
get('menu').onclick=()=>{const dr=get('rv-mobile-drawer');if(!dr)return;dr.hidden=!dr.hidden;get('menu').setAttribute('aria-expanded',String(!dr.hidden));};
get('help').onclick=()=>get('guide').showModal();
get('close').onclick=()=>get('guide').close();
get('paper-viewer').addEventListener('close',()=>get('paper-viewer-content').replaceChildren());
const subBtn=get('rv-subjects-btn'),subMenuEl=get('rv-subjects-menu');
if(subBtn&&subMenuEl){
  subBtn.onclick=e=>{e.stopPropagation();subMenuEl.hidden=!subMenuEl.hidden;subBtn.setAttribute('aria-expanded',String(!subMenuEl.hidden));};
  document.addEventListener('click',e=>{if(!e.target.closest('#rv-subjects-wrap')){subMenuEl.hidden=true;subBtn.setAttribute('aria-expanded','false');}});
}
const themeBtn=get('theme-toggle');
function applyTheme(mode){
  document.documentElement.dataset.theme=mode;
  try{localStorage.setItem('rv-theme',mode);}catch{}
  if(themeBtn)themeBtn.textContent=mode==='dark'?'☀️':'🌙';
}
applyTheme(localStorage.getItem('rv-theme')==='dark'?'dark':'light');
if(themeBtn)themeBtn.onclick=()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');

// Tactile Click Ripple on Buttons & Interactive Cards
document.addEventListener('pointerdown',event=>{
  const target=event.target.closest('.primary,.secondary,.rv-nav-link,.rv-theme-btn,.icon-button,.course,.rv-subject-card,.topic-card,.rv-dropdown-item,.sg-math-pill');
  if(!target||target.disabled)return;
  const rect=target.getBoundingClientRect();
  const size=Math.max(rect.width,rect.height);
  const ripple=document.createElement('span');
  ripple.className='sg-ripple';
  ripple.style.width=ripple.style.height=`${size}px`;
  ripple.style.left=`${event.clientX-rect.left-size/2}px`;
  ripple.style.top=`${event.clientY-rect.top-size/2}px`;
  target.appendChild(ripple);
  setTimeout(()=>ripple.remove(),580);
});

// 60 FPS Ultra-Smooth True 3D 6-Subject Pantheon Opening Animation (Zero shadowBlur lag, additive bloom)
function playArchitecturalIntro(force=false){
  const intro=get('sg-intro');
  const canvas=get('sg-intro-canvas');
  if(!intro||!canvas)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let seen=false;
  try{seen=Boolean(sessionStorage.getItem('sg-intro-seen'));}catch{}
  if(!force&&(reduced||seen)){
    document.documentElement.classList.remove('sg-intro-active');
    document.body.classList.remove('sg-intro-active');
    return;
  }

  document.documentElement.classList.add('sg-intro-active');
  document.body.classList.add('sg-intro-active');
  intro.hidden=false;
  intro.classList.remove('sg-intro-exit');
  const ctx=canvas.getContext('2d',{alpha:true});
  const dpr=Math.min(window.devicePixelRatio||1,1.75);
  let W=window.innerWidth,H=window.innerHeight;

  // Offscreen pre-rendered cosmic aurora sky & radial glow sprite for 60 FPS performance
  const bgCanvas=document.createElement('canvas');
  const bgCtx=bgCanvas.getContext('2d');
  const glowCanvas=document.createElement('canvas');
  glowCanvas.width=64;glowCanvas.height=64;
  const gCtx=glowCanvas.getContext('2d');
  const gg=gCtx.createRadialGradient(32,32,0,32,32,32);
  gg.addColorStop(0,'rgba(255,255,255,0.95)');
  gg.addColorStop(0.28,'rgba(199,210,254,0.45)');
  gg.addColorStop(1,'rgba(0,0,0,0)');
  gCtx.fillStyle=gg;gCtx.fillRect(0,0,64,64);

  const subjects=[
    { name:'MATH',      color:'#60a5fa', rgb:'96,165,250',  eqs:['∫ f(x) dx','e^(iπ)+1=0','∑ uₙ','dy/dx','lim x→∞','sin²θ+cos²θ'] },
    { name:'CHEMISTRY', color:'#2dd4bf', rgb:'45,212,191',  eqs:['ΔG=ΔH−TΔS','PV=nRT','pH=−log[H⁺]','C₆H₆','K_c','2H₂+O₂'] },
    { name:'PHYSICS',   color:'#38bdf8', rgb:'56,189,248',  eqs:['E=mc²','F=ma','∇·E=ρ/ε₀','λ=h/p','ω=2πf','v=u+at'] },
    { name:'ECONOMICS', color:'#fbbf24', rgb:'251,191,36',  eqs:['AD=C+I+G+NX','MC=MR','PED','PPC','GDP','CPI'] },
    { name:'BUSINESS',  color:'#fb7185', rgb:'251,113,133', eqs:['ROI','NPV','BEP','SWOT','4Ps','ARR'] },
    { name:'ENGLISH',   color:'#c084fc', rgb:'192,132,252', eqs:['Pathos','Logos','Ethos','Metaphor','Syntax','Irony'] },
  ];

  const stars=Array.from({length:120},(_,i)=>({
    x:Math.random(),y:Math.random()*0.66,r:Math.random()*1.7+0.4,
    rgb:subjects[i%6].rgb
  }));
  const sparks=Array.from({length:72},(_,i)=>({
    x:(Math.random()-0.5)*760,z:-90+Math.random()*270,y:Math.random(),
    speed:0.26+Math.random()*0.48,r:Math.random()*2.8+1.2,rgb:subjects[i%6].rgb
  }));

  function buildBg(){
    bgCanvas.width=Math.max(1,Math.round(W*dpr));
    bgCanvas.height=Math.max(1,Math.round(H*dpr));
    bgCtx.setTransform(dpr,0,0,dpr,0,0);
    const sky=bgCtx.createLinearGradient(0,0,W,H);
    sky.addColorStop(0,'#030616');
    sky.addColorStop(0.32,'#0c1236');
    sky.addColorStop(0.68,'#1a0f3e');
    sky.addColorStop(1,'#07152e');
    bgCtx.fillStyle=sky;
    bgCtx.fillRect(0,0,W,H);

    const blobs=[
      [W*0.18,H*0.24,W*0.44,'rgba(59,130,246,0.28)'],
      [W*0.82,H*0.22,W*0.42,'rgba(45,212,191,0.22)'],
      [W*0.50,H*0.46,W*0.46,'rgba(168,85,247,0.24)'],
      [W*0.32,H*0.62,W*0.34,'rgba(251,113,133,0.16)'],
      [W*0.68,H*0.58,W*0.34,'rgba(251,191,36,0.15)'],
    ];
    for(const [bx,by,br,bc] of blobs){
      const rg=bgCtx.createRadialGradient(bx,by,8,bx,by,br);
      rg.addColorStop(0,bc);rg.addColorStop(1,'rgba(0,0,0,0)');
      bgCtx.fillStyle=rg;bgCtx.fillRect(0,0,W,H);
    }
    for(const s of stars){
      bgCtx.fillStyle=`rgba(${s.rgb},0.72)`;
      bgCtx.beginPath();bgCtx.arc(s.x*W,s.y*H,s.r,0,Math.PI*2);bgCtx.fill();
    }
  }

  const resize=()=>{
    W=window.innerWidth;H=window.innerHeight;
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    buildBg();
  };
  resize();
  window.addEventListener('resize',resize);

  // 3D Polyhedron (Math) & Hexagon Benzene (Chemistry) geometry
  const octV=[[0,1,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,-1,0]];
  const octE=[[0,1],[0,2],[0,3],[0,4],[5,1],[5,2],[5,3],[5,4],[1,2],[2,3],[3,4],[4,1]];

  const easeOut=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
  const easeInOut=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const prog=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));

  const DURATION=4900;
  let startTime=null;
  let rafId=0;
  let finished=false;

  const cleanup=()=>{
    if(finished)return;
    finished=true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize',resize);
    try{sessionStorage.setItem('sg-intro-seen','1');}catch{}
    intro.classList.add('sg-intro-exit');
    setTimeout(()=>{
      intro.hidden=true;
      intro.classList.remove('sg-intro-exit');
      document.documentElement.classList.remove('sg-intro-active');
      document.body.classList.remove('sg-intro-active');
    },380);
  };

  const skipBtn=get('sg-intro-skip');
  const onSkip=()=>cleanup();
  const onKey=e=>{if(e.key==='Escape')cleanup();};
  skipBtn?.addEventListener('click',onSkip,{once:true});
  window.addEventListener('keydown',onKey,{once:true});

  function makeCamera(t){
    const orbit=Math.sin(t*Math.PI)*0.22*(1-prog(t,0.74,0.92));
    const dolly=easeInOut(prog(t,0.75,1.0))*390;
    const camX=Math.sin(orbit)*540;
    const camY=128+easeOut(prog(t,0.08,0.68))*42-easeInOut(prog(t,0.75,1.0))*36;
    const camZ=-710+easeOut(prog(t,0.0,0.45))*80+dolly;
    const yaw=-orbit*0.66;
    const pitch=-0.065+easeOut(prog(t,0.14,0.66))*0.045;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const fov=Math.min(W,H)*0.98;
    const horizonY=H*0.61;
    return (x,y,z)=>{
      const dx=x-camX,dy=y-camY,dz=z-camZ;
      const rx=dx*cy+dz*sy;
      const rz1=-dx*sy+dz*cy;
      const ry=dy*cp-rz1*sp;
      const rz=dy*sp+rz1*cp;
      if(rz<18)return null;
      const s=fov/rz;
      return {x:W/2+rx*s,y:horizonY-ry*s,s,z:rz};
    };
  }

  // Fast, Zero-Lag Additive Neon Line (wide translucent halo + crisp bright core)
  function neonLine(proj,p1,p2,rgb,w=1.6,alpha=0.9){
    const a=proj(p1[0],p1[1],p1[2]),b=proj(p2[0],p2[1],p2[2]);
    if(!a||!b)return;
    const sc=Math.min(1.6,(a.s+b.s)*0.55);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=`rgba(${rgb},${alpha*0.28})`;
    ctx.lineWidth=Math.max(2,w*3.2*sc);
    ctx.stroke();
    ctx.strokeStyle=`rgba(${rgb},${alpha})`;
    ctx.lineWidth=Math.max(0.8,w*sc);
    ctx.stroke();
  }

  function poly3D(proj,pts,fill,stroke,lineW=1.1){
    const m=[];
    for(const p of pts){const q=proj(p[0],p[1],p[2]);if(!q)return;m.push(q);}
    ctx.beginPath();
    m.forEach((q,i)=>i===0?ctx.moveTo(q.x,q.y):ctx.lineTo(q.x,q.y));
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineW;ctx.stroke();}
  }

  // Unique 3D Subject Motif hovering above / woven into each of the 6 Subject Pillars
  function drawSubjectMotif(proj,idx,cx,topY,cz,sub,p,t){
    if(p<=0.05)return;
    const my=topY+24+Math.sin(t*5+idx)*4;
    const r=22*p;
    const ca=Math.cos(t*2.6+idx),sa=Math.sin(t*2.6+idx);
    const rot=(x,y,z)=>[cx+x*ca+z*sa,my+y,cz-x*sa+z*ca];

    if(idx===0){
      // 1. MATH: Rotating 3D Octahedron + Golden Sine Curve
      const rv=octV.map(([vx,vy,vz])=>rot(vx*r,vy*r,vz*r));
      for(const [i,j] of octE)neonLine(proj,rv[i],rv[j],sub.rgb,1.4,0.95*p);
    }else if(idx===1){
      // 2. CHEMISTRY: Rotating 3D Benzene Hexagonal Ring + Inner Resonance Ring
      const hex=[];
      for(let s=0;s<6;s++){const a=(s/6)*Math.PI*2;hex.push(rot(Math.cos(a)*r,Math.sin(a)*r,0));}
      for(let s=0;s<6;s++){
        neonLine(proj,hex[s],hex[(s+1)%6],sub.rgb,1.6,0.95*p);
        if(s%2===0){
          const a1=(s/6)*Math.PI*2,a2=((s+1)/6)*Math.PI*2;
          neonLine(proj,rot(Math.cos(a1)*r*0.72,Math.sin(a1)*r*0.72,0),rot(Math.cos(a2)*r*0.72,Math.sin(a2)*r*0.72,0),'255,255,255',1.0,0.75*p);
        }
      }
    }else if(idx===2){
      // 3. PHYSICS: 3D Quantum Atom with 3 Tilted Electron Orbits
      for(let k=0;k<3;k++){
        const tilt=k*1.05;
        for(let s=0;s<12;s++){
          const a1=(s/12)*Math.PI*2,a2=((s+1)/12)*Math.PI*2;
          const pt=a=>rot(Math.cos(a)*r*Math.cos(tilt),Math.sin(a)*r*0.55+Math.cos(a)*r*0.45*Math.sin(tilt),Math.sin(a)*r*0.7);
          neonLine(proj,pt(a1),pt(a2),sub.rgb,1.1,0.82*p);
        }
      }
    }else if(idx===3){
      // 4. ECONOMICS: 3D Glowing Supply & Demand Cross + Axis Frame
      neonLine(proj,rot(-r,-r*0.8,0),rot(-r,r*0.85,0),'255,255,255',1.3,0.85*p);
      neonLine(proj,rot(-r,-r*0.8,0),rot(r,-r*0.8,0),'255,255,255',1.3,0.85*p);
      neonLine(proj,rot(-r*0.8,-r*0.6,0),rot(r*0.8,r*0.75,0),sub.rgb,1.7,0.95*p);
      neonLine(proj,rot(-r*0.8,r*0.75,0),rot(r*0.8,-r*0.6,0),'251,113,133',1.7,0.95*p);
    }else if(idx===4){
      // 5. BUSINESS: 3D Ascending Growth Bar Chart + Upward Trend Arrow
      const hs=[0.35,0.62,0.95];
      hs.forEach((h,b)=>{
        const bx=-r*0.7+b*r*0.65;
        neonLine(proj,rot(bx,-r*0.7,0),rot(bx,-r*0.7+h*r*1.3,0),sub.rgb,3.0,0.9*p);
      });
      neonLine(proj,rot(-r*0.85,-r*0.25,6),rot(r*0.85,r*0.8,6),'253,224,71',1.7,0.95*p);
    }else{
      // 6. ENGLISH: Illuminated 3D Open Book Wings + Quill Arc
      neonLine(proj,rot(0,-r*0.5,0),rot(0,r*0.55,0),'255,255,255',1.5,0.9*p);
      neonLine(proj,rot(0,-r*0.5,0),rot(-r, -r*0.2,r*0.4),sub.rgb,1.6,0.95*p);
      neonLine(proj,rot(0,r*0.55,0),rot(-r,r*0.75,r*0.4),sub.rgb,1.6,0.95*p);
      neonLine(proj,rot(-r,-r*0.2,r*0.4),rot(-r,r*0.75,r*0.4),sub.rgb,1.4,0.85*p);
      neonLine(proj,rot(0,-r*0.5,0),rot(r,-r*0.2,r*0.4),sub.rgb,1.6,0.95*p);
      neonLine(proj,rot(0,r*0.55,0),rot(r,r*0.75,r*0.4),sub.rgb,1.6,0.95*p);
      neonLine(proj,rot(r,-r*0.2,r*0.4),rot(r,r*0.75,r*0.4),sub.rgb,1.4,0.85*p);
    }
  }

  function draw3DSubjectPillar(proj,idx,cx,cz,baseY,height,radius,sub,p,isFront,t){
    const curH=height*p;
    if(curH<2)return;
    const topY=baseY+curH;
    const sides=8;

    // 1. Swirling 3D Helical Subject Equations climbing up to forge the pillar
    if(isFront){
      const helixN=10;
      const eqAlpha=0.95-prog(t,0.62,0.82)*0.35;
      ctx.textAlign='center';
      for(let k=0;k<helixN;k++){
        const frac=k/helixN;
        const y=baseY+frac*curH;
        const ang=frac*Math.PI*3.4+t*4.4+idx*1.1;
        const hx=cx+Math.cos(ang)*(radius+17);
        const hz=cz+Math.sin(ang)*(radius+17);
        const q=proj(hx,y,hz);
        if(!q)continue;
        ctx.font=`700 ${Math.max(9,Math.round(12.5*q.s))}px "DM Sans", monospace`;
        ctx.fillStyle=`rgba(${sub.rgb},${Math.max(0.15,eqAlpha*(0.45+0.55*Math.sin(ang+1)))})`;
        ctx.fillText(sub.eqs[k%sub.eqs.length],q.x,q.y);
      }
    }

    // 2. Crystallized 3D Fluted Octagonal Marble/Glass Column
    const shaftP=easeOut(prog(p,0.14,1.0));
    if(shaftP<=0)return;
    const ringBot=[],ringTop=[];
    for(let s=0;s<sides;s++){
      const a=(s/sides)*Math.PI*2+0.22;
      const px=cx+Math.cos(a)*radius,pz=cz+Math.sin(a)*radius;
      ringBot.push([px,baseY,pz]);
      ringTop.push([px,topY,pz]);
    }
    for(let s=0;s<sides;s++){
      const n=(s+1)%sides;
      const lit=0.10+0.20*Math.max(0,Math.cos((s/sides)*Math.PI*2-0.8));
      poly3D(proj,[ringBot[s],ringBot[n],ringTop[n],ringTop[s]],`rgba(${sub.rgb},${lit*shaftP*(isFront?1:0.55)})`,null);
      if(s%2===0){
        const a=proj(ringBot[s][0],ringBot[s][1],ringBot[s][2]);
        const b=proj(ringTop[s][0],ringTop[s][1],ringTop[s][2]);
        if(a&&b){
          ctx.strokeStyle=`rgba(255,255,255,${(isFront?0.42:0.2)*shaftP})`;
          ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
    }

    // 3. Ornate Capital + Plinth Base + Subject Name Plate
    const capR=radius*1.5;
    const cB=[[cx-capR,topY-7,cz-capR],[cx+capR,topY-7,cz-capR],[cx+capR,topY-7,cz+capR],[cx-capR,topY-7,cz+capR]];
    const cT=[[cx-capR,topY+6,cz-capR],[cx+capR,topY+6,cz-capR],[cx+capR,topY+6,cz+capR],[cx-capR,topY+6,cz+capR]];
    poly3D(proj,[cB[0],cB[1],cT[1],cT[0]],`rgba(${sub.rgb},${isFront?0.5:0.25})`,`rgba(${sub.rgb},${isFront?0.9:0.4})`,1.2);
    poly3D(proj,cT,'rgba(255,255,255,0.22)',`rgba(${sub.rgb},0.75)`,1);

    const baseR=radius*1.45;
    poly3D(proj,[[cx-baseR,baseY+8,cz-baseR],[cx+baseR,baseY+8,cz-baseR],[cx+baseR,baseY+8,cz+baseR],[cx-baseR,baseY+8,cz+baseR]],`rgba(${sub.rgb},${isFront?0.42:0.2})`,`rgba(${sub.rgb},0.8)`,1);

    if(isFront){
      // Glowing Subject Label engraved at the base of each pillar
      if(shaftP>0.55){
        const lp=proj(cx,baseY-10,cz-baseR-4);
        if(lp){
          ctx.font=`800 ${Math.max(8,Math.round(10.5*lp.s))}px Manrope, sans-serif`;
          ctx.textAlign='center';
          ctx.fillStyle=`rgba(${sub.rgb},${(shaftP-0.55)/0.45})`;
          ctx.fillText(sub.name,lp.x,lp.y);
        }
      }
      // Subject's 3D Floating Sculpture crowning the column
      const motifP=easeOut(prog(t,0.24+idx*0.03,0.56+idx*0.03));
      drawSubjectMotif(proj,idx,cx,topY,cz-6,sub,motifP,t);
    }
  }

  function drawScene(sideSign,splitOffset,t){
    ctx.save();
    if(splitOffset>0.5){
      ctx.beginPath();
      if(sideSign<0)ctx.rect(0,0,W/2-splitOffset,H);
      else ctx.rect(W/2+splitOffset,0,W/2-splitOffset,H);
      ctx.clip();
      ctx.translate(sideSign*splitOffset,0);
    }

    // 1. Instant blit of pre-rendered cosmic aurora sky (0.2ms!)
    ctx.drawImage(bgCanvas,0,0,W,H);

    const proj=makeCamera(t);
    const baseTopY=32,colH=212,beamY=baseTopY+colH,roofBaseY=beamY+30;

    // 2. 3D Perspective Floor Grid + Prismatic Expanding Shockwaves
    const floorP=easeOut(prog(t,0.0,0.24));
    if(floorP>0){
      ctx.strokeStyle=`rgba(99,102,241,${0.22*floorP})`;
      ctx.lineWidth=1;
      ctx.beginPath();
      for(let gx=-720;gx<=720;gx+=90){
        const a=proj(gx,0,-260),b=proj(gx,0,540);
        if(a&&b){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
      }
      for(let gz=-220;gz<=540;gz+=75){
        const a=proj(-720,0,gz),b=proj(720,0,gz);
        if(a&&b){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
      }
      ctx.stroke();

      // Twin expanding colorful rings on the 3D floor
      for(let w=0;w<2;w++){
        const pr=((t*520+w*260)%540);
        const pa=(1-pr/540)*0.55*floorP;
        const rgb=w===0?'56,189,248':'192,132,252';
        ctx.strokeStyle=`rgba(${rgb},${pa})`;
        ctx.lineWidth=1.8;
        ctx.beginPath();
        for(let s=0;s<=32;s++){
          const ang=(s/32)*Math.PI*2;
          const q=proj(Math.cos(ang)*pr,1,55+Math.sin(ang)*pr);
          if(!q)continue;
          s===0?ctx.moveTo(q.x,q.y):ctx.lineTo(q.x,q.y);
        }
        ctx.stroke();
      }
    }

    // 3. 3D Multi-Tiered Stylobate Terraces
    const stepP=easeOut(prog(t,0.02,0.22));
    if(stepP>0){
      for(let st=0;st<3;st++){
        const w=(345+(2-st)*30)*stepP;
        const dF=-72-(2-st)*24,dB=205+(2-st)*24;
        const y0=st*10.5,y1=y0+10.5;
        poly3D(proj,[[-w,y1,dF],[w,y1,dF],[w,y1,dB],[-w,y1,dB]],st===2?'rgba(99,102,241,0.30)':'rgba(30,58,138,0.26)','rgba(165,180,252,0.45)',1);
        poly3D(proj,[[-w,y0,dF],[w,y0,dF],[w,y1,dF],[-w,y1,dF]],'rgba(79,70,229,0.45)','rgba(199,210,254,0.75)',1.1);
      }
    }

    // 4. 3D Ribbed Prismatic Cathedral Observatory Dome (Additive Glow Pass!)
    const domeP=easeOut(prog(t,0.40,0.72));
    const domeCY=roofBaseY+12,domeCZ=98,domeR=188;
    if(domeP>0){
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      const latS=5,lonS=12;
      for(let lon=0;lon<lonS;lon++){
        const phi=(lon/lonS)*Math.PI*2+t*0.32;
        const rgb=subjects[lon%6].rgb;
        for(let lat=0;lat<latS;lat++){
          const th1=(lat/latS)*(Math.PI/2)*domeP,th2=((lat+1)/latS)*(Math.PI/2)*domeP;
          neonLine(proj,
            [Math.cos(th1)*Math.cos(phi)*domeR,domeCY+Math.sin(th1)*domeR,domeCZ+Math.cos(th1)*Math.sin(phi)*domeR],
            [Math.cos(th2)*Math.cos(phi)*domeR,domeCY+Math.sin(th2)*domeR,domeCZ+Math.cos(th2)*Math.sin(phi)*domeR],
            rgb,1.3,0.75
          );
        }
      }
      // Horizontal dome rings
      ctx.strokeStyle='rgba(199,210,254,0.38)';
      ctx.lineWidth=1.1;
      for(let lat=1;lat<latS;lat++){
        const th=(lat/latS)*(Math.PI/2)*domeP;
        const r=Math.cos(th)*domeR,y=domeCY+Math.sin(th)*domeR;
        ctx.beginPath();
        for(let lon=0;lon<=lonS;lon++){
          const phi=(lon/lonS)*Math.PI*2+t*0.32;
          const q=proj(Math.cos(phi)*r,y,domeCZ+Math.sin(phi)*r);
          if(!q)continue;
          lon===0?ctx.moveTo(q.x,q.y):ctx.lineTo(q.x,q.y);
        }
        ctx.stroke();
      }
      // Dome Lantern & Skyward Beacon Spire
      if(domeP>0.72){
        const sp=(domeP-0.72)/0.28;
        neonLine(proj,[0,domeCY+domeR,domeCZ],[0,domeCY+domeR+68*sp,domeCZ],'253,224,71',2.2,0.95);
        const topDot=proj(0,domeCY+domeR+68*sp,domeCZ);
        if(topDot)ctx.drawImage(glowCanvas,topDot.x-28*sp,topDot.y-28*sp,56*sp,56*sp);
      }
      ctx.restore();
    }

    // 5. Recessed Back Row of 6 Subject Pillars (Depth Colonnade at Z = 165)
    const xs=[-275,-165,-55,55,165,275];
    for(let i=0;i<6;i++){
      const delay=Math.abs(i-2.5)*0.03+0.05;
      const p=easeOut(prog(t,0.06+delay,0.42+delay));
      draw3DSubjectPillar(proj,i,xs[i],165,baseTopY,colH,13,subjects[i],p,false,t);
    }

    // 6. Central Volumetric Light Rays & Portal Halo
    const rayP=easeOut(prog(t,0.50,0.78));
    if(rayP>0){
      const cProj=proj(0,baseTopY+colH*0.50,55);
      if(cProj){
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        const rad=Math.min(W,H)*0.36;
        const rg=ctx.createRadialGradient(cProj.x,cProj.y,8,cProj.x,cProj.y,rad);
        rg.addColorStop(0,`rgba(253,224,71,${0.32*rayP})`);
        rg.addColorStop(0.42,`rgba(99,102,241,${0.25*rayP})`);
        rg.addColorStop(0.75,`rgba(56,189,248,${0.12*rayP})`);
        rg.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=rg;
        ctx.beginPath();ctx.arc(cProj.x,cProj.y,rad,0,Math.PI*2);ctx.fill();
        ctx.restore();
      }
    }

    // 7. Front Row of 6 Monumental Subject-Themed 3D Pillars (Z = -22)
    for(let i=0;i<6;i++){
      const delay=Math.abs(i-2.5)*0.03;
      const p=easeOut(prog(t,0.04+delay,0.39+delay));
      draw3DSubjectPillar(proj,i,xs[i],-22,baseTopY,colH,16.5,subjects[i],p,true,t);
    }

    // 8. Ornate 3D Entablature Box Beam
    const beamP=easeOut(prog(t,0.34,0.55));
    if(beamP>0){
      const bw=322*beamP,zF=-48,zB=188;
      poly3D(proj,[[-bw,beamY,zF],[bw,beamY,zF],[bw,roofBaseY,zF],[-bw,roofBaseY,zF]],'rgba(15,23,66,0.72)','rgba(147,197,253,0.9)',1.5);
      poly3D(proj,[[-bw,roofBaseY,zF],[bw,roofBaseY,zF],[bw,roofBaseY,zB],[-bw,roofBaseY,zB]],'rgba(67,56,202,0.34)','rgba(165,180,252,0.5)',1.1);
      poly3D(proj,[[-bw,beamY,zF],[-bw,beamY,zB],[-bw,roofBaseY,zB],[-bw,roofBaseY,zF]],'rgba(56,189,248,0.28)','rgba(125,211,252,0.7)',1);
      poly3D(proj,[[bw,beamY,zF],[bw,beamY,zB],[bw,roofBaseY,zB],[bw,roofBaseY,zF]],'rgba(192,132,252,0.28)','rgba(216,180,254,0.7)',1);

      if(beamP>0.74){
        const mid=proj(0,beamY+15,zF-2);
        if(mid){
          ctx.fillStyle=`rgba(224,242,254,${(beamP-0.74)/0.26*0.95})`;
          ctx.font=`700 ${Math.max(9,Math.round(10.5*mid.s))}px "DM Sans", monospace`;
          ctx.textAlign='center';
          ctx.fillText('MATH  ·  CHEMISTRY  ·  PHYSICS  ·  ECONOMICS  ·  BUSINESS  ·  ENGLISH',mid.x,mid.y+4);
        }
      }
    }

    // 9. Grand 3D Classical Pediment + Rafters + Golden Parabola + Spinning Astrolabe Rose Window
    const roofP=easeOut(prog(t,0.44,0.68));
    if(roofP>0){
      const rw=342,zF=-54,zB=192,apexY=roofBaseY+118;
      const curY=roofBaseY+(apexY-roofBaseY)*roofP;
      const lx=-rw+rw*roofP,rx=rw-rw*roofP;

      if(roofP>0.82){
        const a=(roofP-0.82)/0.18;
        poly3D(proj,[[-rw,roofBaseY,zF],[0,apexY,zF],[rw,roofBaseY,zF]],`rgba(30,27,75,${0.56*a})`,null);
        poly3D(proj,[[-rw,roofBaseY,zF],[0,apexY,zF],[0,apexY,zB],[-rw,roofBaseY,zB]],`rgba(59,130,246,${0.26*a})`,'rgba(125,211,252,0.45)',1);
        poly3D(proj,[[rw,roofBaseY,zF],[0,apexY,zF],[0,apexY,zB],[rw,roofBaseY,zB]],`rgba(192,132,252,${0.26*a})`,'rgba(244,114,182,0.45)',1);
      }
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      neonLine(proj,[-rw,roofBaseY,zF],[lx,curY,zF],'56,189,248',2.4,0.95);
      neonLine(proj,[rw,roofBaseY,zF],[rx,curY,zF],'244,114,182',2.4,0.95);
      if(roofP>0.88)neonLine(proj,[0,apexY,zF],[0,apexY,zB],'253,224,71',1.9,0.9);

      // Golden Parabola Vault + Rotating Multi-Ring Astrolabe inside the Pediment
      if(roofP>0.55){
        const ap=easeOut((roofP-0.55)/0.45);
        for(let k=0;k<24*ap;k++){
          const u1=-1+k/12,u2=-1+(k+1)/12;
          neonLine(proj,[u1*175,roofBaseY+6+(1-u1*u1)*68,zF-2],[u2*175,roofBaseY+6+(1-u2*u2)*68,zF-2],'251,191,36',1.8,0.92);
        }
        const cy=roofBaseY+48,rr=28*ap;
        for(let s=0;s<12;s++){
          const ang=(s/12)*Math.PI*2+t*2.1;
          neonLine(proj,[Math.cos(ang)*rr,cy+Math.sin(ang)*rr,zF-3],[Math.cos(ang+Math.PI)*rr,cy+Math.sin(ang+Math.PI)*rr,zF-3],subjects[s%6].rgb,1.1,0.8);
        }
      }
      ctx.restore();
    }

    // 10. Rising Colorful Glowing Sparks (blitted with glowSprite for zero lag)
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(const sp of sparks){
      const curY=((sp.y+t*sp.speed)%1)*390;
      const q=proj(sp.x,curY,sp.z);
      if(!q)continue;
      const a=Math.sin((curY/390)*Math.PI)*0.85;
      const sz=sp.r*6.5*q.s;
      ctx.globalAlpha=a;
      ctx.drawImage(glowCanvas,q.x-sz/2,q.y-sz/2,sz,sz);
    }
    ctx.restore();

    // 11. Illuminated ScholarGrid Title Inside the Central Colonnade
    const titleP=easeOut(prog(t,0.55,0.73));
    if(titleP>0){
      const tp=proj(0,baseTopY+colH*0.50,-32);
      if(tp){
        ctx.save();
        ctx.globalAlpha=titleP;
        ctx.textAlign='center';
        const fSize=Math.min(68,Math.max(36,W*0.058));
        const tg=ctx.createLinearGradient(tp.x-190,tp.y-30,tp.x+190,tp.y+20);
        tg.addColorStop(0,'#ffffff');
        tg.addColorStop(0.28,'#bae6fd');
        tg.addColorStop(0.55,'#fde68a');
        tg.addColorStop(0.82,'#fbcfe8');
        tg.addColorStop(1,'#c7d2fe');
        // Crisp dark outline + vibrant metallic fill (zero shadowBlur lag)
        ctx.font=`800 ${fSize}px Manrope, sans-serif`;
        ctx.lineWidth=6;
        ctx.strokeStyle='rgba(7,12,34,0.75)';
        ctx.strokeText('ScholarGrid',tp.x,tp.y+(1-titleP)*16);
        ctx.fillStyle=tg;
        ctx.fillText('ScholarGrid',tp.x,tp.y+(1-titleP)*16);
        ctx.fillStyle='#e0e7ff';
        ctx.font='700 12.5px "DM Sans", sans-serif';
        ctx.fillText('I B   D I P L O M A   S T U D Y   H U B',tp.x,tp.y+30+(1-titleP)*16);
        ctx.restore();
      }
    }

    // 12. Prismatic Glowing Portal Seam while the 3D Cathedral Parts Open
    if(splitOffset>0.5){
      const edgeX=sideSign<0?W/2-splitOffset:W/2+splitOffset;
      const sg=ctx.createLinearGradient(0,0,0,H);
      sg.addColorStop(0,'#60a5fa');
      sg.addColorStop(0.25,'#2dd4bf');
      sg.addColorStop(0.5,'#fbbf24');
      sg.addColorStop(0.75,'#fb7185');
      sg.addColorStop(1,'#c084fc');
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.strokeStyle=sg;
      ctx.lineWidth=14;ctx.globalAlpha=0.35;
      ctx.beginPath();ctx.moveTo(edgeX,0);ctx.lineTo(edgeX,H);ctx.stroke();
      ctx.lineWidth=3.5;ctx.globalAlpha=0.95;
      ctx.beginPath();ctx.moveTo(edgeX,0);ctx.lineTo(edgeX,H);ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function frame(now){
    if(finished)return;
    if(!startTime)startTime=now;
    const t=Math.min(1,(now-startTime)/DURATION);
    ctx.clearRect(0,0,W,H);

    // Phase 4 (0.78 -> 1.0): 3D Camera flies through & Portal Doors part open smoothly!
    const openP=easeInOut(prog(t,0.78,1.0));
    if(openP<=0){
      drawScene(0,0,t);
    }else{
      const splitOffset=(W/2+18)*openP;
      drawScene(-1,splitOffset,t);
      drawScene(1,splitOffset,t);
    }

    if(t>=1){
      cleanup();
      return;
    }
    rafId=requestAnimationFrame(frame);
  }
  rafId=requestAnimationFrame(frame);
}
playArchitecturalIntro(false);
get('sg-replay-intro')?.addEventListener('click',()=>playArchitecturalIntro(true));

// Hidden VIS Student Auth (@student.vis.ac.at) — active when server sets REQUIRE_VIS_AUTH=true or previewed via #auth
let authRequired=false;
let pendingEmail='';
function openAuthOverlay(isPreview=false){
  const overlay=get('sg-auth-overlay');
  if(!overlay)return;
  overlay.hidden=false;
  const closeBtn=get('sg-auth-close');
  if(closeBtn)closeBtn.hidden=!isPreview;
}
function closeAuthOverlay(){
  const overlay=get('sg-auth-overlay');
  if(overlay)overlay.hidden=true;
}
(async function initVisAuth(){
  const emailForm=get('sg-auth-email-form');
  const codeForm=get('sg-auth-code-form');
  const statusEl=get('sg-auth-status');
  const logoutBtn=get('sg-logout');
  const greeting=get('sg-greeting');
  if(!emailForm||!codeForm)return;

  get('sg-auth-close')?.addEventListener('click',()=>{closeAuthOverlay();if(location.hash==='#auth')history.replaceState(null,'','#dashboard');});
  get('sg-auth-back')?.addEventListener('click',()=>{codeForm.hidden=true;emailForm.hidden=false;statusEl.textContent='';});

  emailForm.onsubmit=async e=>{
    e.preventDefault();
    const email=get('sg-auth-email').value.trim().toLowerCase();
    if(!/^[a-z0-9._%+-]+@student\.vis\.ac\.at$/i.test(email)){
      statusEl.textContent='Please use a valid @student.vis.ac.at school email.';
      return;
    }
    const btn=get('sg-auth-send');
    btn.disabled=true;statusEl.textContent='Sending verification code…';
    try{
      const r=await fetch('/api/auth/request-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||'Failed to send code.');
      pendingEmail=email;
      get('sg-auth-sent-note').textContent=d.message;
      emailForm.hidden=true;codeForm.hidden=false;
      statusEl.textContent='';
      get('sg-auth-code').focus();
    }catch(err){statusEl.textContent=err.message;}
    finally{btn.disabled=false;}
  };

  codeForm.onsubmit=async e=>{
    e.preventDefault();
    const code=get('sg-auth-code').value.trim();
    const btn=get('sg-auth-verify');
    btn.disabled=true;statusEl.textContent='Verifying code…';
    try{
      const r=await fetch('/api/auth/verify-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:pendingEmail,code})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||'Verification failed.');
      if(greeting)greeting.innerHTML=`Hi, <strong>${escapeText(d.name)}</strong>`;
      if(logoutBtn)logoutBtn.hidden=false;
      statusEl.textContent='';
      closeAuthOverlay();
      if(location.hash==='#auth')location.hash='#dashboard';
      else render();
    }catch(err){statusEl.textContent=err.message;}
    finally{btn.disabled=false;}
  };

  logoutBtn?.addEventListener('click',async()=>{
    await fetch('/api/auth/logout',{method:'POST'}).catch(()=>{});
    logoutBtn.hidden=true;
    if(authRequired)openAuthOverlay(false);
  });

  try{
    const [cfg,me]=await Promise.all([
      fetch('/api/auth/config').then(r=>r.json()),
      fetch('/api/auth/me').then(r=>r.json())
    ]);
    authRequired=Boolean(cfg.enabled);
    if(me.authenticated){
      if(greeting)greeting.innerHTML=`Hi, <strong>${escapeText(me.name)}</strong>`;
      if(logoutBtn)logoutBtn.hidden=false;
    }else if(authRequired){
      openAuthOverlay(false);
    }else if(location.hash==='#auth'){
      openAuthOverlay(true);
    }
  }catch{}
})();

render();
