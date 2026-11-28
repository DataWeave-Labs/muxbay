import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

interface IGeminiIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

const GeminiIcon = ({ className, size, ...props }: IGeminiIconProps) => (
  <svg
    {...props}
    width={size ?? '1em'}
    height={size ?? '1em'}
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('shrink-0', className)}
  >
    <path
      fill="currentColor"
      d="M12 2c.3 5.1 4.9 9.7 10 10-5.1.3-9.7 4.9-10 10-.3-5.1-4.9-9.7-10-10 5.1-.3 9.7-4.9 10-10Z"
    />
  </svg>
);

export default GeminiIcon;
