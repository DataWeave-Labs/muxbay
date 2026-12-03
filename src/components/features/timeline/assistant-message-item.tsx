import { isValidElement, memo, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import CopyButton from '@/components/ui/copy-button';
import MarkdownLink from '@/components/features/timeline/markdown-link';
import { markdownUrlTransform } from '@/lib/url-safety';
import type { ITimelineAssistantMessage } from '@/types/timeline';

const extractCodeLanguage = (children: ReactNode): string | null => {
  if (!isValidElement<{ className?: string }>(children)) return null;
  const className = children.props?.className;
  if (typeof className !== 'string') return null;
  const match = className.match(/(?:^|\s)language-([^\s]+)/);
  return match ? match[1] : null;
};

const CodeBlockWithCopy = ({ children, ...props }: HTMLAttributes<HTMLPreElement>) => {
  const t = useTranslations('terminal');
  const preRef = useRef<HTMLPreElement>(null);
  const language = extractCodeLanguage(children);

  return (
    <div className="group/code my-2.5 overflow-hidden rounded-lg border border-border/60 bg-muted/35">
      <div className="flex items-center justify-between border-b border-border/50 bg-muted/70 px-3 py-1">
        <span className="font-mono text-[11px] text-muted-foreground">
          {language ?? 'code'}
        </span>
        <CopyButton
          getText={() => preRef.current?.innerText?.trim() ?? ''}
          label={t('copyCode')}
          copiedLabel={t('copyPaneSuccess')}
          failedLabel={t('copyPaneCopyFailed')}
          iconSize={12}
        />
      </div>
      <pre ref={preRef} {...props} className="m-0 overflow-x-auto bg-transparent p-3">
        {children}
      </pre>
    </div>
  );
};

const REMARK_PLUGINS = [remarkGfm];
const REHYPE_PLUGINS = [rehypeHighlight];
const MARKDOWN_COMPONENTS = {
  a: MarkdownLink,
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
      <div className="prose prose-sm dark:prose-invert max-w-none break-words text-sm [&_h1]:text-[1.6em] [&_h1]:mt-[1.4em] [&_h1]:mb-[0.6em] [&_pre]:m-0 [&_pre]:bg-transparent [&_pre]:p-0 [&_pre_code]:text-foreground [&_code]:text-[0.9em] [&_code.hljs]:text-[1em] [&_code]:font-normal [&_code]:font-mono [&_code::before]:content-none [&_code::after]:content-none">
        <ReactMarkdown
          remarkPlugins={REMARK_PLUGINS}
          rehypePlugins={REHYPE_PLUGINS}
          urlTransform={markdownUrlTransform}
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
