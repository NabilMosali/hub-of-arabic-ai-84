import type { SVGProps } from 'react';

/** An original twelve-ray educational mark, not an official wordmark. */
export default function ClaudeStarIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M24 20V5" transform={`rotate(${i * 30} 24 24)`} stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />)}
  </svg>;
}
