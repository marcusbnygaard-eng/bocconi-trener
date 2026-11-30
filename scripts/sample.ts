import { ALL_TEMPLATES, generateQuestion } from '../src/engine/registry';
const seed = Number(process.argv[2] || 42);
for (const t of ALL_TEMPLATES) {
  const q = generateQuestion(t.id, seed);
  console.log(`\n[${t.id}] ${q.prompt}`);
  q.options.forEach((o, i) => console.log(`  ${i === q.correct ? '*' : ' '} ${o}`));
}
