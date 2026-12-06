import { useState } from 'react';

const STITCH_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDJevjju1ZyGG_ayGjKkzGuFkyaVQHsCHlM6NCrdjSYq6XmdybkGkvVI0AsW292e6Q2n8OFceXG970qMCMNFSiWUdljfGoQTJo8VrZel68YmltWLfwSUYVEwI7Ou0ByWfqKFhKgREWPKor2pizlwjt4Povxf2-n69hCiuYpn5TKbFAV_IAXUI2VbJPReNcEOdH5yT_p7Wbyq3JFNK9HKTa4zLe-SvYdD__9HOseVg';

export function BrandLogo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = size === 'lg' ? 'w-16 h-16 rounded-md' : 'w-11 h-11 rounded';

  if (imgFailed) {
    return (
      <div
        className={`${sizeClass} bg-brand-charcoal border border-dark-outline-variant flex items-center justify-center shrink-0`}
        aria-label="شعار Bridge Junction"
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" aria-hidden="true">
          <path
            d="M7 26C11 16 29 16 33 26"
            stroke="#F5A623"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M12 26V17M28 26V17M20 26V14" stroke="#E0E3E5" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M5 28H35" stroke="#B5B9BC" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={STITCH_LOGO_URL}
      alt="شعار Bridge Junction"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} object-contain bg-brand-charcoal shrink-0`}
    />
  );
}
