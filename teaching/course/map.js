// Hierarchy and sequence for the three directories and all course readers.
// Chapters hold interactive lessons. Extras and notes point to stable data/content.js IDs.
import {lessons as basics} from '../statistical-concepts/lessons.js';
import {lessons as advanced} from '../advanced-statistical-concepts/lessons.js';
import {lessons as machine} from '../ml-concepts/lessons.js';
import {lessons as foundations} from '../causal-inference/foundations/lessons.js';
import {lessons as tmle} from '../causal-inference/tmle/lessons.js?v=course';
import {lessons as dml} from '../causal-inference/dml/lessons.js';

// Keep non-causal sections explicit. Rearranging a module must not silently move a lesson.
const select=(items,...ids)=>ids.map(id=>items.find(item=>item.id===id));
const group=(id,title,description,items=[],extras=[],notes=[],breaks={})=>({id,title,description,items,extras,notes,breaks});
export const subjects=[
 {id:'causal',name:'Causal inference',description:'Would the same student have turned up without a bus pass? Follow that question from a school register to an estimate you can defend.',groups:[
   group('foundations','Causal foundations','Define the comparison, draw the graph and decide what to adjust for.',foundations,['causal-adjustment','holland-causal-inference'],['outliers','simpsons-paradox']),
   group('tmle','Targeted maximum likelihood estimation (TMLE)','Build the influence function, target a forecast and study when the update helps.',tmle,[],[],{
    compare:'The question and the weights',influence:'From one observation to the efficient influence function','one-step':'Corrections and targeting',exact:'When does one-step win?',remainder:'Failure modes and inference'
   }),
   group('dml','Double machine learning (DML)','Separate prediction from estimation and compare two policy targets.',dml)
 ]},
 {id:'ml',name:'Machine learning',description:'Fit a model, check it on unseen observations and decide what to do with a prediction.',groups:[
   group('generalization','Fitting and validation','Follow a bus route across two days and see what training error misses.',select(machine,'validation'),['ridge-regression','optimization-in-r']),
   group('decisions','Classification and calibration','Examine the costs of false alarms and the meaning of a predicted probability.',select(machine,'threshold','calibration')),
   group('language','Language models','From scores to probabilities to a sampled word.',[],['token-temperature'],['softmax-note'])
 ]},
 {id:'basic',name:'Basic statistics',description:'Start with everyday measurements. Use repeated observations, chance and simple models to explain what you see.',groups:[
   group('measure','Description and sampling','Compare walking times, unusual observations and averages.',select(basics,'sampling'),['mean-median-robustness','walking-worksheet','walking-r','random-sample-method-of-moments'],['mean-median-outliers','relative-vs-absolute-measurement','icc']),
   group('chance','Probability and decisions','Count cases, plan an exam and follow a mouse through a maze.',select(basics,'bayes-counts'),['mouse-maze','mouse-in-a-maze','exam-preparation-puzzle','shower-queue-puzzle'],['coaching-centre-staffing']),
   group('inference','From samples to inference','Use evidence to learn about an unknown quantity.',[],['likelihood-function-mle','p-value-concept','bayesian-method'],['change-points','percentages'])
 ]},
 {id:'advanced',name:'Advanced statistics',description:'Study the behavior of estimators, the assumptions behind uncertainty and what changes when observations depend on one another.',groups:[
   group('precision','Estimation and intervals','Test bias, consistency and coverage under repeated sampling.',select(advanced,'coverage'),['unbiasedness-consistency','uniform-distribution-mle'],['bias-confidence-intervals']),
   group('dependence','Dependence and heterogeneity','Explore clustered pupils and employees with different attendance probabilities.',select(advanced,'clusters'),['course-101-slides','heterogeneous-worked'],['intraclass','heterogeneous-coaching-staffing']),
   group('modeling','Bayesian models and time series','Update a distribution, then distinguish seasonal changes from trend breaks.',[],['bayesian-problem-solving','beast-slides'],['bayes-note']),
   group('communication','Statistical reporting','Prepare tables and present an analysis.',[],['rfest-slides','data-tracker-table'])
 ]}
];
const roots={basic:'statistical-concepts',advanced:'advanced-statistical-concepts',ml:'ml-concepts'};
export const catalog=subjects.flatMap(s=>s.groups.flatMap(g=>g.items.map((lesson,index)=>({
 lesson,subject:s,group:g,index,
 url:'teaching/'+(roots[s.id]||'causal-inference/'+g.id)+'/#'+lesson.id
}))));
export const findLesson=id=>catalog.find(r=>r.lesson.id===id);
export const sequence=id=>catalog.filter(r=>r.subject.id===id);
export const pad=n=>String(n).padStart(2,'0');
export const reading={
 foundations:[['Causal Inference · What If','https://miguelhernan.org/whatif']],
 tmle:[['Influence curves','https://arxiv.org/abs/1903.01706'],['TMLE framework','https://tlverse.org/tlverse-handbook/tmle3.html'],['Positivity','https://pmc.ncbi.nlm.nih.gov/articles/PMC9225669/'],['Methods and code','https://github.com/nmohammad27/nmohammad27.github.io/tree/main/teaching/causal-inference/tmle']],
 dml:[['Double / debiased ML','https://arxiv.org/abs/1608.00060'],['Score functions','https://docs.doubleml.org/stable/guide/scores.html'],['Cross-fitting','https://docs.doubleml.org/stable/guide/resampling.html']]
};
export const supplemental=[
 {id:'mouse-maze',url:'teaching.html#mouse-maze',title:'Run the maze experiment',context:'First-step analysis',action:'Experiment'},
 {id:'heterogeneous-worked',url:'notes/problem/coaching-centre-heterogeneous-model.html',title:'Who should the coaching centre call?',context:'Heterogeneous attendance',action:'Worked problem'}
];
export const shortNotes=[
 {id:'softmax-note',topic:'Language models',title:'Does temperature change the ranking of the words?',paragraphs:['For any positive temperature, dividing all logits by the same number preserves their order. The exponential and the common normalizer preserve it too.','Two logits separated by 1 give odds of exp(1/T). At T=1 the odds are about 2.72 to 1. At T=0.5 they are about 7.39 to 1. The higher word remains first, but sampling it becomes more likely.'],related:['Sample a word','lab.html#tokens']},
 {id:'bayes-note',topic:'Bayesian models',title:'How does a quiet week update a count model?',paragraphs:['Suppose daily arrivals are conditionally independent Poisson counts with a common rate. A Gamma prior with shape 4 and rate 2 has mean 2 arrivals per day.','After three days with one arrival in total, the likelihood contributes one power of the rate and three days of exposure. The posterior has shape 5 and rate 5, giving a mean of 1 per day.'],related:['Work through the update','teaching/advanced-statistical-concepts/bayesian-problem-solving.html']}
];
