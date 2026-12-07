import { useEffect, useId, useRef, useState } from 'react';
import { Camera, Image, Mic, MicOff, Paperclip, Send, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

function fileSize(bytes) {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} kB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

export default function LaboComposer({
  input, setInput, attachment, stageFiles, removeAttachment, send, busy, statementPending,
  voiceLang, isListening, speechSupported, toggleListening,
}) {
  const { t } = useFinance();
  const statementInput = useRef(null);
  const photoInput = useRef(null);
  const cameraInput = useRef(null);
  const textInput = useRef(null);
  const cameraMenuId = useId();
  const cameraControl = useRef(null);
  const cameraButton = useRef(null);
  const takePhotoButton = useRef(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  useEffect(() => {
    if (!cameraOpen) return;
    const dismissOutside = (event) => {
      if (!cameraControl.current?.contains(event.target)) setCameraOpen(false);
    };
    takePhotoButton.current?.focus();
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
    };
  }, [cameraOpen]);

  const closeCameraMenu = () => {
    cameraButton.current?.focus();
    setCameraOpen(false);
  };
  const choosePhoto = (inputRef) => {
    closeCameraMenu();
    inputRef.current?.click();
  };
  const onFileSelection = (event) => {
    stageFiles(event.currentTarget.files);
    event.currentTarget.value = '';
  };

  return (
    <>
      {attachment && (
        <div className="labo-attachment" aria-label={t('labo.staged')}>
          <Paperclip size={14} aria-hidden="true" />
          <span className="labo-attachment-name" title={attachment.file.name}>{attachment.file.name}</span>
          <span className="muted small">{fileSize(attachment.file.size)}</span>
          <button type="button" className="icon-button"
            onClick={() => { removeAttachment(); textInput.current?.focus(); }}
            aria-label={t('common.removeNamed', { name: attachment.file.name })}>
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      <form className="labo-input-row" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <input ref={statementInput} type="file" accept=".csv,.pdf,.xlsx" hidden
          aria-label={t('labo.uploadStatement')} onChange={onFileSelection} />
        <input ref={photoInput} type="file" accept="image/*" hidden
          aria-label={t('labo.uploadPhoto')} onChange={onFileSelection} />
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden
          onChange={onFileSelection} />
        <button type="button" className="btn secondary compact" onClick={() => statementInput.current?.click()}
          disabled={busy || statementPending} aria-label={t('labo.attachStatement')}
          title={t('labo.statementHint')}>
          <Paperclip size={16} aria-hidden="true" />
        </button>
        <div className="labo-camera" ref={cameraControl} onKeyDown={(event) => {
          if (cameraOpen && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            closeCameraMenu();
          }
        }}>
          <button type="button" className="btn secondary compact" ref={cameraButton}
            onClick={() => setCameraOpen(!cameraOpen)} disabled={busy} aria-label="Camera" title="Camera"
            aria-expanded={cameraOpen} aria-controls={cameraMenuId}>
            <Camera size={16} aria-hidden="true" />
          </button>
          <div className="labo-camera-options" id={cameraMenuId} hidden={!cameraOpen}
            role="group" aria-label="Camera options">
            <button type="button" className="btn secondary compact" ref={takePhotoButton}
              onClick={() => choosePhoto(cameraInput)}>Take photo</button>
            <button type="button" className="btn secondary compact"
              onClick={() => choosePhoto(photoInput)}>Choose image</button>
          </div>
        </div>
        <button type="button" className="btn secondary compact" onClick={() => photoInput.current?.click()}
          disabled={busy} aria-label={t('labo.attachPhoto')} title={t('labo.attachPhoto')}>
          <Image size={16} aria-hidden="true" />
        </button>
        <button type="button" className={`btn ${isListening ? 'primary' : 'secondary'} compact`}
          onClick={toggleListening} disabled={busy || !speechSupported} aria-pressed={isListening}
          aria-label={t(isListening ? 'labo.stopVoice' : 'labo.startVoice')}
          title={speechSupported
            ? (isListening ? t('labo.listening') : t('labo.speakIn', { language: voiceLang === 'ja-JP' ? '日本語' : 'English' }))
            : t('labo.voiceUnavailable')}>
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
        <input ref={textInput} className="filter-input" type="text" value={input}
          onChange={(event) => setInput(event.target.value)} placeholder={t('labo.placeholder')}
          maxLength={500} aria-label={t('labo.messageLabel')} />
        <button type="submit" className="btn primary compact" disabled={busy || (!input.trim() && !attachment)}>
          <Send size={16} aria-hidden="true" /> {t('labo.send')}
        </button>
      </form>
    </>
  );
}
