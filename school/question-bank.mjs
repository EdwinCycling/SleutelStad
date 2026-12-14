// Server-only core catalog. Do not copy answers into dist. The returned rows
// are written to the question-bank documents and assigned by stable ID.
import {geographyQuestions} from './question-bank-geo.mjs';
import {mathQuestions} from './question-bank-math.mjs';
import {languageQuestions} from './question-bank-language.mjs';
import {historyQuestions} from './question-bank-history.mjs';
import {mapQuestions} from './question-bank-map.mjs';
import {natureQuestions} from './question-bank-nature.mjs';
import {generalQuestions} from './question-bank-general.mjs';
export function expandedQuestionPack(){
 return [
  ...geographyQuestions(),...mathQuestions(),...languageQuestions(),
  ...historyQuestions(),...mapQuestions(),...natureQuestions(),...generalQuestions()
 ];
}
