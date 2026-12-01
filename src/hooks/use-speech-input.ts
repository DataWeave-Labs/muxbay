import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

interface ISpeechRecognitionResultItem {
  transcript: string;
}

interface ISpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  0: ISpeechRecognitionResultItem;
}

interface ISpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: ISpeechRecognitionResult;
  };
}

interface ISpeechRecognitionErrorEvent {
  error?: string;
}

interface ISpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: ISpeechRecognitionEvent) => void) | null;
  onerror: ((event: ISpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type TSpeechRecognitionCtor = new () => ISpeechRecognitionInstance;

const getSpeechRecognitionCtor = (): TSpeechRecognitionCtor | null => {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: TSpeechRecognitionCtor;
    webkitSpeechRecognition?: TSpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
};

const subscribeNoop = () => () => {};
const getClientSpeechSupported = (): boolean => Boolean(getSpeechRecognitionCtor());
const getServerSpeechSupported = (): boolean => false;

export interface IUseSpeechInputOptions {
  lang?: string;
  continuous?: boolean;
  onTranscript: (text: string) => void;
  onError?: (errorCode: string) => void;
}

export interface IUseSpeechInputReturn {
  isSupported: boolean;
  isListening: boolean;
  interimText: string;
  start: () => void;
  stop: () => void;
  toggle: () => void;
}

const useSpeechInput = ({
  lang,
  continuous = true,
  onTranscript,
  onError,
}: IUseSpeechInputOptions): IUseSpeechInputReturn => {
  const isSupported = useSyncExternalStore(
    subscribeNoop,
    getClientSpeechSupported,
    getServerSpeechSupported,
  );
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');

  const recognitionRef = useRef<ISpeechRecognitionInstance | null>(null);
  const isListeningRef = useRef(false);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        try {
          recognitionRef.current.abort();
        } catch {
          /* ignore */
        }
        recognitionRef.current = null;
      }
      isListeningRef.current = false;
    };
  }, []);

  const stop = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    setInterimText('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || isListeningRef.current) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }

    const recognition = new Ctor();
    recognition.lang = lang || (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-US');
    recognition.continuous = continuous;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalized = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = res?.[0]?.transcript ?? '';
        if (!transcript) continue;
        if (res.isFinal) {
          finalized += transcript;
        } else {
          interim += transcript;
        }
      }
      setInterimText(interim.trim());
      const trimmedFinal = finalized.trim();
      if (trimmedFinal) {
        onTranscriptRef.current(trimmedFinal);
      }
    };

    recognition.onerror = (event) => {
      const code = event?.error || 'speech-error';
      if (code !== 'aborted' && code !== 'no-speech') {
        onErrorRef.current?.(code);
      }
      isListeningRef.current = false;
      setIsListening(false);
      setInterimText('');
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      setIsListening(false);
      setInterimText('');
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      isListeningRef.current = true;
      setIsListening(true);
    } catch {
      recognitionRef.current = null;
      isListeningRef.current = false;
      setIsListening(false);
      onErrorRef.current?.('start-failed');
    }
  }, [continuous, lang]);

  const toggle = useCallback(() => {
    if (isListeningRef.current) {
      stop();
    } else {
      start();
    }
  }, [start, stop]);

  return {
    isSupported,
    isListening,
    interimText,
    start,
    stop,
    toggle,
  };
};

export default useSpeechInput;
