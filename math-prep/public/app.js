import {workedSolutionPages} from './worked-solutions-index.mjs';
import {paperQuestions,paperQuestionId,paperQuestionUrl} from './paper-questions.mjs';
import {pastPapers} from './archive-data.mjs';
import {courses as baseCourses,topicsFor,questions,practiceQuestions,questionTypeKey} from './bank.mjs';
import {rvCourses,ensureRvCourseLoaded,isRvCourseLoaded} from './rv-courses.mjs?v=11';
import {rvSubtopicsByCourse} from './rv-subtopics.mjs?v=11';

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
const navItems=[['dashboard','Dashboard','home'],['practice','Topic practice','book'],['exam','Build my Exam','spark'],['papers','Past papers','book'],['daily','Daily Practice','spark'],['checker','Answer checker','spark'],['progress','My progress','chart']];
const main=document.querySelector('#main');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
let activeCourse=allCourses.find(c=>c.id===read('mathprep-course','rv_math_aa_hl'))??courses[0];
if(isMathCourse(activeCourse))lastMathTrack=activeCourse.id;
const completed=new Set(read('mathprep-completed',[]));
const completedMeta=read('sg-completed-meta',{});
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Keep the current session usable. */}};
function setCompleted(id,isDone,qObj){
 if(isDone){
   completed.add(id);
   const q=qObj||questions.find(item=>item.id===id);
   if(q)completedMeta[id]=`${q.course}|${q.topic}|${q.subtopic||1}`;
 }else{
   completed.delete(id);
   delete completedMeta[id];
 }
 save('mathprep-completed',[...completed]);
 save('sg-completed-meta',completedMeta);
}
function topicCompletedCount(courseId,topicNum){
 if(courseId.startsWith('rv_')){
   return [...completed].filter(id=>id.startsWith(`${courseId}-t${topicNum}-`)).length;
 }
 return practiceQuestions.filter(q=>q.course===courseId&&q.topic===topicNum&&completed.has(q.id)).length;
}
function subtopicCompletedCount(courseId,topicNum,subNum){
 if(courseId.startsWith('rv_')){
   const loadedMatches=practiceQuestions.filter(q=>q.course===courseId&&q.topic===topicNum&&q.subtopic===subNum);
   if(loadedMatches.length){
     return loadedMatches.filter(q=>completed.has(q.id)).length;
   }
   const key=`${courseId}|${topicNum}|${subNum}`;
   return [...completed].filter(id=>completedMeta[id]===key).length;
 }
 return practiceQuestions.filter(q=>q.course===courseId&&q.topic===topicNum&&q.subtopic===subNum&&completed.has(q.id)).length;
}
function subtopicsForTopic(course,topic){
 if(course.rv){
   const meta=(rvSubtopicsByCourse[course.id]||[]).find(t=>t.number===topic.number);
   return meta?.subtopics||[];
 }
 return (topic.sections||[]).map((s,i)=>({
   number:i+1,
   name:s.name,
   description:s.code?`Section ${s.code} · ${s.name}`:s.name,
   count:forTopic(topic.number,course).filter(q=>q.subtopic===i+1).length,
   unavailable:s.unavailable,
 })).filter(s=>!s.unavailable&&s.count>0);
}
function subtopicGridView(){
 const unitWord=activeCourse.id==='rv_english_sl'?'case studies':'questions';
 return visibleTopics().map(t=>{
   const totalTopic=activeCourse.rv?t.count:forTopic(t.number).length;
   const doneTopic=topicCompletedCount(activeCourse.id,t.number);
   const pctTopic=totalTopic?Math.round((doneTopic/totalTopic)*100):0;
   const allCard=`<article class="rv-sub-card">
     <h3>Topic ${t.number} All</h3>
     <p class="rv-sub-desc">All ${totalTopic} ${unitWord} in ${escapeText(t.name)}</p>
     <div class="rv-sub-progress"><div class="rv-sub-track"><div class="rv-sub-fill" style="width:${pctTopic}%"></div></div><span class="rv-sub-pct">${pctTopic}%</span></div>
     <a class="rv-open-study-btn" href="#practice/${t.number}">Open Study</a>
   </article>`;
   const subs=subtopicsForTopic(activeCourse,t);
   const subCards=subs.filter(s=>s.count>0).map(s=>{
     const doneSub=subtopicCompletedCount(activeCourse.id,t.number,s.number);
     const pctSub=s.count?Math.round((doneSub/s.count)*100):0;
     return `<article class="rv-sub-card">
       <h3>${escapeText(s.name)}</h3>
       <p class="rv-sub-desc">${escapeText(s.description||`${s.count} ${unitWord}`)}</p>
       <div class="rv-sub-progress"><div class="rv-sub-track"><div class="rv-sub-fill" style="width:${pctSub}%"></div></div><span class="rv-sub-pct">${pctSub}%</span></div>
       <a class="rv-open-study-btn" href="#practice/${t.number}/sub-${s.number}">Open Study</a>
     </article>`;
   }).join('');
   return `<section class="rv-topic-group">
     <div class="rv-topic-group-head"><h2>Topic ${t.number}: ${escapeText(t.name)}</h2><span class="muted">${doneTopic}/${totalTopic} completed (${pctTopic}%)</span></div>
     <div class="rv-sub-grid">${allCard}${subCards}</div>
   </section>`;
 }).join('');
}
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
const rvCourseBar=()=>activeCourse.rv?`<div class="rv-course-bar"><div><strong>${activeCourse.name} — Questionbank</strong><div class="muted">${activeCourse.subtitle} · Questions &amp; Worked Mark Schemes</div></div><a class="primary" href="#exam">Build my Exam ${icon('arrow')}</a></div>`:'';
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
const scrollBatchSize = 24;
let currentPracticeMatches = [];
let currentPracticeTopic = null;
let currentPracticeSections = [];
let currentPracticeRendered = 0;
let practiceScrollObserver = null;

function renderPracticeCardAt(index) {
 const question = currentPracticeMatches[index];
 if (!question) return '';
 const topic = currentPracticeTopic;
 const unit = topic.number;
 let html;
 if (question.course?.startsWith('rv_')) {
   const secLabel = question.subtopicName ? `${question.topicName ?? topic.name} · ${question.subtopicName}` : (question.topicName ?? topic.name);
   html = questionCard(question, `Question ${index + 1}`, '', secLabel);
 } else {
   const pdf = question.id.startsWith('aa-hl-');
   const section = currentPracticeSections[question.subtopic - 1];
   const name = section ? `${section.code ?? `${unit}.${question.subtopic}`} · ${section.name}` : 'Ultra Challenge';
   html = questionCard(question, `Question ${index + 1}`, pdf || question.id.startsWith('aasl-shared-aa-hl-mp-') ? '' : question.title, name);
 }
 return html.replace('<article class="panel study-card">', `<article class="panel study-card" id="study-q-${index + 1}">`);
}

function wirePracticeCards(root, filters) {
 root.querySelectorAll('[data-solution]').forEach(button => {
   if (button.dataset.wired) return;
   button.dataset.wired = '1';
   button.onclick = () => {
     const solution = get(button.getAttribute('aria-controls'));
     solution.hidden = !solution.hidden;
     button.setAttribute('aria-expanded', String(!solution.hidden));
     button.textContent = solution.hidden ? 'Show markscheme' : 'Hide markscheme';
   };
 });
 root.querySelectorAll('[data-rv-modal]').forEach(button => {
   if (button.dataset.wired) return;
   button.dataset.wired = '1';
   button.onclick = () => {
     const q = questions.find(item => item.id === button.dataset.rvModal);
     if (!q) return;
     get('rv-ms-title').textContent = `${q.courseName || activeCourse.name} · Question ${q.number ?? ''}`;
     get('rv-ms-subtitle').textContent = `${q.topicName || ''}${q.subtopicName ? ' · ' + q.subtopicName : ''} · ${q.difficulty || 'Medium'} · ${q.marks} marks`;
     get('rv-ms-question').innerHTML = questionBody(q);
     get('rv-ms-answer').innerHTML = workedSolution(q);
     get('rv-ms-modal').showModal();
   };
 });
 root.querySelectorAll('[data-complete]').forEach(button => {
   if (button.dataset.wired) return;
   button.dataset.wired = '1';
   button.onclick = () => {
     const id = button.dataset.complete;
     setCompleted(id, !completed.has(id));
     if (filters.view !== 'all') {
       render();
       get('study-count')?.focus({ preventScroll: true });
     } else {
       button.setAttribute('aria-pressed', String(completed.has(id)));
       button.title = completed.has(id) ? 'Click to mark incomplete' : 'Mark this question complete';
       button.textContent = completed.has(id) ? '✓ Completed · Undo' : 'Mark complete';
     }
   };
 });
}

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
 if(!topic)return title('Questionbank',courseContext())+coursePicker()+rvCourseBar()+subtopicGridView()+(activeCourse.rv?'':curriculumSources());
 const back='<a class="text-link back" href="#practice">← All topics &amp; subtopics</a>';
 if(activeCourse.rv&&!isRvCourseLoaded(activeCourse.id)){
   ensureRvCourseLoaded(activeCourse.id,questions,practiceQuestions).then(()=>render());
   return back+title(topic.name,activeCourse.name)+rvCourseBar()+`<div class="panel rv-loading">Loading ${escapeText(activeCourse.name)} Questionbank…</div>`;
 }
 if(id==='past'&&!topic.bankTopic)return back+title(topic.name,activeCourse.name)+coursePicker()+paperLibrary(unit,true);
 const available=forTopic(unit);
 const isSubLink=typeof id==='string'&&id.startsWith('sub-');
 const subLinkNum=isSubLink?id.slice(4):null;
 const linked=!isSubLink?questions.find(item=>item.id===id&&item.course===activeCourse.id&&item.topic===unit):null;
 const key=activeCourse.id+'/'+unit;
 const filters=practicePreferences.get(key)??{section:'all',type:'all',levels:new Set(),view:'all',page:0};
 if(filters.link!==id){
   filters.link=id;
   if(isSubLink){
     filters.section=subLinkNum;
     filters.type='all';
     filters.view='all';
     filters.levels.clear();
   }else if(linked) {
     filters.section=String(linked.subtopic);
     filters.type='all';
     filters.view='all';
     filters.levels.clear();
   }else{
     filters.section='all';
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
 const tSections=activeCourse.rv?subtopicsForTopic(activeCourse,topic):(topic.sections??[]);
 currentPracticeMatches=matches;
 currentPracticeTopic=topic;
 currentPracticeSections=tSections;
 const targetIndex=linked?Math.max(0,matches.indexOf(linked)):0;
 const initialCount=Math.min(matches.length,Math.max(scrollBatchSize,targetIndex+6));
 currentPracticeRendered=initialCount;

 const sectionOptions=tSections.map((section,i)=>`<option value="${section.number??(i+1)}" ${filters.section===String(section.number??(i+1))?'selected':''} ${section.unavailable?'disabled':''}>${escapeText(section.code?`${section.code} · `:``)}${escapeText(section.name)}${section.count?` (${section.count})`:''}${section.unavailable?' (HL only)':''}</option>`).join('');
 const jumpOptions=matches.map((q,i)=>`<option value="${i+1}">Question ${i+1} (${q.marks}m · ${difficultyOf(q)})</option>`).join('');
 const filterBar=`<form class="study-filters" id="study-filters" aria-label="Filter practice questions">
  ${tSections.length?`<label>Subtopic<select name="section"><option value="all">All subtopics</option>${sectionOptions}
  ${hasUltraSection?`<option value="0" ${filters.section==='0'?'selected':''}>Ultra Challenge</option>`:''}</select></label>`:''}
  ${matches.length>1?`<label>Go to Question<select id="study-jump"><option value="">Jump to…</option>${jumpOptions}</select></label>`:''}
  ${topic.bankTopic?`<label>Question type<select name="type"><option value="all">All questions</option><option value="original" ${filters.type==='original'?'selected':''}>Original practice</option><option value="pdf" ${filters.type==='pdf'?'selected':''}>Challenge bank</option></select></label>`:''}
  <fieldset><legend>Difficulty</legend><div class="study-segments">${(activeCourse.rv?['Easy','Medium','Hard']:['Easy','Medium','Hard','Ultra']).map(level=>`<label><input type="checkbox" name="level" value="${level}" ${filters.levels.has(level)?'checked':''}>${level}</label>`).join('')}</div></fieldset>
  <fieldset><legend>Progress</legend><div class="study-segments">${[['all','All'],['complete','Complete'],['incomplete','Incomplete']].map(([value,label])=>`<label><input type="radio" name="view" value="${value}" ${filters.view===value?'checked':''}>${label}</label>`).join('')}</div></fieldset>
 </form>`;
 const cards=Array.from({length:initialCount},(_,i)=>renderPracticeCardAt(i)).join('');
 const activeSubObj=filters.section!=='all'?tSections.find(s=>String(s.number??(tSections.indexOf(s)+1))===filters.section):null;
 const subHeading=activeSubObj?`${activeCourse.name} · ${activeSubObj.name} · ${matches.length} questions`:`${activeCourse.name} · ${available.length} questions`;
 return back+title(topic.name,subHeading)+coursePicker()+rvCourseBar()+filterBar+
 `<p class="study-count muted" id="study-count" tabindex="-1">${matches.length?`${matches.length} question${matches.length===1?'':'s'} · Scroll down to view all`:'No questions match these filters.'}</p>`+
 `<div class="study-cards" id="study-cards">${cards}</div>`+
 `<div id="study-sentinel" class="muted" style="text-align:center;padding:18px 0">${initialCount<matches.length?'Loading more questions as you scroll…':''}</div>`;
}

function setupPractice(unit) {
 if(practiceScrollObserver){practiceScrollObserver.disconnect();practiceScrollObserver=null;}
 const form=get('study-filters');
 if(!form)return;
 const filters=practicePreferences.get(activeCourse.id+'/'+unit);
 form.onchange=event=>{
   const {name,value,checked}=event.target;
   if(!name)return;
   if(name==='level')checked?filters.levels.add(value):filters.levels.delete(value);
   else filters[name]=value;
   filters.page=0;
   render();
   [...get('study-filters').elements].find(control=>control.name===name&&(control.tagName==='SELECT'||control.value===value))?.focus({preventScroll:true});
 };

 const cardsContainer=get('study-cards');
 const sentinel=get('study-sentinel');

 function appendUpTo(targetCount){
   if(!cardsContainer)return;
   const limit=Math.min(currentPracticeMatches.length,targetCount);
   if(limit<=currentPracticeRendered)return;
   let chunk='';
   for(let i=currentPracticeRendered;i<limit;i++)chunk+=renderPracticeCardAt(i);
   currentPracticeRendered=limit;
   cardsContainer.insertAdjacentHTML('beforeend',chunk);
   wirePracticeCards(cardsContainer,filters);
   if(sentinel)sentinel.textContent=currentPracticeRendered<currentPracticeMatches.length?'Loading more questions as you scroll…':'';
 }

 wirePracticeCards(main,filters);

 // Continuous Revision Village-style infinite scroll
 if(sentinel&&currentPracticeRendered<currentPracticeMatches.length){
   practiceScrollObserver=new IntersectionObserver(entries=>{
     if(entries.some(e=>e.isIntersecting)){
       appendUpTo(currentPracticeRendered+scrollBatchSize);
       if(currentPracticeRendered>=currentPracticeMatches.length&&practiceScrollObserver){
         practiceScrollObserver.disconnect();
         practiceScrollObserver=null;
       }
     }
   },{rootMargin:'900px 0px'});
   practiceScrollObserver.observe(sentinel);
 }

 // Go to Question jump selector
 const jump=get('study-jump');
 if(jump){
   jump.onchange=()=>{
     const qNum=Number(jump.value);
     if(!qNum)return;
     if(qNum>currentPracticeRendered)appendUpTo(qNum+4);
     get(`study-q-${qNum}`)?.scrollIntoView({behavior:'smooth',block:'start'});
   };
 }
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
       setCompleted(entry.item.id,true,entry.item);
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
     setCompleted(entry.item.id,false,entry.item);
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
   setCompleted(btn.dataset.uncompleteId,false);
   render();
 });
 main.querySelectorAll('[data-reset-topic]').forEach(btn=>btn.onclick=()=>{
   const unit=Number(btn.dataset.resetTopic);
   if(activeCourse.rv){
     const prefix=`${activeCourse.id}-t${unit}-`;
     for(const id of [...completed])if(id.startsWith(prefix))setCompleted(id,false);
   }else{
     for(const q of forTopic(unit))setCompleted(q.id,false,q);
   }
   render();
 });
 get('reset-course-progress')?.addEventListener('click',()=>{
   if(activeCourse.rv){
     const prefix=`${activeCourse.id}-`;
     for(const id of [...completed])if(id.startsWith(prefix))setCompleted(id,false);
   }else{
     for(const t of visibleTopics())for(const q of forTopic(t.number))setCompleted(q.id,false,q);
   }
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
// ===== 3-Column Revision Village Subjects Mega-Menu =====
const MEGA_GROUPS=[
  {
    id:'math', label:'IB Mathematics', hex:'#0284c7', glyph:'∠',
    subjects:[
      {
        id:'math_aa', label:'IB Math AA', hex:'#0284c7', glyph:'∫',
        columns:[
          {
            heading:'IB Math AA SL',
            links:[
              {label:'Questionbank', course:'aasl', route:'#practice'},
              {label:'Build my Exam', course:'aasl', route:'#exam'},
              {label:'Daily Practice', course:'aasl', route:'#daily'},
              {label:'My Progress', course:'aasl', route:'#progress'},
            ]
          },
          {
            heading:'IB Math AA HL',
            links:[
              {label:'Questionbank (Full)', course:'rv_math_aa_hl', route:'#practice'},
              {label:'Chapters & Ultra', course:'aahl', route:'#practice'},
              {label:'Build my Exam', course:'rv_math_aa_hl', route:'#exam'},
              {label:'Daily Practice', course:'rv_math_aa_hl', route:'#daily'},
              {label:'My Progress', course:'rv_math_aa_hl', route:'#progress'},
            ]
          }
        ]
      },
      {
        id:'math_ai', label:'IB Math AI', hex:'#2563eb', glyph:'Σ',
        columns:[
          {
            heading:'IB Math AI SL',
            links:[
              {label:'Questionbank', course:'aisl', route:'#practice'},
              {label:'Build my Exam', course:'aisl', route:'#exam'},
              {label:'Daily Practice', course:'aisl', route:'#daily'},
              {label:'My Progress', course:'aisl', route:'#progress'},
            ]
          },
          {
            heading:'IB Math AI HL',
            links:[
              {label:'Questionbank', course:'aihl', route:'#practice'},
              {label:'Build my Exam', course:'aihl', route:'#exam'},
              {label:'Daily Practice', course:'aihl', route:'#daily'},
              {label:'My Progress', course:'aihl', route:'#progress'},
            ]
          }
        ]
      }
    ]
  },
  {
    id:'sciences', label:'IB Sciences', hex:'#1e3a8a', glyph:'⚗',
    subjects:[
      {
        id:'chem', label:'Chemistry', hex:'#0d9488', glyph:'C',
        columns:[{
          heading:'IB Chemistry',
          links:[
            {label:'Questionbank', course:'rv_chemistry_hl', route:'#practice'},
            {label:'Build my Exam', course:'rv_chemistry_hl', route:'#exam'},
            {label:'Daily Practice', course:'rv_chemistry_hl', route:'#daily'},
            {label:'My Progress', course:'rv_chemistry_hl', route:'#progress'},
          ]
        }]
      },
      {
        id:'phys', label:'Physics', hex:'#4f46e5', glyph:'Φ',
        columns:[{
          heading:'IB Physics',
          links:[
            {label:'Questionbank', course:'rv_physics_hl', route:'#practice'},
            {label:'Build my Exam', course:'rv_physics_hl', route:'#exam'},
            {label:'Daily Practice', course:'rv_physics_hl', route:'#daily'},
            {label:'My Progress', course:'rv_physics_hl', route:'#progress'},
          ]
        }]
      }
    ]
  },
  {
    id:'ind_soc', label:'IB Individuals & Societies', hex:'#b91c1c', glyph:'🌐',
    subjects:[
      {
        id:'econ', label:'Economics', hex:'#b45309', glyph:'📈',
        columns:[{
          heading:'IB Economics',
          links:[
            {label:'Questionbank', course:'rv_economics_hl', route:'#practice'},
            {label:'Build my Exam', course:'rv_economics_hl', route:'#exam'},
            {label:'Daily Practice', course:'rv_economics_hl', route:'#daily'},
            {label:'My Progress', course:'rv_economics_hl', route:'#progress'},
          ]
        }]
      },
      {
        id:'bus', label:'Business Management', hex:'#0369a1', glyph:'💼',
        columns:[{
          heading:'IB Business Management',
          links:[
            {label:'Questionbank', course:'rv_business_hl', route:'#practice'},
            {label:'Build my Exam', course:'rv_business_hl', route:'#exam'},
            {label:'Daily Practice', course:'rv_business_hl', route:'#daily'},
            {label:'My Progress', course:'rv_business_hl', route:'#progress'},
          ]
        }]
      }
    ]
  },
  {
    id:'english', label:'IB English', hex:'#581c87', glyph:'📖',
    subjects:[
      {
        id:'eng_ll', label:'English Lang & Lit', hex:'#7c3aed', glyph:'Aa',
        columns:[{
          heading:'English Lang & Lit',
          links:[
            {label:'Case Studies', course:'rv_english_sl', route:'#practice'},
            {label:'Build my Exam', course:'rv_english_sl', route:'#exam'},
            {label:'Daily Practice', course:'rv_english_sl', route:'#daily'},
            {label:'My Progress', course:'rv_english_sl', route:'#progress'},
          ]
        }]
      }
    ]
  }
];
let megaGroupId='math';
let megaSubjectId='math_aa';

function renderSubjectsMegaMenu(){
 const subMenu=get('rv-subjects-menu');
 if(!subMenu)return;
 const grp=MEGA_GROUPS.find(g=>g.id===megaGroupId)??MEGA_GROUPS[0];
 const sub=grp.subjects.find(s=>s.id===megaSubjectId)??grp.subjects[0];
 megaSubjectId=sub.id;

 const col1=MEGA_GROUPS.map(g=>`<button type="button" class="rv-mega-group-btn ${g.id===grp.id?'active':''}" data-mega-group="${g.id}"><span class="rv-hex-badge" style="--hex:${g.hex}">${g.glyph}</span><span>${g.label}</span><span class="rv-mega-chevron">›</span></button>`).join('');
 const col2=grp.subjects.map(s=>`<button type="button" class="rv-mega-sub-btn ${s.id===sub.id?'active':''}" data-mega-sub="${s.id}"><span class="rv-sub-square" style="--hex:${s.hex}">${s.glyph}</span><span>${s.label}</span><span class="rv-mega-chevron">›</span></button>`).join('');
 const col3=sub.columns.map(col=>`<div class="rv-mega-course-col"><h4>${col.heading}</h4>${col.links.map(l=>`<button type="button" class="rv-mega-link" data-mega-course="${l.course}" data-mega-route="${l.route}">${l.label}</button>`).join('')}</div>`).join('');

 subMenu.innerHTML=`<div class="rv-mega-col">${col1}</div><div class="rv-mega-col">${col2}</div><div class="rv-mega-col rv-mega-detail">${col3}</div>`;

 subMenu.querySelectorAll('[data-mega-group]').forEach(btn=>{
   const activate=()=>{megaGroupId=btn.dataset.megaGroup;megaSubjectId=MEGA_GROUPS.find(g=>g.id===megaGroupId).subjects[0].id;renderSubjectsMegaMenu();};
   btn.onmouseenter=activate;
   btn.onclick=activate;
 });
 subMenu.querySelectorAll('[data-mega-sub]').forEach(btn=>{
   const activate=()=>{megaSubjectId=btn.dataset.megaSub;renderSubjectsMegaMenu();};
   btn.onmouseenter=activate;
   btn.onclick=activate;
 });
 subMenu.querySelectorAll('[data-mega-course]').forEach(btn=>btn.onclick=()=>{
   const cId=btn.dataset.megaCourse;
   const target=allCourses.find(c=>c.id===cId)??courses[0];
   activeCourse=target;
   if(isMathCourse(target))lastMathTrack=target.id;
   save('mathprep-course',activeCourse.id);
   subMenu.hidden=true;
   get('rv-subjects-btn')?.setAttribute('aria-expanded','false');
   if(location.hash===btn.dataset.megaRoute)render();
   else location.hash=btn.dataset.megaRoute;
 });
}

// ===== Build my Exam (Revision Village Open Study + Timed Exam Mode + Review) =====
const MARKS_RANGES=['1-10','11-20','21-30','31-40','41-50','51-60','61-70','71-80','81-90','91-100','100-110'];
const TIME_OPTIONS=[0,15,30,45,60,75,90,105,120,135,150,165,180];
const examConfig={
 setupOpen:true,
 difficulty:'Medium',
 marksRange:'21-30',
 topicMode:'all',
 customTopics:new Set(),
 calcFilter:new Set(),
 mode:'open',
 maxMinutes:30,
 showTimer:true,
 examTitle:'',
 courseKey:'',
};
let activeExam=null;
let examTimerInterval=null;

function stopExamTimer(){
 if(examTimerInterval){clearInterval(examTimerInterval);examTimerInterval=null;}
}
function formatClock(totalSec){
 const s=Math.max(0,Math.floor(totalSec));
 const hh=String(Math.floor(s/3600)).padStart(2,'0');
 const mm=String(Math.floor((s%3600)/60)).padStart(2,'0');
 const ss=String(s%60).padStart(2,'0');
 return `${hh} : ${mm} : ${ss}`;
}
function generateExamQuestions(){
 const allTopics=visibleTopics();
 const allowedTopics=examConfig.topicMode==='custom'&&examConfig.customTopics.size
   ? examConfig.customTopics
   : new Set(allTopics.map(t=>t.number));
 const pool=practiceQuestions.filter(q=>{
   if(q.course!==activeCourse.id)return false;
   if(!allowedTopics.has(q.topic))return false;
   if(examConfig.calcFilter.size&&q.calculator&&!examConfig.calcFilter.has(q.calculator))return false;
   return true;
 });
 if(!pool.length)return [];
 const [lo,hi]=examConfig.marksRange.split('-').map(Number);
 const rankDiff=q=>{
   if(examConfig.difficulty==='Any')return 0;
   const d=difficultyOf(q);
   if(d===examConfig.difficulty)return 0;
   if(d==='Medium'||examConfig.difficulty==='Medium')return 1;
   return 2;
 };
 const ordered=[...shuffled(pool)].sort((a,b)=>rankDiff(a)-rankDiff(b));
 const picked=[];
 let sum=0;
 for(const q of ordered){
   const m=Math.max(1,Number(q.marks)||4);
   if(sum>=lo&&sum+m>hi)continue;
   if(sum+m<=hi+3||picked.length===0){
     picked.push(q);
     sum+=m;
   }
   if(sum>=lo&&sum<=hi)break;
 }
 return picked;
}

function exam(){
 if(activeCourse.rv&&!isRvCourseLoaded(activeCourse.id)){
   ensureRvCourseLoaded(activeCourse.id,questions,practiceQuestions).then(()=>render());
   return title('Build my Exam',activeCourse.name)+coursePicker()+`<div class="panel rv-loading">Loading ${escapeText(activeCourse.name)} Questionbank…</div>`;
 }
 if(examConfig.courseKey!==activeCourse.id){
   examConfig.courseKey=activeCourse.id;
   examConfig.customTopics=new Set(visibleTopics().map(t=>t.number));
   if(!examConfig.examTitle)examConfig.examTitle=`${activeCourse.name} Practice Exam`;
 }

 // 1. Active Timed Exam Mode (not yet submitted)
 if(activeExam&&activeExam.mode==='exam'&&!activeExam.submitted){
   const q=activeExam.questions[activeExam.currentIdx];
   const answeredCount=activeExam.questions.filter(item=>(activeExam.answers[item.id]||'').trim().length>0).length;
   const pct=Math.round((answeredCount/activeExam.questions.length)*100);
   const rem=activeExam.maxMinutes>0?Math.max(0,activeExam.maxMinutes*60-activeExam.elapsedSec):activeExam.elapsedSec;
   const timerLabel=activeExam.maxMinutes>0?`Remaining ${formatClock(rem)}`:`Elapsed ${formatClock(rem)}`;
   const isLow=activeExam.maxMinutes>0&&rem<=180;
   const pills=activeExam.questions.map((item,i)=>{
     const isAns=(activeExam.answers[item.id]||'').trim().length>0;
     return `<button type="button" class="exam-q-pill ${isAns?'answered':''} ${i===activeExam.currentIdx?'current':''}" data-exam-jump="${i}">Q${i+1}</button>`;
   }).join('');
   return `<div class="exam-live-bar">
     <div><strong>${escapeText(activeExam.title)}</strong> <span class="tag">${escapeText(activeExam.courseName)}</span> <span class="tag">${activeExam.totalMarks} marks</span></div>
     <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
       ${activeExam.showTimer&&!activeExam.timerHidden?`<span class="exam-timer-pill ${isLow?'low':''}" id="exam-timer-pill"><span id="exam-timer-text">${timerLabel}</span><button type="button" class="icon-button" id="exam-hide-timer" style="width:22px;height:22px;font-size:11px" title="Hide timer">✕</button></span>`:(activeExam.showTimer?`<button type="button" class="secondary sg-mini-btn" id="exam-show-timer">Show timer</button>`:'')}
       <button type="button" class="secondary" id="exam-overview-btn">Overview (${answeredCount}/${activeExam.questions.length})</button>
       <button type="button" class="secondary" id="exam-exit-btn">Exit</button>
     </div>
   </div>
   <article class="panel study-card">
     <header class="study-card-heading">
       <div><p class="study-section">${escapeText(q.topicName||activeExam.courseName)}</p><h2 class="question-title">Question ${activeExam.currentIdx+1} of ${activeExam.questions.length}</h2></div>
       <div class="study-metadata">${q.calculator?`<span class="tag">${escapeText(q.calculator)}</span>`:''}<span class="tag">Maximum mark: ${q.marks}</span></div>
     </header>
     <div class="study-problem">${questionBody(q)}
       <div class="exam-answer-box">
         <label for="exam-answer-input">Your Answer / Working</label>
         <textarea id="exam-answer-input" placeholder="Type your solution steps or final answer here…">${escapeText(activeExam.answers[q.id]||'')}</textarea>
       </div>
     </div>
   </article>
   <nav class="exam-bottom-nav" aria-label="Exam navigation">
     <div style="display:flex;align-items:center;gap:10px;min-width:140px"><progress value="${answeredCount}" max="${activeExam.questions.length}" style="width:110px;accent-color:var(--primary-bright)"></progress><span class="muted">${pct}%</span></div>
     <div class="exam-q-pills">
       <button type="button" class="secondary sg-mini-btn" data-exam-jump="0" ${activeExam.currentIdx===0?'disabled':''}>«</button>
       <button type="button" class="secondary sg-mini-btn" data-exam-step="-1" ${activeExam.currentIdx===0?'disabled':''}>‹</button>
       ${pills}
       <button type="button" class="secondary sg-mini-btn" data-exam-step="1" ${activeExam.currentIdx===activeExam.questions.length-1?'disabled':''}>›</button>
       <button type="button" class="secondary sg-mini-btn" data-exam-jump="${activeExam.questions.length-1}" ${activeExam.currentIdx===activeExam.questions.length-1?'disabled':''}>»</button>
     </div>
     <button type="button" class="primary" id="exam-submit-open">Submit Exam</button>
   </nav>
   <dialog id="exam-overview-modal"><div class="dialog-top"><h2>Question Overview</h2><form method="dialog"><button class="icon-button">✕</button></form></div>
     <div class="exam-overview-grid">${activeExam.questions.map((item,i)=>{
       const isAns=(activeExam.answers[item.id]||'').trim().length>0;
       return `<button type="button" class="exam-overview-row ${i===activeExam.currentIdx?'current':''}" data-exam-overview-jump="${i}"><span>Question ${i+1} · ${item.marks} marks</span><span class="tag">${isAns?'Answered':'Unanswered'}</span></button>`;
     }).join('')}</div>
   </dialog>
   <dialog id="exam-submit-modal"><div class="dialog-top"><h2>Submit Assessment?</h2><form method="dialog"><button class="icon-button">✕</button></form></div>
     <div id="exam-submit-body" style="margin:14px 0"></div>
     <div class="actions"><button type="button" class="primary" id="exam-confirm-submit">Yes, Submit</button><button type="button" class="secondary" id="exam-cancel-submit">Cancel</button></div>
   </dialog>`;
 }

 // 2. Exam Mode Submitted -> Review Summary Screen
 if(activeExam&&activeExam.mode==='exam'&&activeExam.submitted){
   const attempted=activeExam.questions.filter(q=>(activeExam.answers[q.id]||'').trim().length>0).length;
   const selfTotal=activeExam.questions.reduce((s,q)=>s+(Number(activeExam.scores[q.id])||0),0);
   const pct=activeExam.totalMarks?Math.round((selfTotal/activeExam.totalMarks)*100):0;
   const accordions=activeExam.questions.map((q,i)=>{
     const diff=difficultyOf(q);
     const ans=(activeExam.answers[q.id]||'').trim();
     const sc=activeExam.scores[q.id]??0;
     return `<details class="exam-review-acc" ${i===0?'open':''}>
       <summary>
         <span>Q${i+1} · ${escapeText(q.topicName||activeExam.courseName)}</span>
         <span><span class="difficulty-pill ${diff.toLowerCase()}">${diff}</span> <span class="tag">${sc} / ${q.marks} marks</span></span>
       </summary>
       <div class="exam-review-body">
         <div style="margin-top:14px">${questionBody(q)}</div>
         <div class="solution"><strong>Your Submitted Answer</strong><p style="margin-top:6px;white-space:pre-wrap">${ans?escapeText(ans):'<em class="muted">No answer submitted.</em>'}</p></div>
         <div class="solution"><strong>Mark Scheme</strong><div style="margin-top:8px">${workedSolution(q)}</div></div>
         <div class="exam-self-mark">
           <label for="self-score-${i}"><strong>Self-Mark Score:</strong></label>
           <input type="number" id="self-score-${i}" min="0" max="${q.marks}" value="${sc}" data-self-score="${q.id}">
           <span class="muted">/ ${q.marks} marks</span>
           ${q.course?.startsWith('rv_')?`<button type="button" class="secondary sg-mini-btn" data-rv-modal="${q.id}" style="margin-left:auto">Split View</button>`:''}
         </div>
       </div>
     </details>`;
   }).join('');
   return `<div class="exam-setup-head">
     <div><h1>${escapeText(activeExam.title)} — Review</h1><p class="muted">Completed ${escapeText(activeExam.submittedAt)} · ${escapeText(activeExam.courseName)}</p></div>
     <div class="actions" style="margin:0"><button type="button" class="primary" id="exam-new-btn">Build Another Exam</button><a class="secondary" href="#dashboard">Return to Dashboard</a></div>
   </div>
   <div class="exam-stats-grid">
     <div class="exam-stat-card"><small>Questions Attempted</small><strong>${attempted} / ${activeExam.questions.length}</strong></div>
     <div class="exam-stat-card"><small>Self-Marked Score</small><strong id="exam-total-score">${selfTotal} / ${activeExam.totalMarks} (${pct}%)</strong></div>
     <div class="exam-stat-card"><small>Time Limit</small><strong>${activeExam.maxMinutes?`${activeExam.maxMinutes} min`:'Untimed'}</strong></div>
     <div class="exam-stat-card"><small>Time Spent</small><strong>${formatClock(activeExam.elapsedSec)}</strong></div>
   </div>
   ${accordions}`;
 }

 // 3. Setup Panel + Open Study Generated Questions
 const allTopics=visibleTopics();
 const hasCalc=practiceQuestions.some(q=>q.course===activeCourse.id&&q.calculator);
 const setupBody=examConfig.setupOpen?`
   <div class="exam-grid">
     <label class="exam-field">Target Difficulty *
       <select id="exam-diff">${['Any','Easy','Medium','Hard'].map(d=>`<option value="${d}" ${examConfig.difficulty===d?'selected':''}>${d}</option>`).join('')}</select>
     </label>
     <label class="exam-field">Marks Range *
       <select id="exam-marks">${MARKS_RANGES.map(r=>`<option value="${r}" ${examConfig.marksRange===r?'selected':''}>${r.replace('-',' – ')} marks</option>`).join('')}</select>
     </label>
     <label class="exam-field">Topics *
       <select id="exam-topic-mode"><option value="all" ${examConfig.topicMode==='all'?'selected':''}>All Topics (${allTopics.length})</option><option value="custom" ${examConfig.topicMode==='custom'?'selected':''}>Custom Selection (${examConfig.customTopics.size} selected)</option></select>
     </label>
   </div>
   ${examConfig.topicMode==='custom'?`<div class="exam-topic-box">
     <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
       <strong>Select Topics (${examConfig.customTopics.size} of ${allTopics.length} selected)</strong>
       <div style="display:flex;gap:8px"><button type="button" class="secondary sg-mini-btn" id="exam-topics-all">Select All</button><button type="button" class="secondary sg-mini-btn" id="exam-topics-none">Clear</button></div>
     </div>
     <div class="exam-topic-checks">${allTopics.map(t=>`<label class="exam-check-pill"><input type="checkbox" data-exam-topic="${t.number}" ${examConfig.customTopics.has(t.number)?'checked':''}><span>${escapeText(t.name)}</span></label>`).join('')}</div>
   </div>`:''}
   ${hasCalc?`<div class="exam-topic-box" style="margin-top:12px"><strong>Calculator Filter (Optional)</strong>
     <div class="exam-topic-checks" style="margin-top:8px">${['Calculator','No Calculator'].map(c=>`<label class="exam-check-pill"><input type="checkbox" data-exam-calc="${c}" ${examConfig.calcFilter.has(c)?'checked':''}><span>${c}</span></label>`).join('')}</div>
   </div>`:''}
   <div class="exam-mode-cards">
     <label class="exam-mode-card"><input type="radio" name="exam-mode" value="open" ${examConfig.mode==='open'?'checked':''}><span><strong>Open Study</strong><small>Feedback as you go! Mark schemes and completion tracking on every question.</small></span></label>
     <label class="exam-mode-card"><input type="radio" name="exam-mode" value="exam" ${examConfig.mode==='exam'?'checked':''}><span><strong>Exam Mode</strong><small>Test yourself in exam-like conditions with a timer, answer boxes, and end-of-exam review.</small></span></label>
   </div>
   ${examConfig.mode==='exam'?`<div class="exam-mode-opts">
     <label class="exam-field">Exam Title *<input type="text" id="exam-title-input" value="${escapeText(examConfig.examTitle||`${activeCourse.name} Practice Exam`)}" placeholder="e.g. Calculus Revision Test"></label>
     <label class="exam-field">Maximum Time
       <select id="exam-max-min">${TIME_OPTIONS.map(m=>`<option value="${m}" ${examConfig.maxMinutes===m?'selected':''}>${m===0?'None (Stopwatch)':`${m} minutes`}</option>`).join('')}</select>
     </label>
     <label class="exam-check-pill" style="min-height:40px"><input type="checkbox" id="exam-show-timer-chk" ${examConfig.showTimer?'checked':''}><span>${examConfig.maxMinutes>0?'Show countdown':'Show stopwatch'}</span></label>
   </div>`:''}
   <div class="actions"><button type="button" class="primary" id="exam-build-btn">Build Exam ${icon('arrow')}</button></div>
 `:'';

 const openStudyList=activeExam&&activeExam.mode==='open'?`
   <div class="rv-course-bar" style="margin-top:20px">
     <div><strong>${escapeText(activeExam.title)}</strong><div class="muted">${activeExam.questions.length} questions · ${activeExam.totalMarks} total marks · Open Study Mode</div></div>
     <button type="button" class="secondary" id="exam-regen-btn">Regenerate</button>
   </div>
   <div class="study-cards">${activeExam.questions.map((q,i)=>questionCard(q,`Question ${i+1}`,'',q.topicName||activeExam.courseName)).join('')}</div>
 `:'';

 return `<div class="exam-setup-head">
   <div><h1>Build my Exam</h1><p class="muted">Generate a custom exam by difficulty, mark budget, topics, and study or timed exam mode.</p></div>
   <a class="text-link" href="#dashboard">← Return to Dashboard</a>
 </div>
 ${coursePicker()}
 <section class="panel">
   <div class="exam-setup-head" style="margin-bottom:${examConfig.setupOpen?'8px':'0'}">
     <h2>My Exam Setup</h2>
     <button type="button" class="secondary sg-mini-btn" id="exam-toggle-setup">${examConfig.setupOpen?'Close Setup':'Open Setup'}</button>
   </div>
   ${setupBody}
 </section>
 ${openStudyList}`;
}

function setupExam(){
 stopExamTimer();
 // Open Study & Review Modal / Markscheme / Complete handlers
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
   setCompleted(id,!completed.has(id));
   button.setAttribute('aria-pressed',String(completed.has(id)));
   button.title=completed.has(id)?'Click to mark incomplete':'Mark this question complete';
   button.textContent=completed.has(id)?'✓ Completed · Undo':'Mark complete';
 });

 // Setup form controls
 get('exam-toggle-setup')?.addEventListener('click',()=>{examConfig.setupOpen=!examConfig.setupOpen;render();});
 get('exam-diff')?.addEventListener('change',e=>{examConfig.difficulty=e.target.value;});
 get('exam-marks')?.addEventListener('change',e=>{examConfig.marksRange=e.target.value;});
 get('exam-topic-mode')?.addEventListener('change',e=>{examConfig.topicMode=e.target.value;render();});
 get('exam-topics-all')?.addEventListener('click',()=>{examConfig.customTopics=new Set(visibleTopics().map(t=>t.number));render();});
 get('exam-topics-none')?.addEventListener('click',()=>{examConfig.customTopics.clear();render();});
 main.querySelectorAll('[data-exam-topic]').forEach(chk=>chk.onchange=()=>{
   const n=Number(chk.dataset.examTopic);
   chk.checked?examConfig.customTopics.add(n):examConfig.customTopics.delete(n);
   render();
 });
 main.querySelectorAll('[data-exam-calc]').forEach(chk=>chk.onchange=()=>{
   const v=chk.dataset.examCalc;
   chk.checked?examConfig.calcFilter.add(v):examConfig.calcFilter.delete(v);
 });
 main.querySelectorAll('input[name="exam-mode"]').forEach(r=>r.onchange=()=>{examConfig.mode=r.value;render();});
 get('exam-title-input')?.addEventListener('input',e=>{examConfig.examTitle=e.target.value;});
 get('exam-max-min')?.addEventListener('change',e=>{examConfig.maxMinutes=Number(e.target.value);render();});
 get('exam-show-timer-chk')?.addEventListener('change',e=>{examConfig.showTimer=e.target.checked;});

 const buildExam=()=>{
   const picked=generateExamQuestions();
   if(!picked.length){alert('No questions match the selected topics/filters. Try selecting more topics.');return;}
   const totalMarks=picked.reduce((s,q)=>s+(Number(q.marks)||4),0);
   const titleTxt=(examConfig.examTitle||`${activeCourse.name} Practice Exam`).trim();
   activeExam={
     mode:examConfig.mode,
     title:titleTxt,
     courseName:activeCourse.name,
     courseId:activeCourse.id,
     questions:picked,
     totalMarks,
     maxMinutes:examConfig.maxMinutes,
     showTimer:examConfig.showTimer,
     elapsedSec:0,
     currentIdx:0,
     answers:{},
     scores:{},
     submitted:false,
     submittedAt:'',
     timerHidden:false,
   };
   examConfig.setupOpen=false;
   render();
   window.scrollTo(0,0);
 };
 get('exam-build-btn')?.addEventListener('click',buildExam);
 get('exam-regen-btn')?.addEventListener('click',buildExam);

 // Active Timed Exam Mode handlers
 if(activeExam&&activeExam.mode==='exam'&&!activeExam.submitted){
   const q=activeExam.questions[activeExam.currentIdx];
   get('exam-answer-input')?.addEventListener('input',e=>{activeExam.answers[q.id]=e.target.value;});
   main.querySelectorAll('[data-exam-jump]').forEach(btn=>btn.onclick=()=>{activeExam.currentIdx=Number(btn.dataset.examJump);render();window.scrollTo(0,0);});
   main.querySelectorAll('[data-exam-step]').forEach(btn=>btn.onclick=()=>{activeExam.currentIdx=Math.max(0,Math.min(activeExam.questions.length-1,activeExam.currentIdx+Number(btn.dataset.examStep)));render();window.scrollTo(0,0);});
   get('exam-hide-timer')?.addEventListener('click',()=>{activeExam.timerHidden=true;render();});
   get('exam-show-timer')?.addEventListener('click',()=>{activeExam.timerHidden=false;render();});
   get('exam-exit-btn')?.addEventListener('click',()=>{stopExamTimer();activeExam=null;examConfig.setupOpen=true;render();});

   const ovModal=get('exam-overview-modal');
   get('exam-overview-btn')?.addEventListener('click',()=>ovModal?.showModal());
   ovModal?.querySelectorAll('[data-exam-overview-jump]').forEach(btn=>btn.onclick=()=>{
     ovModal.close();
     activeExam.currentIdx=Number(btn.dataset.examOverviewJump);
     render();window.scrollTo(0,0);
   });

   const subModal=get('exam-submit-modal');
   get('exam-submit-open')?.addEventListener('click',()=>{
     const missing=activeExam.questions.map((item,i)=>({i,item})).filter(({item})=>!(activeExam.answers[item.id]||'').trim());
     const missMarks=missing.reduce((s,{item})=>s+(Number(item.marks)||4),0);
     get('exam-submit-body').innerHTML=missing.length
       ? `<p>You have <strong>${missing.length} unanswered question${missing.length===1?'':'s'}</strong> (${missMarks} marks):</p><p class="muted" style="margin-top:6px">${missing.map(({i,item})=>`Q${i+1} [${item.marks}]`).join(', ')}</p>`
       : `<p>All <strong>${activeExam.questions.length} questions</strong> have answers entered. Ready to submit and view mark schemes?</p>`;
     subModal?.showModal();
   });
   get('exam-cancel-submit')?.addEventListener('click',()=>subModal?.close());
   get('exam-confirm-submit')?.addEventListener('click',()=>{
     subModal?.close();
     stopExamTimer();
     activeExam.submitted=true;
     activeExam.submittedAt=new Date().toLocaleString();
     render();window.scrollTo(0,0);
   });

   // 1-second timer tick (updates DOM text directly so textarea focus is never lost)
   examTimerInterval=setInterval(()=>{
     if(!activeExam||activeExam.submitted){stopExamTimer();return;}
     activeExam.elapsedSec+=1;
     const txt=get('exam-timer-text');
     const pill=get('exam-timer-pill');
     if(activeExam.maxMinutes>0){
       const rem=Math.max(0,activeExam.maxMinutes*60-activeExam.elapsedSec);
       if(txt)txt.textContent=`Remaining ${formatClock(rem)}`;
       if(pill)pill.classList.toggle('low',rem<=180);
       if(rem===0){
         stopExamTimer();
         activeExam.submitted=true;
         activeExam.submittedAt=new Date().toLocaleString()+' (Time up)';
         render();
       }
     }else if(txt){
       txt.textContent=`Elapsed ${formatClock(activeExam.elapsedSec)}`;
     }
   },1000);
 }

 // Review Screen handlers
 get('exam-new-btn')?.addEventListener('click',()=>{stopExamTimer();activeExam=null;examConfig.setupOpen=true;render();});
 main.querySelectorAll('[data-self-score]').forEach(inp=>inp.oninput=()=>{
   if(!activeExam)return;
   const id=inp.dataset.selfScore;
   const max=Number(inp.max)||0;
   const val=Math.max(0,Math.min(max,Number(inp.value)||0));
   activeExam.scores[id]=val;
   const total=activeExam.questions.reduce((s,q)=>s+(Number(activeExam.scores[q.id])||0),0);
   const pct=activeExam.totalMarks?Math.round((total/activeExam.totalMarks)*100):0;
   const el=get('exam-total-score');
   if(el)el.textContent=`${total} / ${activeExam.totalMarks} (${pct}%)`;
 });
}

function render(){
 stopExamTimer();
 if(practiceScrollObserver){practiceScrollObserver.disconnect();practiceScrollObserver=null;}
 let [view='dashboard',part,id]=(location.hash.slice(1)||'dashboard').split('/');
 if(view!=='practice-set'&&!navItems.some(item=>item[0]===view))view='dashboard';
 if(view==='checker'&&part){
   if(part.startsWith('rv_')){
     const cId=part.split('-t')[0];
     const foundCourse=allCourses.find(c=>c.id===cId);
     if(foundCourse){activeCourse=foundCourse;save('mathprep-course',activeCourse.id);}
   }else{
     const q=questions.find(item=>item.id===part);
     if(q){activeCourse=allCourses.find(c=>c.id===q.course)??activeCourse;save('mathprep-course',activeCourse.id);}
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
 renderSubjectsMegaMenu();
 main.innerHTML=({dashboard,'practice-set':()=>title('10-question practice',activeCourse.name)+
   (part==='setup'?'':'<p class="daily-modes"><a class="text-link" href="#practice-set/setup">Set options</a></p>')+
   tenQuestionView(part==='setup'),practice:()=>practice(Number(part),id),exam,papers:()=>papers(part),daily:()=>daily(part,id),checker:()=>checker(part),progress})[view]();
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
 if(view==='exam')setupExam();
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
  if(location.hash==='#auth'){openAuthOverlay(false);return;}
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
  if(themeBtn)themeBtn.textContent=mode==='dark'?'☼':'☾';
}
applyTheme(localStorage.getItem('rv-theme')==='dark'?'dark':'light');
if(themeBtn)themeBtn.onclick=()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');

// Tactile Click Ripple on Buttons & Interactive Cards
document.addEventListener('pointerdown',event=>{
  const target=event.target.closest('.primary,.secondary,.rv-nav-link,.rv-theme-btn,.icon-button,.course,.rv-subject-card,.topic-card,.rv-dropdown-item,.sg-math-pill,.rv-open-study-btn');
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

// True 3D Three.js Pantheon Opening Scene (powered by /intro3d.mjs)
let activeIntroHandle=null;
async function playArchitecturalIntro(force=false){
  const intro=get('sg-intro');
  if(!intro)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let seen=false;
  try{seen=Boolean(sessionStorage.getItem('sg-intro-seen'));}catch{}
  if(!force&&(reduced||seen)){
    document.documentElement.classList.remove('sg-intro-active');
    document.body.classList.remove('sg-intro-active');
    return;
  }
  if(activeIntroHandle){try{activeIntroHandle.skip();}catch{}activeIntroHandle=null;}

  document.documentElement.classList.add('sg-intro-active');
  document.body.classList.add('sg-intro-active');
  intro.hidden=false;
  intro.classList.remove('sg-intro-exit');

  let finished=false;
  let abortedBeforeLoad=false;
  const finish=()=>{
    if(finished)return;
    finished=true;
    activeIntroHandle=null;
    try{sessionStorage.setItem('sg-intro-seen','1');}catch{}
    intro.hidden=true;
    intro.classList.remove('sg-intro-exit');
    document.documentElement.classList.remove('sg-intro-active');
    document.body.classList.remove('sg-intro-active');
    window.removeEventListener('keydown',onKey);
  };
  const onSkip=()=>{
    if(finished)return;
    abortedBeforeLoad=true;
    if(activeIntroHandle?.skip){
      activeIntroHandle.skip();
      setTimeout(finish,520);
    }else{
      finish();
    }
  };
  const onKey=e=>{if(e.key==='Escape')onSkip();};
  const skipBtn=get('sg-intro-skip');
  if(skipBtn)skipBtn.onclick=onSkip;
  window.addEventListener('keydown',onKey);

  try{
    const {playIntro3D}=await import('/intro3d.mjs?v=4');
    if(abortedBeforeLoad||finished){finish();return;}
    const handle=playIntro3D({container:intro,onComplete:finish});
    activeIntroHandle=handle;
  }catch(err){
    console.warn('[ScholarGrid] 3D intro fallback:',err);
    finish();
  }
}
playArchitecturalIntro(false);
get('sg-replay-intro')?.addEventListener('click',()=>playArchitecturalIntro(true));

// Hidden VIS Student Auth (@student.vis.ac.at) — active when server sets REQUIRE_VIS_AUTH=true or previewed via #auth
let authRequired=false;
let allowAnyEmail=false;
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

  get('sg-auth-close')?.addEventListener('click',()=>{closeAuthOverlay();if(location.hash==='#auth'||location.pathname==='/test')history.replaceState(null,'','/#dashboard');});
  get('sg-auth-back')?.addEventListener('click',()=>{codeForm.hidden=true;emailForm.hidden=false;statusEl.textContent='';});

  emailForm.onsubmit=async e=>{
    e.preventDefault();
    const email=get('sg-auth-email').value.trim().toLowerCase();
    const validFormat=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if(!validFormat){
      statusEl.textContent='Please enter a valid email address.';
      return;
    }
    const btn=get('sg-auth-send');
    btn.disabled=true;statusEl.textContent=allowAnyEmail?'Requesting confirmation code…':'Sending verification code…';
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
      if(location.hash==='#auth'||location.pathname==='/test')history.replaceState(null,'','/#dashboard');
      render();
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
    allowAnyEmail=Boolean(cfg.allowAnyEmail);
    if(allowAnyEmail){
      const hint=document.querySelector('.sg-auth-hint');
      const sendBtn=get('sg-auth-send');
      if(hint)hint.innerHTML='Test mode: enter <strong>any email</strong> (or a <strong>@student.vis.ac.at</strong> email) and confirm the 6-digit code on Render.';
      if(sendBtn)sendBtn.textContent='Request confirmation code →';
    }
    if(me.authenticated){
      if(greeting)greeting.innerHTML=`Hi, <strong>${escapeText(me.name)}</strong>`;
      if(logoutBtn)logoutBtn.hidden=false;
    }else if(authRequired||location.hash==='#auth'||location.pathname==='/test'){
      openAuthOverlay(false);
    }
  }catch{}
})();

render();
