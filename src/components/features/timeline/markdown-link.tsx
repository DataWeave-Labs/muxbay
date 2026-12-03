import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useLayoutStore } from '@/hooks/use-layout';
import { isSafeLocalFileUrl } from '@/lib/url-safety';

const MarkdownLink = (props: AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const href = props.href;
  if (isSafeLocalFileUrl(href)) {
    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      void useLayoutStore.getState().openInWebBrowser(href);
    };
    return (
      <a
        {...props}
        href={href}
        title={props.title ?? href}
        onClick={handleClick}
      />
    );
  }
  return <a {...props} target="_blank" rel="noopener noreferrer" />;
};

export default MarkdownLink;
