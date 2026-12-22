import React from 'react';

const TAB_FAVICON_URL =
  'https://civilprom.s3.eu-north-1.amazonaws.com/navopenedicondefibeo2027.svg';

/**
 * 20 staggered vertical prism-gradient columns inspired by the luminous
 * white -> yellow/emerald -> turquoise -> electric blue glass-flute artwork,
 * combining smooth vertical fades with selective crisp horizontal step cuts.
 */
const PRISM_COLUMNS: string[] = [
  // 1 — warm golden yellow into teal and cobalt
  'linear-gradient(180deg, #FFFFFF 0%, #FFF7B8 20%, #FDE86E 44%, #6ED88A 69%, #1CB3CE 85%, #0D64F2 100%)',
  // 2 — soft white -> pale lemon -> mint -> bright cyan -> blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 18%, #FBF5B2 38%, #54D78C 64%, #1AB4D2 82%, #0A5DF0 100%)',
  // 3 — crisp mint-emerald down to turquoise & deep blue
  'linear-gradient(180deg, #FFFFFF 0%, #E7FBEB 16%, #45D582 42%, #1EC2B4 66%, #148BE0 86%, #0B59EE 100%)',
  // 4 — white -> emerald with crisp horizontal glass-step into turquoise -> azure -> royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 12%, #B5F3C8 24%, #2DCF7B 46%, #1FC3C4 46.2%, #24A5E6 76%, #1474F0 92%, #0B58EE 100%)',
  // 5 — soft white -> lemon-mint -> vivid cyan -> royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 28%, #E7F9BF 46%, #43D49C 68%, #16A6DE 86%, #0D5FF0 100%)',
  // 6 — tall white fade -> cyan-turquoise -> sharp bottom step into electric blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 34%, #B5EFE8 54%, #22B8D6 74%, #1A8BE8 86%, #0E6CF5 86.2%, #0952EC 100%)',
  // 7 — white -> soft aqua -> deep sky blue -> vivid royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 24%, #CCF5D7 44%, #3CCEA0 64%, #1397E4 82%, #0855F0 100%)',
  // 8 — pale lime -> emerald -> crisp horizontal step into seafoam-cyan -> blue
  'linear-gradient(180deg, #FFFFFF 0%, #EFFCD1 22%, #44D57F 55%, #24C4B6 55.2%, #1D9CD8 84%, #0B5AEF 100%)',
  // 9 — tall white -> emerald -> crisp horizontal step into turquoise -> azure
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 26%, #94EBB0 44%, #31D083 61%, #23BDC9 61.2%, #1B93DD 88%, #0C5CF0 100%)',
  // 10 — luminous white -> pale mint -> teal -> deep electric blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 30%, #DCF9CE 48%, #34CE98 70%, #147DE4 88%, #074FEB 100%)',
  // 11 — warm creamy yellow accent in center -> mint -> bright cyan -> cobalt
  'linear-gradient(180deg, #FFFFFF 0%, #FFF7BF 26%, #FBE987 44%, #6CD896 66%, #1AAAD4 84%, #0B5CF0 100%)',
  // 12 — white -> mint-emerald -> teal -> cobalt
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 20%, #B8F2BE 38%, #47D48C 60%, #17A3D6 82%, #0B5BF0 100%)',
  // 13 — clean white -> soft aqua-mint -> turquoise -> royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 26%, #D7F8E0 46%, #2AC8B0 68%, #1594DF 86%, #0A57EE 100%)',
  // 14 — white -> pale yellow-mint -> emerald -> deep teal -> crisp bottom blue step
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 22%, #C9F5C2 42%, #35D08A 66%, #149ED2 90%, #0E68F3 90.2%, #0952ED 100%)',
  // 15 — signature tall emerald -> crisp mid horizontal step into vibrant turquoise -> azure -> royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 14%, #9CEEB8 28%, #28CE7A 46%, #18C0C7 46.2%, #24A0E8 78%, #157AF2 91%, #0B56EE 100%)',
  // 16 — white -> soft lime -> vivid emerald -> turquoise -> royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 20%, #C6F5B0 38%, #39D37E 62%, #1AB6CE 82%, #0B5BEF 100%)',
  // 17 — luminous warm yellow band -> soft mint -> bright teal -> electric blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFF8C2 20%, #FDE86F 48%, #7ED988 69%, #1CB0CE 85%, #0C5CF0 100%)',
  // 18 — lime-yellow -> bright green -> sea-teal -> deep blue
  'linear-gradient(180deg, #FFFFFF 0%, #F4F9AF 24%, #9AE76B 44%, #3CD184 68%, #179FD6 86%, #0A56EE 100%)',
  // 19 — pale lime-green -> emerald -> crisp horizontal step into cyan -> azure -> royal blue
  'linear-gradient(180deg, #FFFFFF 0%, #E7FBC0 18%, #4CD77F 54%, #25BEC9 54.2%, #1A92DE 86%, #0A57EE 100%)',
  // 20 — white -> soft lemon -> aqua-cyan -> vivid cobalt blue
  'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 24%, #E6F8C8 44%, #40D49E 66%, #16A6DE 84%, #0B5CF2 100%)',
];

export const BrowserIllustration: React.FC = () => {
  return (
    <div
      className="w-full select-none"
      aria-label="Aperçu navigateur Defibeo"
      role="img"
    >
      <div className="rounded-tl-[18px] border-t-[1.5px] border-l-[1.5px] border-[#000000] bg-white overflow-hidden shadow-[-10px_-6px_28px_rgba(0,0,0,0.06)]">
        {/* Top Chrome / Tab Bar (Monochrome B&W) */}
        <div className="flex items-end bg-[#F4F4F5] pt-3.5 pl-5 pr-4">
          {/* Three crisp black & white window control circles */}
          <div className="flex items-center gap-[9px] pb-[14px] shrink-0">
            <span className="w-[11px] h-[11px] rounded-full bg-[#000000] block" />
            <span className="w-[11px] h-[11px] rounded-full border-[1.5px] border-[#000000] bg-white block" />
            <span className="w-[11px] h-[11px] rounded-full border-[1.5px] border-[#000000] bg-white block" />
          </div>

          {/* Active Browser Tab */}
          <div className="relative z-10 ml-5 -mb-[1.5px] flex items-center justify-between min-w-[215px] sm:min-w-[265px] h-[42px] px-3.5 rounded-t-[11px] border-t-[1.5px] border-x-[1.5px] border-[#000000] bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={TAB_FAVICON_URL}
                alt=""
                aria-hidden="true"
                className="w-[20px] h-[20px] object-contain shrink-0 block bg-transparent border-0"
              />
              <span className="text-[14px] font-medium text-[#000000] truncate">
                Defibeo
              </span>
            </div>
            {/* Close tab X */}
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="text-[#000000] shrink-0 ml-3"
              aria-hidden="true"
            >
              <path
                d="M2.25 2.25L9.75 9.75M9.75 2.25L2.25 9.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* New tab plus icon */}
          <div className="pb-[12px] pl-3.5 text-[#000000] shrink-0">
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 2.5V13.5M2.5 8H13.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Navigation & Address Bar */}
        <div className="relative flex items-center gap-3.5 pl-4 pr-0 py-2.5 bg-white border-t-[1.5px] border-b-[1.5px] border-[#000000]">
          {/* Back / Forward / Refresh icons */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Back arrow */}
            <svg
              width="17"
              height="17"
              viewBox="0 0 16 16"
              fill="none"
              className="text-[#000000]"
              aria-hidden="true"
            >
              <path
                d="M13 8H3.5M3.5 8L7.25 4.25M3.5 8L7.25 11.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {/* Forward arrow (muted gray) */}
            <svg
              width="17"
              height="17"
              viewBox="0 0 16 16"
              fill="none"
              className="text-[#C4C4C4]"
              aria-hidden="true"
            >
              <path
                d="M3 8H12.5M12.5 8L8.75 4.25M12.5 8L8.75 11.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {/* Refresh icon */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="text-[#000000]"
              aria-hidden="true"
            >
              <path
                d="M12.7 8A4.7 4.7 0 1 1 11.3 4.65L13 6.2M13 6.2V3.2M13 6.2H10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* URL Pill extending flush to the right viewport edge */}
          <div className="flex-1 flex items-center gap-2.5 h-[38px] pl-4 pr-6 rounded-l-full border-[1.25px] border-r-0 border-[#000000]/25 bg-[#F7F7F7]">
            {/* Solid black lock icon */}
            <svg
              width="12"
              height="14"
              viewBox="0 0 11 13"
              fill="none"
              className="text-[#000000] shrink-0"
              aria-hidden="true"
            >
              <rect
                x="1"
                y="5.5"
                width="9"
                height="6.5"
                rx="1.6"
                fill="currentColor"
              />
              <path
                d="M3 5.5V4C3 2.61929 4.11929 1.5 5.5 1.5C6.88071 1.5 8 2.61929 8 4V5.5"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-[16px] font-medium text-[#000000] tracking-[-0.01em] whitespace-nowrap">
              defibeo.com
            </span>
          </div>
        </div>

        {/* Browser Viewport Content — Staggered Prism Vertical Gradient Columns */}
        <div className="relative h-[160px] sm:h-[192px] lg:h-[212px] w-full flex overflow-hidden bg-white">
          {PRISM_COLUMNS.map((gradient, idx) => (
            <div
              key={idx}
              className="flex-1 h-full"
              style={{ background: gradient }}
            />
          ))}
          {/* Subtle top inner shadow directly under browser toolbar */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-4"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 0, 0, 0.06) 0%, rgba(0, 0, 0, 0) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
