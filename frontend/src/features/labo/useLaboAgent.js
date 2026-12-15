import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFinance } from '../../context/FinanceContext';
import { useLaboConversation } from '../../context/LaboConversationContext';
import { apiClient } from '../../services/api';
import { makeId } from '../../utils/formatters';
import { useStatementImport } from './useStatementImport';
import { useAllocationConfirmation } from './useAllocationConfirmation';
import { useChatActions } from './useChatActions';
import { useProposalReview } from './useProposalReview';
import {
  QUICK_QUESTIONS,
  compressReceiptImage,
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  isUndoCommand,
  loadVoiceLang,
  loadVoiceMuted,
  scanLaboReceiptPhoto,
  sendLaboQuestion,
  speakLaboReply,
  stopLaboSpeech,
} from './laboService';

/**
 * useLaboAgent Hook (Phase 4 & Phase 6 Branch 1: Voice, Multi-Add, Undo)
 *
 * Owns LA-BO draft state and actions:
 * - Chat Q&A (`ask`) with spoken replies via Web Speech Synthesis
 * - Voice recognition (`toggleListening`, `voiceLang`) via Web Speech Recognition
 * - Multi-add transaction parsing (`pendingProposals`, `removeProposalItem`)
 * - Confirm-before-save (`confirmProposal`) — voice or text alone never saves (K2)
 * - One-tap Undo (`undoSave`) deleting the exact saved record IDs via the API (F6)
 */
export function useLaboAgent() {
  const finance = useFinance();
  const [searchParams, setSearchParams] = useSearchParams();
  const { messages, setMessages, suggestionsDismissed, dismissSuggestions } = useLaboConversation();
  const [input, setDraft] = useState('');
  const setInput = useCallback((value) => {
    if (value) dismissSuggestions();
    setDraft(value);
  }, [dismissSuggestions]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const statement = useStatementImport({ busy, setBusy, setError, setMessages, finance });
  const confirmAllocation = useAllocationConfirmation({ finance, busy, setBusy, setError, setMessages });
  const chatActions = useChatActions({ finance, setBusy, setError, setMessages });

  const [voiceMuted] = useState(loadVoiceMuted);
  const [voiceLang] = useState(loadVoiceLang);
  const [isListening, setIsListening] = useState(false);

  const recognizerRef = useRef(null);
  const initialQueryHandledRef = useRef(false);
  const speechSupported = isSpeechRecognitionSupported();

  const speak = useCallback(
    (text, verbatim = false) => {
      speakLaboReply(text, {
        muted: voiceMuted,
        preferredLang: voiceLang,
        verbatim,
      });
    },
    [voiceMuted, voiceLang]
  );

  const { setProposals, ...proposals } = useProposalReview({
    finance, messages, setMessages, busy, setBusy, setError, speak,
  });
  const { undoSave } = proposals;

  const replyWithMemory = useCallback((question, text, extra) => {
    const id = makeId('msg');
    setMessages((previous) => [...previous, { id, role: 'ai', text, ...extra }]);
    if (!text || extra?.web || extra?.chart || extra?.growGuide) return;
    apiClient.previewNidhiMemory(question, text.slice(0, 2000)).then(({ data }) => {
      if (!data?.proposal) return;
      setMessages((previous) => previous.map((message) =>
        message.id === id ? { ...message, memoryProposal: data.proposal } : message));
    }).catch(() => {});
  }, [setMessages]);

  const decideMemory = (id, remembered) => setMessages((previous) => previous.map((message) =>
    message.id === id ? { ...message, memoryProposal: null, remembered } : message));

  const ask = useCallback(
    async (questionText, questionKey) => {
      const question = (questionText ?? input).trim();
      if (!question || busy) return;
      setError('');
      setInput('');

      setMessages((prev) => [...prev, { id: makeId('msg'), role: 'user', text: question, questionKey }]);

      if (isUndoCommand(question)) {
        await undoSave(null);
        return;
      }

      if (chatActions.pending && /^cancel[.!]?$/i.test(question)) {
        chatActions.cancel();
        return;
      }

      setBusy(true);
      try {
        const { answer, action, transactions, report, signature, downloadFormat, warnings, purchase, allocation, web, chart, growGuide } =
          await sendLaboQuestion({ question, messages });
        const actionReply = action && chatActions.preview(action);
        const reply = actionReply || answer;
        const proposalReview = Boolean((action && !actionReply) || transactions?.length);
        if (transactions?.length) setProposals(transactions.map((item) => ({ ...item, itemId: makeId('prop') })));
        replyWithMemory(question, reply, { report, signature, downloadFormat, warnings, purchase, allocation, web, chart, growGuide, proposalReview });
        if (warnings) speak([reply, ...warnings].join('\n'), true);
        else speak(reply);
      } catch (err) {
        if (err.status === 503) {
          setError('labo.disabled');
        } else if (err.status === 401) {
          setError('labo.signInAgain');
        } else {
          setError('labo.replyFailed');
        }
      } finally {
        setBusy(false);
      }
    },
    [input, busy, messages, speak, undoSave, chatActions, replyWithMemory, setProposals, setMessages, setInput]
  );

  const scanPhoto = useCallback(
    async (file, hint) => {
      if (!file || busy) return null;
      setError('');
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('msg'),
          role: 'user',
          text: `📷 Attached receipt/bill photo: ${file.name || 'photo.jpg'}${hint ? ` (${hint})` : ''}`,
        },
      ]);
      setBusy(true);
      try {
        const imageDataUrl = await compressReceiptImage(file);
        const result = await scanLaboReceiptPhoto({
          imageDataUrl,
          categories: finance.categories || [],
          language: voiceLang,
          userHint: hint,
        });

        setProposals(result.unreadable ? [] : result.proposals, result.receipt);
        setMessages((prev) => [...prev, {
          id: makeId('msg'), role: 'ai', text: result.message, proposalReview: !result.unreadable && result.proposals.length > 0,
        }]);
        speak(result.message);
        return result;
      } catch (err) {
        if (err.status === 503) {
          setError('AI is not switched on yet — the server needs its META_API_KEY in the root .env.');
        } else {
          setError(err.message || 'Could not scan that photo right now. Please try again.');
        }
        return null;
      } finally {
        setBusy(false);
      }
    },
    [busy, finance.categories, voiceLang, speak, setProposals, setMessages]
  );

  const toggleListening = useCallback(() => {
    if (!speechSupported) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }
    if (isListening && recognizerRef.current) {
      recognizerRef.current.stop();
      setIsListening(false);
      return;
    }
    setError('');
    const recognizer = createSpeechRecognizer({
      lang: voiceLang,
      onTranscript: (transcript) => {
        if (transcript) setInput(transcript);
      },
      onEnd: () => {
        setIsListening(false);
      },
      onError: (errCode) => {
        setIsListening(false);
        if (errCode !== 'no-speech' && errCode !== 'aborted') {
          setError(`Microphone error (${errCode}). Check browser mic permissions.`);
        }
      },
    });
    if (recognizer) {
      recognizerRef.current = recognizer;
      setIsListening(true);
      recognizer.start();
    }
  }, [speechSupported, isListening, voiceLang, setInput]);

  useEffect(() => {
    return () => {
      stopLaboSpeech();
      if (recognizerRef.current) {
        try {
          recognizerRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && !initialQueryHandledRef.current) {
      initialQueryHandledRef.current = true;
      setSearchParams({}, { replace: true });
      ask(q);
    }
  }, [searchParams, setSearchParams, ask]);

  return {
    messages,
    input,
    setInput,
    busy,
    error,
    pendingProposal: proposals.pendingProposals[0] || null,
    ...proposals,
    quickQuestions: !messages.length && !suggestionsDismissed ? QUICK_QUESTIONS : [],
    voiceLang,
    isListening,
    speechSupported,
    toggleListening,
    ask,
    scanPhoto,
    categories: finance.categories || [],
    statement,
    confirmAllocation,
    chatActions,
    decideMemory,
  };
}
