/**
 * The VeloxFlux sun mark — same 16-ray geometry used on the landing page
 * (index.html / logo.svg), reproduced exactly so the app and the sales
 * site share one consistent brand mark.
 */
export function Logo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      aria-label="VeloxFlux"
    >
      <circle cx="100" cy="100" r="98" fill="#EDEEE7" stroke="#1B2320" strokeWidth="3" />
      <g fill="#1B2320">
        <path d="M96.2 66.2 L100.0 4.0 L103.8 66.2 Z" />
        <path d="M109.4 67.3 L129.8 27.9 L116.5 70.3 Z" />
        <path d="M121.2 73.4 L167.9 32.1 L126.6 78.8 Z" />
        <path d="M129.7 83.5 L172.1 70.2 L132.7 90.6 Z" />
        <path d="M133.8 96.2 L196.0 100.0 L133.8 103.8 Z" />
        <path d="M132.7 109.4 L172.1 129.8 L129.7 116.5 Z" />
        <path d="M126.6 121.2 L167.9 167.9 L121.2 126.6 Z" />
        <path d="M116.5 129.7 L129.8 172.1 L109.4 132.7 Z" />
        <path d="M103.8 133.8 L100.0 196.0 L96.2 133.8 Z" />
        <path d="M90.6 132.7 L70.2 172.1 L83.5 129.7 Z" />
        <path d="M78.8 126.6 L32.1 167.9 L73.4 121.2 Z" />
        <path d="M70.3 116.5 L27.9 129.8 L67.3 109.4 Z" />
        <path d="M66.2 103.8 L4.0 100.0 L66.2 96.2 Z" />
        <path d="M67.3 90.6 L27.9 70.2 L70.3 83.5 Z" />
        <path d="M73.4 78.8 L32.1 32.1 L78.8 73.4 Z" />
        <path d="M83.5 70.3 L70.2 27.9 L90.6 67.3 Z" />
      </g>
      <circle cx="100" cy="100" r="27" fill="#C99A3A" stroke="#1B2320" strokeWidth="3" />
      <circle cx="100" cy="100" r="7" fill="#1B2320" />
    </svg>
  );
}
