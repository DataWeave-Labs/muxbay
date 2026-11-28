import useConfigStore from '@/hooks/use-config-store';

type TMessages = Record<string, Record<string, unknown>>;

let _messages: TMessages | null = null;

export const setMessages = (messages: TMessages) => {
  _messages = messages;
};

export const t = (namespace: string, key: string): string => {
  if (!_messages) return key;
  const locale = useConfigStore.getState().locale;
  const ns = (_messages[locale]?.[namespace] ?? _messages.en?.[namespace]) as Record<string, unknown> | undefined;
  if (!ns) return key;
  const direct = ns[key];
  if (typeof direct === 'string') return direct;
  if (key.includes('.')) {
    let cur: unknown = ns;
    for (const part of key.split('.')) {
      if (!cur || typeof cur !== 'object') { cur = undefined; break; }
      cur = (cur as Record<string, unknown>)[part];
    }
    if (typeof cur === 'string') return cur;
  }
  return key;
};
