import React from 'react';

const LOGO_URL = `${import.meta.env.BASE_URL}zeno-new-logo.png`;

/**
 * ZenoLogo - The Zeno mascot logo
 * Clean circular crop, no inline border-radius hacks
 */
export function ZenoLogo({ size = 32, className = '' }) {
  return (
    <img
      src={LOGO_URL}
      alt="Zeno"
      width={size}
      height={size}
      className={`rounded-full object-cover ${className}`}
    />
  );
}

/**
 * ZenoLogoMini - Smaller version
 */
export function ZenoLogoMini({ size = 24, className = '' }) {
  return (
    <img
      src={LOGO_URL}
      alt="Zeno"
      width={size}
      height={size}
      className={`rounded-full object-cover ${className}`}
    />
  );
}

export default ZenoLogo;
