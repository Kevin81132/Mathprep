import assert from 'node:assert/strict';
import {practiceQuestions, topicsFor} from './public/bank.mjs';

const bank = practiceQuestions.filter(question => question.bankCode && !question.originalTopic && !question.difficulty);
assert.equal(bank.length, 282);
assert.equal(new Set(bank.map(question => question.id)).size, bank.length);
const topics = topicsFor('aahl').filter(topic => topic.bankTopic);
assert.equal(topics.length, 6);
assert.equal(topics.flatMap(topic => topic.sections).length, 47);

console.log('Topic,Subsection,Questions');
for (const topic of topics) {
  topic.sections.forEach((section, index) => {
    const questions = bank.filter(question => question.topic === topic.number && question.subtopic === index + 1);
    assert.equal(questions.length, 6);
    for (const question of questions) {
      assert.equal(question.rubric.length, question.marks);
      assert.ok(question.questionHtml && question.solutionHtml);
    }
    console.log([topic.number, section.code, questions.length].join(','));
  });
}

const supplemental = practiceQuestions.filter(question => question.course === 'aahl' && question.difficulty);
assert.equal(supplemental.length, 607);
assert.equal(new Set(practiceQuestions.map(question => question.id)).size, practiceQuestions.length);
for (const question of supplemental) {
  assert.equal(question.rubric.length, question.marks);
  assert.ok(question.questionHtml && question.solutionHtml);
}
for (const topic of topics.slice(1)) {
  assert.equal(practiceQuestions.filter(question => question.course === 'aahl' && question.topic === topic.number).length, 200);
}
