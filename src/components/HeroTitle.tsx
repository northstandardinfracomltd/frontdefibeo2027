import React from 'react';

interface HeroTitleProps {
  title: string;
}

export const HeroTitle: React.FC<HeroTitleProps> = ({ title }) => {
  return (
    <h1 className="font-spezial w-full text-left text-[30px] sm:text-[clamp(44px,5.4vw,64px)] lg:text-[clamp(58px,5.6vw,96px)] leading-[1.24] sm:leading-[1.18] lg:leading-[1.11] tracking-[-0.024em] font-normal text-white">
      {title}
    </h1>
  );
};
