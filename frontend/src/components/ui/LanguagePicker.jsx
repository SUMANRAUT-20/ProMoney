import { useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { SUPPORTED_UI_LANGUAGES, UI_LANGUAGE_NAMES } from '../../i18n/translations';
import './languagePicker.css';

const CYCLE = ['en', 'ja', 'ne', 'my'];
const CHOSEN_KEY = 'pm_language_picker_chosen_v1';
let chosenInSession = false;

function hasChosenLanguage() {
  try {
    return chosenInSession || localStorage.getItem(CHOSEN_KEY) === '1';
  } catch {
    return chosenInSession;
  }
}

export default function LanguagePicker({ label, language, onChange }) {
  const [chosen, setChosen] = useState(hasChosenLanguage);

  function selectLanguage(event) {
    chosenInSession = true;
    setChosen(true);
    try {
      localStorage.setItem(CHOSEN_KEY, '1');
    } catch {
      // The choice still stops the animation for this session.
    }
    onChange(event.target.value);
  }

  return (
    <span className="language-picker" data-attract={!chosen || undefined}>
      <Globe size={16} aria-hidden="true" />
      <span className="language-picker-label" aria-hidden="true">
        <span className="language-picker-current" lang={language} dir="auto">{UI_LANGUAGE_NAMES[language]}</span>
        {!chosen && CYCLE.map((code, index) => (
          <span className="language-picker-cycle" key={code} lang={code} dir="auto"
            style={{ animationDelay: `${index * 2 - 8}s` }}>{UI_LANGUAGE_NAMES[code]}</span>
        ))}
      </span>
      <ChevronDown size={14} aria-hidden="true" />
      <select aria-label={label} value={language} onChange={selectLanguage}>
        {SUPPORTED_UI_LANGUAGES.map((code) => (
          <option key={code} value={code} lang={code}>{UI_LANGUAGE_NAMES[code]}</option>
        ))}
      </select>
    </span>
  );
}
