import React from 'react';
import { CollaborativeTypewriter } from './CollaborativeTypewriter';

interface HeroTitleProps {
  line1: string;
  line2Prefix: string;
  line2Cycling: string[];
  line2Suffix: string;
  line3: string;
}

export const HeroTitle: React.FC<HeroTitleProps> = ({
  line1,
  line2Prefix,
  line2Cycling,
  line2Suffix,
  line3,
}) => {
  return (
    <h1 className="font-spezial w-full text-center sm:text-left text-[clamp(34px,5.2vw,72px)] lg:text-[clamp(58px,5.8vw,104px)] leading-[1.14] tracking-[-0.024em] font-normal text-white">
      <span className="block">{line1}</span>
      <span className="block">
        {line2Prefix}
        <CollaborativeTypewriter phrases={line2Cycling} label="Sam" />
        {line2Suffix}
      </span>
      <span className="block">{line3}</span>
    </h1>
  );
};
