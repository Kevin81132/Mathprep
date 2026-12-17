import {pastPapers} from './archive-data.mjs';
import {paperText} from './paper-text.mjs';

const rewrites={
  'math-aasl-paper-1-tza-ef379c970ea73150:8':
    'Let f(x) = ax³ + bx² + cx + d, where x, a, b, c and d are real. Its graph has a point of inflection at (−2, −2c + d + 24).\n\n(a) Show that a = 3/2 and b = 9. [6 marks]\n\nThe tangents at x = −3 and x = k are horizontal.\n\n(b) (i) Show that c = 27/2.\n(ii) Find k.\n(iii) Determine whether f has a local maximum or minimum at x = k. Justify your answer. [7 marks]\n\n(c) Let P be the point where the graph crosses the y-axis. Show that the tangent at x = −3 passes through P. [2 marks]',
  'mathematics-analysis-and-approaches-paper-1-tz1-hl-015817202a3b04d8:1':
    'An arithmetic sequence starts at 36, and its fifth term is 12.\n\n(a) Find its 13th term. [4 marks]\n\n(b) The sum of its first n terms is zero. Find the positive integer n. [2 marks]',
  'mathematics-analysis-and-approaches-paper-1-tz1-hl-015817202a3b04d8:7':
    'Consider the differential equation dy/dx = y² cos²(x), where y ≠ 0. Its solutions can be written as y = a / (2x + sin(2x) + b), where a is an integer and b is a real number.\n\n(a) Solve the differential equation and determine a. [6 marks]\n\n(b) If y = 1 when x = π/2, determine b. [2 marks]',
  'mathematics-analysis-and-approaches-paper-2-tz1-hl-bce7b9beaeeb07c3:7':
    'Machine A makes defective semiconductors 10% of the time, and machine B makes defective semiconductors 5% of the time. A single machine is chosen at random, with each machine equally likely, to make ten semiconductors.\n\n(a) Find the probability that exactly two are defective. [4 marks]\n\n(b) Given that exactly two are defective, find the probability that machine A made them. [3 marks]'
};

export const paperQuestions=new Map(pastPapers.flatMap(paper=>paper.questions.map(question=>{
  const id=paper.url.split('/').at(-1)+':'+question.n;
  const rewritten=Object.hasOwn(rewrites,id);
  const extracted=paperText[id];
  return [id,{id,paper,question,rewritten,text:rewritten?{text:rewrites[id],daily:true,visual:false}:extracted}];
})));

export function paperQuestionId(paper,question){
  return paper.url.split('/').at(-1)+':'+question.n;
}

export function paperQuestionUrl(paper,question){
  return paper.pdf?`${paper.pdf}#page=${question.p}`:paper.url;
}
