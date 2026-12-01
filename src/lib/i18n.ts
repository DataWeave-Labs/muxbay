import useConfigStore from '@/hooks/use-config-store';

type TMessages = Record<string, Record<string, unknown>>;

let _messages: TMessages = {};

export const setMessages = (messages: TMessages) => {
  _messages = { ..._messages, ...messages };
};

export const t = (namespace: string, key: string): string => {
  const locale = useConfigStore.getState().locale;
  const ns = (_messages[locale]?.[namespace] ?? _messages.en?.[namespace]) as Record<string, unknown> | undefined;
  const enNs = _messages.en?.[namespace] as Record<string, unknown> | undefined;
  if (!ns && !enNs) return key;

  const lookup = (source: Record<string, unknown> | undefined): string | undefined => {
    if (!source) return undefined;
    const direct = source[key];
    if (typeof direct === 'string') return direct;
    if (key.includes('.')) {
      let cur: unknown = source;
      for (const part of key.split('.')) {
        if (!cur || typeof cur !== 'object') { cur = undefined; break; }
        cur = (cur as Record<string, unknown>)[part];
      }
      if (typeof cur === 'string') return cur;
    }
    return undefined;
  };

  return lookup(ns) ?? lookup(enNs) ?? key;
};
