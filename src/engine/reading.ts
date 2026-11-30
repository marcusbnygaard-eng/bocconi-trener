import { T } from './opt';
import type { Passage, Template } from './types';

interface RQ { q: string; correct: string; wrong: [string, string, string, string]; why: string }
interface RP extends Passage { questions: RQ[] }

/** Original passages written for this app (not taken from any real test). */
export const PASSAGES: RP[] = [
  {
    id: 'choice',
    title: 'The cost of too many options',
    paragraphs: [
      'For decades, economists assumed that more choice could only make consumers better off: a shopper who does not want an extra option can simply ignore it. In the early 2000s, a widely cited field experiment challenged this view. Shoppers who were offered samples from a display of twenty-four jams were more likely to stop at the stand, but far less likely to buy anything, than shoppers who saw only six varieties.',
      'The finding fitted a growing body of work in psychology suggesting that large choice sets raise the cognitive cost of deciding and increase the likelihood of regret. Retailers and policy makers took note, and "choice overload" became a popular explanation for everything from low enrolment in pension plans to abandoned online shopping carts.',
      'Later research, however, painted a more complicated picture. When scholars pooled the results of dozens of replication attempts, the average effect of a larger assortment on purchasing was close to zero. Overload seems to appear only under specific conditions: when options are hard to compare, when shoppers have no clear prior preferences, and when the decision must be made quickly. Under other conditions, more variety increases sales.',
      'The lesson is not that the original study was wrong, but that a striking result from one setting should not be treated as a general law of human behaviour.',
    ],
    questions: [
      { q: 'What is the main purpose of the passage?', correct: 'To show how an influential finding was later qualified by further research', wrong: ['To prove that offering more products always reduces sales', 'To criticise retailers for offering too many products', 'To explain how jam is marketed in supermarkets', 'To argue that psychology is less reliable than economics'], why: 'The passage presents the jam experiment and then explains how later research showed the effect only holds under certain conditions.' },
      { q: 'According to the passage, in the jam experiment the larger display', correct: 'attracted more shoppers but led to fewer purchases', wrong: ['attracted fewer shoppers and led to fewer purchases', 'led to more purchases among shoppers who stopped', 'had no effect on how many shoppers stopped', 'was preferred by shoppers with clear preferences'], why: 'Shoppers were "more likely to stop at the stand, but far less likely to buy anything".' },
      { q: 'Which situation would, according to the passage, be MOST likely to produce choice overload?', correct: 'A first-time buyer must quickly choose among many similar, hard-to-compare insurance plans', wrong: ['An expert chooses a wine she already knows from a long list', 'A shopper compares three clearly labelled phones over several weeks', 'A customer buys his usual brand of coffee in a large supermarket', 'A student picks one of two courses with very different content'], why: 'Overload appears when options are hard to compare, preferences are unclear, and the decision is quick.' },
      { q: 'The author\'s attitude towards the original jam study is best described as', correct: 'balanced: it is not dismissed, but its generality is questioned', wrong: ['strongly hostile: it is described as a fraud', 'uncritically enthusiastic', 'indifferent, since it is not discussed', 'confused about what the study found'], why: 'The final paragraph says the study was not wrong, but should not be treated as a general law.' },
    ],
  },
  {
    id: 'heat',
    title: 'Urban heat islands',
    paragraphs: [
      'On a calm summer evening the centre of a large city can be several degrees warmer than the surrounding countryside. This "urban heat island" arises because asphalt, concrete and roofs absorb solar radiation during the day and release it slowly at night, while the scarcity of vegetation reduces cooling through evaporation. Waste heat from vehicles and air conditioners adds to the effect.',
      'The consequences go beyond discomfort. Higher night-time temperatures prevent the body from recovering after hot days, and mortality during heatwaves is consistently higher in dense urban districts. Ironically, the spread of air conditioning, which protects those who can afford it, pumps additional heat into the streets and raises electricity demand at the very moment the grid is most stressed.',
      'Cities have experimented with several remedies. Planting trees provides shade and evaporative cooling, but trees take years to grow and require water. Painting roofs white reflects sunlight and is cheap, yet it can increase heating needs in winter in colder climates. Green roofs insulate buildings and retain rainwater, but they are expensive to install on older structures.',
      'No single measure is sufficient, and the best mix depends on local climate, building stock and budgets. What is clear is that urban design choices made today will shape the health of city dwellers for decades.',
    ],
    questions: [
      { q: 'According to the passage, which factor does NOT contribute to the urban heat island?', correct: 'Higher levels of rainfall in cities', wrong: ['Materials that store heat during the day', 'A lack of vegetation', 'Waste heat from vehicles', 'Waste heat from air conditioners'], why: 'Rainfall is mentioned only in connection with green roofs, not as a cause of heat islands.' },
      { q: 'Why does the author describe the role of air conditioning as "ironic"?', correct: 'Because a device used to cope with heat makes the outdoor heat problem worse', wrong: ['Because air conditioners rarely work during heatwaves', 'Because poor people use air conditioning more than rich people', 'Because air conditioning reduces electricity demand', 'Because air conditioners cool the countryside instead of cities'], why: 'Air conditioning protects individuals but pumps heat into the streets and stresses the grid.' },
      { q: 'Which of the following can be inferred about white roofs?', correct: 'They may be less suitable in cities with cold winters', wrong: ['They are the most expensive of the remedies discussed', 'They provide evaporative cooling', 'They retain rainwater', 'They take years to become effective'], why: 'White roofs "can increase heating needs in winter in colder climates".' },
      { q: 'The word "remedies" in the third paragraph is closest in meaning to', correct: 'solutions', wrong: ['causes', 'medicines', 'regulations', 'costs'], why: 'The paragraph lists measures cities use to reduce the problem.' },
    ],
  },
  {
    id: 'ledger',
    title: 'Double-entry bookkeeping',
    paragraphs: [
      'Few inventions have had a quieter influence on economic life than double-entry bookkeeping. Its principle is simple: every transaction is recorded twice, once as a debit and once as a credit, so that the two sides of the accounts must always balance. An error in one entry therefore reveals itself as a discrepancy, and the owner can see at a glance not only how much cash he holds but what he owes and is owed.',
      'The method developed gradually among merchants in the trading cities of northern Italy during the late Middle Ages, when businesses grew too complex to be tracked by memory and simple lists. It became widely known after 1494, when the mathematician Luca Pacioli included a description of it in a printed textbook on arithmetic. Pacioli did not invent the system; his contribution was to codify and spread existing practice.',
      'Some historians have gone further, arguing that double-entry accounting made modern capitalism possible by allowing owners to treat a business as an entity separate from themselves and to calculate its profit rationally. Others reply that many successful merchants kept rather careless books, and that the method spread slowly outside Italy for centuries. The debate illustrates how difficult it is to prove that a technique caused, rather than merely accompanied, a broader economic transformation.',
    ],
    questions: [
      { q: 'According to the passage, what was Luca Pacioli\'s role?', correct: 'He described and popularised an existing method in a printed book', wrong: ['He invented double-entry bookkeeping in 1494', 'He was a merchant who kept unusually careful books', 'He proved that accounting caused capitalism', 'He opposed the spread of the method outside Italy'], why: '"Pacioli did not invent the system; his contribution was to codify and spread existing practice."' },
      { q: 'Why does an error become visible in a double-entry system?', correct: 'Because the two sides of the accounts would no longer balance', wrong: ['Because every transaction is checked by an auditor', 'Because the owner records transactions from memory', 'Because errors are recorded as credits', 'Because the system only records cash'], why: 'Each transaction is entered twice, so a mistake shows up as a discrepancy between the sides.' },
      { q: 'Which statement would the historians in the "others" group most likely agree with?', correct: 'Business success did not depend on careful double-entry accounts', wrong: ['Double-entry bookkeeping spread quickly throughout Europe', 'Pacioli invented capitalism', 'Merchants in Italy did not use accounting', 'Modern capitalism would be impossible without double-entry accounting'], why: 'They note that many successful merchants kept careless books and that the method spread slowly.' },
      { q: 'The last sentence of the passage mainly makes a point about', correct: 'the difficulty of establishing causation in history', wrong: ['the mathematical errors in Pacioli\'s textbook', 'the decline of Italian trading cities', 'the importance of memory in business', 'the superiority of single-entry bookkeeping'], why: 'It says it is hard to prove that a technique caused, rather than accompanied, a transformation.' },
    ],
  },
  {
    id: 'remote',
    title: 'Does remote work raise productivity?',
    paragraphs: [
      'Since the pandemic, millions of office workers have spent at least part of the week working from home, and an intense debate has followed about the effect on productivity. Supporters point to the time saved on commuting and to surveys in which employees report being more focused at home. Critics argue that collaboration, mentoring and the spontaneous exchange of ideas suffer when colleagues rarely meet.',
      'Evidence from carefully designed studies is more mixed than either side admits. In one randomised experiment at a call centre, employees assigned to work from home handled more calls, partly because they took fewer breaks and sick days. But call-centre work is individual and easily measured; it is less clear that the result applies to jobs that depend on teamwork or creativity.',
      'Comparisons between workers who choose to work remotely and those who do not are even harder to interpret. Employees who opt for remote work may differ systematically from others — for instance, they may be more experienced or more self-disciplined — so any difference in output cannot be attributed to the location of work itself.',
      'Many firms have settled on hybrid arrangements, hoping to combine the benefits of both models. Whether this compromise captures the best or the worst of each is a question that only more research can answer.',
    ],
    questions: [
      { q: 'Which of the following best summarises the passage?', correct: 'The effect of remote work on productivity is uncertain and depends on the type of work and how it is studied', wrong: ['Remote work clearly increases productivity in all jobs', 'Remote work clearly reduces productivity because of weaker collaboration', 'Hybrid work has been proven to be the best arrangement', 'Call centres should move all their staff to remote work'], why: 'The author stresses mixed evidence, limits of generalisation and selection problems.' },
      { q: 'Why does the author doubt that the call-centre result can be generalised?', correct: 'Because the work studied was individual and easy to measure', wrong: ['Because the experiment was not randomised', 'Because employees took more sick days at home', 'Because the sample included only managers', 'Because productivity fell in the experiment'], why: '"Call-centre work is individual and easily measured; it is less clear that the result applies to jobs that depend on teamwork."' },
      { q: 'The problem described in the third paragraph is that', correct: 'workers who choose remote work may differ from others in ways that also affect output', wrong: ['remote workers are always less experienced', 'there is no data on remote workers', 'remote workers refuse to take part in studies', 'productivity cannot be measured in offices'], why: 'Self-selection means differences in output cannot be attributed to location.' },
      { q: 'Which finding would most WEAKEN the claim that remote work raises productivity?', correct: 'In a randomised study of software teams, teams assigned to remote work completed fewer projects', wrong: ['Remote workers report feeling more focused', 'Remote workers save time on commuting', 'Experienced workers are more likely to choose remote work', 'Call-centre staff at home took fewer breaks'], why: 'A randomised result in team-based work showing lower output directly undermines the claim; the other options support it or are irrelevant.' },
    ],
  },
  {
    id: 'cbank',
    title: 'Why make central banks independent?',
    paragraphs: [
      'In most advanced economies, decisions about interest rates are delegated to central banks that are largely independent of elected governments. This arrangement may seem surprising in a democracy: why should unelected officials control one of the most powerful tools of economic policy?',
      'The standard justification rests on the problem of "time inconsistency". A government facing an election has an incentive to stimulate the economy in the short run — for example, by keeping interest rates low — even if this produces higher inflation later. Because the public anticipates this temptation, it expects higher inflation, and these expectations are built into wages and prices. The result is more inflation without any lasting gain in output. An independent central bank with a clear mandate for price stability can make credible commitments that a politician cannot.',
      'Critics accept part of this argument but raise two objections. First, central banks now take decisions with large distributional effects, for example when they buy government bonds on a massive scale, which arguably requires stronger democratic accountability. Second, independence may give a misleading impression that monetary policy is a purely technical matter on which experts cannot disagree.',
      'Supporters respond that accountability can be strengthened through transparency — publishing forecasts, minutes and explanations — without returning decisions to politicians.',
    ],
    questions: [
      { q: 'According to the passage, what is the main reason for central bank independence?', correct: 'It makes commitments to low inflation more credible', wrong: ['It allows governments to win elections more easily', 'It ensures that interest rates are always low', 'It removes all distributional effects of monetary policy', 'It makes monetary policy a purely technical matter'], why: 'An independent bank "can make credible commitments that a politician cannot".' },
      { q: 'In the time-inconsistency argument, why does government control lead to higher inflation?', correct: 'People expect the government to stimulate the economy, and these expectations raise wages and prices', wrong: ['Governments deliberately aim for high inflation', 'Central banks print money to finance elections', 'Low interest rates always reduce inflation', 'Voters prefer high inflation'], why: 'Anticipated stimulus raises inflation expectations, which are built into wages and prices.' },
      { q: 'The critics mentioned in the passage', correct: 'partly accept the case for independence but question its democratic legitimacy', wrong: ['reject the time-inconsistency argument entirely', 'want governments to set interest rates directly', 'believe central banks should stop buying bonds', 'argue that inflation is no longer a problem'], why: '"Critics accept part of this argument but raise two objections" about accountability and technocracy.' },
      { q: 'The word "credible" in the second paragraph most nearly means', correct: 'believable', wrong: ['generous', 'legal', 'temporary', 'secret'], why: 'A credible commitment is one that the public believes will be kept.' },
    ],
  },
  {
    id: 'nudge',
    title: 'Defaults and retirement saving',
    paragraphs: [
      'Traditional economic models assume that people who would benefit from saving for retirement will do so, provided they have the information and the means. Yet in many countries large numbers of employees fail to join workplace pension plans even when their employer offers to match their contributions — effectively turning down free money.',
      'A simple change in design has proved remarkably effective. Under "automatic enrolment", employees are placed in the pension plan unless they actively choose to leave it. The options available are identical to those under the old system; only the default has changed. Yet studies of firms that adopted automatic enrolment found that participation among new employees jumped from well under half to around ninety per cent.',
      'Behavioural economists explain the result through inertia and procrastination: joining requires effort today, while the benefits arrive decades later. The default may also be read as an implicit recommendation from the employer.',
      'The approach is not without drawbacks. Many automatically enrolled workers stay at the default contribution rate, which is often low, and may end up saving less than those who would have actively joined and chosen a higher rate. Designing a good default therefore matters as much as having one.',
    ],
    questions: [
      { q: 'Why does the author describe non-participation as "turning down free money"?', correct: 'Because employers would add matching contributions to the employees\' savings', wrong: ['Because pension plans pay employees a monthly bonus', 'Because the government fines workers who do not save', 'Because joining the plan has no cost or benefit', 'Because employees are paid more if they leave the plan'], why: 'The employer offers to match contributions, so not joining forgoes those matches.' },
      { q: 'What changed under automatic enrolment, according to the passage?', correct: 'Only the default option; the available choices stayed the same', wrong: ['Employees were no longer allowed to leave the plan', 'The employer stopped matching contributions', 'The contribution rates were increased for everyone', 'Employees received more information about saving'], why: '"The options available are identical to those under the old system; only the default has changed."' },
      { q: 'Which of the following is presented as a possible DISADVANTAGE of automatic enrolment?', correct: 'Some workers may save less because they stick to a low default contribution rate', wrong: ['Participation falls among new employees', 'Employees cannot leave the plan', 'Employers stop offering pensions', 'It requires a great deal of effort from employees'], why: 'The last paragraph says workers often stay at a low default rate.' },
      { q: 'The passage suggests that traditional economic models', correct: 'cannot easily explain why many employees fail to join matched pension plans', wrong: ['correctly predict low participation in pension plans', 'were designed by behavioural economists', 'recommend automatic enrolment', 'assume that people have no information about pensions'], why: 'The models predict people will save if they have information and means, yet many do not.' },
    ],
  },
];

export const reading: Template[] = PASSAGES.flatMap((p) =>
  p.questions.map((qq, i) => ({
    id: `rc-${p.id}-${i + 1}`,
    topic: 'reading' as const,
    name: `${p.title} (Q${i + 1})`,
    gen: () => ({
      prompt: qq.q,
      passage: { id: p.id, title: p.title, paragraphs: p.paragraphs },
      correct: T(qq.correct),
      distractors: qq.wrong.map(T),
      explanation: [qq.why],
      // curated item: verify the key is one of the options and not duplicated
      check: () => !qq.wrong.includes(qq.correct) && new Set(qq.wrong).size === 4,
    }),
  })),
);
