import { memo, useRef, type AnchorHTMLAttributes, type HTMLAttributes } from 'react';
import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import CopyButton from '@/components/ui/copy-button';
import type { ITimelineAssistantMessage } from '@/types/timeline';

const CodeBlockWithCopy = (props: HTMLAttributes<HTMLPreElement>) => {
  const t = useTranslations('terminal');
  const preRef = useRef<HTMLPreElement>(null);

  return (
    <div className="group/code relative my-2">
      <div className="mb-1 flex justify-end [@media(hover:hover)]:mb-0 [@media(hover:hover)]:block [@media(hover:hover)]:absolute [@media(hover:hover)]:top-1.5 [@media(hover:hover)]:right-1.5 z-10">
        <CopyButton
          getText={() => preRef.current?.innerText?.trim() ?? ''}
          label={t('copyCode')}
          copiedLabel={t('copyPaneSuccess')}
          failedLabel={t('copyPaneCopyFailed')}
          revealOnHoverClass="[@media(hover:hover)]:opacity-0 group-hover/code:[@media(hover:hover)]:opacity-100 group-focus-within/code:[@media(hover:hover)]:opacity-100"
        />
      </div>
      <pre ref={preRef} {...props} className="overflow-x-auto pr-9" />
    </div>
  );
};

const REMARK_PLUGINS = [remarkGfm];
const REHYPE_PLUGINS = [rehypeHighlight];
const MARKDOWN_COMPONENTS = {
  a: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props} target="_blank" rel="noopener noreferrer" />
  ),
  pre: CodeBlockWithCopy,
};

interface IAssistantMessageItemProps {
  entry: ITimelineAssistantMessage;
}

const AssistantMessageItem = ({ entry }: IAssistantMessageItemProps) => {
  const t = useTranslations('terminal');
  const markdown = entry.markdown ?? '';

  return (
    <div className="group/msg relative animate-in fade-in duration-150">
      <div className="prose prose-sm dark:prose-invert max-w-none break-words text-sm [&_h1]:text-[1.6em] [&_h1]:mt-[1.4em] [&_h1]:mb-[0.6em] [&_pre]:bg-muted [&_pre]:rounded-md [&_pre]:p-3 [&_pre_code]:text-foreground [&_code]:text-[0.9em] [&_code.hljs]:text-[1em] [&_code]:font-normal [&_code]:font-mono [&_code::before]:content-none [&_code::after]:content-none">
        <ReactMarkdown
          remarkPlugins={REMARK_PLUGINS}
          rehypePlugins={REHYPE_PLUGINS}
          components={MARKDOWN_COMPONENTS}
        >
          {markdown}
        </ReactMarkdown>
      </div>
      {markdown.trim().length > 0 && (
        <div className="mt-1 flex justify-end">
          <CopyButton
            text={markdown}
            label={t('copyMessage')}
            copiedLabel={t('copyPaneSuccess')}
            failedLabel={t('copyPaneCopyFailed')}
            revealOnHoverClass="[@media(hover:hover)]:opacity-0 group-hover/msg:[@media(hover:hover)]:opacity-100 group-focus-within/msg:[@media(hover:hover)]:opacity-100"
            iconSize={12}
          />
        </div>
      )}
    </div>
  );
};

export default memo(AssistantMessageItem);
