import React from 'react';

interface HeroTitleProps {
  title: string;
}

export const HeroTitle: React.FC<HeroTitleProps> = ({ title }) => {
  return (
    <h1 className="font-spezial w-full max-w-[1200px] text-left text-[clamp(35px,9.2vw,48px)] sm:text-[clamp(42px,5.2vw,58px)] lg:text-[clamp(46px,4.5vw,76px)] leading-[1.28] sm:leading-[1.18] lg:leading-[1.13] tracking-[-0.024em] font-normal text-white">
      {title}
    </h1>
  );
};
