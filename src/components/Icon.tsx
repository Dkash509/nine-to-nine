import React from 'react';
import Svg, { Path, Circle, Rect, Line, G, Polyline } from 'react-native-svg';
import { colors } from '../theme/theme';

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

// Custom hand-drawn-style icons. Stroke-based + a few solid accents so they feel distinct
// from stock Material/Feather. Designed at a 24x24 grid.

const wrap = (
  size: number,
  color: string,
  sw: number,
  children: React.ReactNode,
  fillBg?: string
) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {fillBg && <Circle cx="12" cy="12" r="11" fill={fillBg} />}
    <G stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {children}
    </G>
  </Svg>
);

export const ShawarmaIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M6 4l12 2-3 16-6-1z" />
      <Path d="M8 8l8 1.3" />
      <Path d="M7.5 12l8.4 1.3" />
      <Path d="M7 16l8.2 1.2" />
      <Path d="M10 5.5l-1.5 14" />
    </>
  );

export const PlatterIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M2.5 14c0-2 4.3-4 9.5-4s9.5 2 9.5 4" />
      <Path d="M2 14h20l-1.5 4.5a2 2 0 01-1.9 1.4H5.4a2 2 0 01-1.9-1.4z" />
      <Circle cx="8" cy="12" r="1.2" fill={color} stroke="none" />
      <Circle cx="12" cy="11.4" r="1.2" fill={color} stroke="none" />
      <Circle cx="16" cy="12" r="1.2" fill={color} stroke="none" />
      <Path d="M12 7v2" />
      <Path d="M10 6.5l4 0" />
    </>
  );

export const ComboIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M5 8l3-3 4 1 2-2 3 2 2 4-2 3-4-1-3 3-3-1z" />
      <Path d="M9 12l3 1" />
      <Circle cx="17" cy="17" r="3" />
      <Path d="M15.5 17l1 1 2-2" />
    </>
  );

export const DrinkIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M6 4h12l-1.2 16a2 2 0 01-2 1.8H9.2a2 2 0 01-2-1.8z" />
      <Path d="M6.5 8.5h11" />
      <Path d="M12 11v6" />
      <Path d="M9.5 14h5" />
    </>
  );

export const SidesIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M7 9h10l-1 11a1 1 0 01-1 1H9a1 1 0 01-1-1z" />
      <Path d="M8 12l1 1 2-1 1 1 2-1 1 1 1-1" />
      <Path d="M10 4v3" />
      <Path d="M12 3.5v3.5" />
      <Path d="M14 4v3" />
    </>
  );

export const CartIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M3 4h2.5l2 13.5a1.5 1.5 0 001.5 1.3h8" />
      <Path d="M7.5 7h13l-1.5 8.5a1.5 1.5 0 01-1.5 1.2H9.5" />
      <Circle cx="10" cy="21" r="1.2" fill={color} stroke="none" />
      <Circle cx="17" cy="21" r="1.2" fill={color} stroke="none" />
    </>
  );

export const BackIcon = ({ size = 24, color = colors.text, strokeWidth = 2 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M14 6l-6 6 6 6" />
      <Path d="M8 12h12" />
    </>
  );

export const PlusIcon = ({ size = 24, color = colors.white, strokeWidth = 2.4 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M12 5v14" />
      <Path d="M5 12h14" />
    </>
  );

export const MinusIcon = ({ size = 24, color = colors.text, strokeWidth = 2.4 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M5 12h14" />
    </>
  );

export const FireIcon = ({ size = 24, color = colors.warning, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M12 3s-1 2.5-3 4-3 3.5-3 6a6 6 0 0012 0c0-2-1-3.5-2.5-5C14 6 13.5 5 13.5 3" />
      <Path d="M10 14a2 2 0 104 0c0-1-.7-1.5-1.3-2.2" />
    </>
  );

export const ClockIcon = ({ size = 24, color = colors.textMuted, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3 2" />
    </>
  );

export const PinIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z" />
      <Circle cx="12" cy="10" r="2.5" />
    </>
  );

export const PhoneIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M5 4h3l2 5-2.5 1.5a11 11 0 005 5L14 13l5 2v3a2 2 0 01-2 2A14 14 0 013 6a2 2 0 012-2z" />
    </>
  );

export const BikeIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="5.5" cy="17" r="3" />
      <Circle cx="18.5" cy="17" r="3" />
      <Path d="M5.5 17l5-9h5l3 9" />
      <Path d="M10 8h4l2 4" />
      <Path d="M14 3h3" />
    </>
  );

export const ChefIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M6 11a4 4 0 011-7.8A4 4 0 0112 3a4 4 0 015 .2A4 4 0 0118 11" />
      <Path d="M6 11h12v6a2 2 0 01-2 2H8a2 2 0 01-2-2z" />
      <Path d="M9 14v3" />
      <Path d="M12 14v3" />
      <Path d="M15 14v3" />
    </>
  );

export const CheckIcon = ({ size = 24, color = colors.success, strokeWidth = 2.4 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M5 12.5l4 4 10-10" />
    </>
  );

export const CheckCircleIcon = ({
  size = 24,
  color = colors.success,
  strokeWidth = 2,
}: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M8 12.5l3 3 5-6" />
    </>
  );

export const ReceiptIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M5 3h14v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z" />
      <Path d="M8 8h8" />
      <Path d="M8 12h8" />
      <Path d="M8 16h5" />
    </>
  );

export const SearchIcon = ({ size = 24, color = colors.textMuted, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="11" cy="11" r="7" />
      <Path d="M16 16l4 4" />
    </>
  );

export const StarIcon = ({ size = 24, color = colors.warning, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path
        d="M12 3l2.6 5.6 6.1.7-4.6 4.2 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.3 9.3l6.1-.7z"
        fill={color}
      />
    </>
  );

export const TrashIcon = ({ size = 24, color = colors.danger, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M4 7h16" />
      <Path d="M9 7V4h6v3" />
      <Path d="M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13" />
      <Path d="M10 11v7" />
      <Path d="M14 11v7" />
    </>
  );

export const LockIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Rect x="5" y="11" width="14" height="9.5" rx="2.2" />
      <Path d="M8 11V8a4 4 0 018 0v3" />
      <Path d="M12 14.5v2.5" />
    </>
  );

export const ShieldIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M12 3l7 3v5c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z" />
      <Path d="M9 12l2 2 4-4.5" />
    </>
  );

export const BellIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M6 16V11a6 6 0 1112 0v5l2 2H4z" />
      <Path d="M10 21a2 2 0 004 0" />
    </>
  );

export const UserIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </>
  );

export const ChevronRightIcon = ({ size = 24, color = colors.textSubtle, strokeWidth = 2 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M9 6l6 6-6 6" />
    </>
  );

export const GearIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="12" cy="12" r="3" />
      <Path d="M12 2.5l1.4 2.6 2.9-.6 .5 2.9 2.6 1.4-1.3 2.6 1.3 2.6-2.6 1.4-.5 2.9-2.9-.6L12 21.5l-1.4-2.6-2.9.6-.5-2.9L4.6 15l1.3-2.6L4.6 9.8l2.6-1.4.5-2.9 2.9.6z" />
    </>
  );

export const InfoIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 11v5" />
      <Path d="M12 7.5v.5" />
    </>
  );

export const DocumentIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M6 3h8l4 4v14H6z" />
      <Path d="M14 3v4h4" />
      <Path d="M9 12h6" />
      <Path d="M9 16h6" />
    </>
  );

export const MailIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Rect x="3" y="5" width="18" height="14" rx="2" />
      <Path d="M3.5 7l8.5 6 8.5-6" />
    </>
  );

export const LogOutIcon = ({ size = 24, color = colors.danger, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M14 4H6a2 2 0 00-2 2v12a2 2 0 002 2h8" />
      <Path d="M17 8l4 4-4 4" />
      <Path d="M21 12H10" />
    </>
  );

export const SparkleIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" fill={color} />
      <Path d="M19 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill={color} />
    </>
  );

export const HeartIcon = ({ size = 24, color = colors.text, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M12 20.5S4 16 4 9.8A4.2 4.2 0 0112 6a4.2 4.2 0 018 3.8c0 6.2-8 10.7-8 10.7z" />
    </>
  );

export const HeartFilledIcon = ({ size = 24, color = colors.primary }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 20.5S4 16 4 9.8A4.2 4.2 0 0112 6a4.2 4.2 0 018 3.8c0 6.2-8 10.7-8 10.7z"
      fill={color}
    />
  </Svg>
);

export const GiftIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M5 11h14v9H5z" />
      <Path d="M3.5 7.5h17V11h-17z" />
      <Path d="M12 7.5v12.5" />
      <Path d="M12 7.5C10 7.5 8 6.7 8 5.2A2 2 0 0112 4.8a2 2 0 014 .4C16 6.7 14 7.5 12 7.5z" />
    </>
  );

export const TagIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M4 4h7l9 9-7 7-9-9z" />
      <Circle cx="8.5" cy="8.5" r="1.5" fill={color} stroke="none" />
    </>
  );

export const RepeatIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M17 3.5l3 3-3 3" />
      <Path d="M20 6.5H9a4 4 0 00-4 4" />
      <Path d="M7 20.5l-3-3 3-3" />
      <Path d="M4 17.5h11a4 4 0 004-4" />
    </>
  );

export const HomeIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M4 11l8-7 8 7" />
      <Path d="M6 10v9h12v-9" />
      <Path d="M10 19v-5h4v5" />
    </>
  );

export const BriefcaseIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Rect x="3" y="7" width="18" height="13" rx="2" />
      <Path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
      <Path d="M3 12.5h18" />
    </>
  );

export const TargetIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Circle cx="12" cy="12" r="7" />
      <Circle cx="12" cy="12" r="2.4" fill={color} stroke="none" />
      <Path d="M12 2v3" />
      <Path d="M12 19v3" />
      <Path d="M2 12h3" />
      <Path d="M19 12h3" />
    </>
  );

export const TruckIcon = ({ size = 24, color = colors.primary, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Path d="M2 7h11v9H2z" />
      <Path d="M13 10h5l3 3v3h-8z" />
      <Circle cx="6" cy="18" r="2" />
      <Circle cx="17" cy="18" r="2" />
    </>
  );

export const MoneyIcon = ({ size = 24, color = colors.success, strokeWidth = 1.8 }: IconProps) =>
  wrap(
    size,
    color,
    strokeWidth,
    <>
      <Rect x="2.5" y="6.5" width="19" height="11" rx="1.5" />
      <Circle cx="12" cy="12" r="2.5" />
      <Path d="M5 9.5v5" />
      <Path d="M19 9.5v5" />
    </>
  );

export const FlameDotIcon = ({ size = 14, color = colors.warning }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 2s-1 2.5-3 4-3 3.5-3 6a6 6 0 0012 0c0-2-1-3.5-2.5-5C14 5 13.5 4 13.5 2"
      fill={color}
    />
  </Svg>
);

export const CategoryIcon = ({
  name,
  size = 24,
  color,
}: {
  name: string;
  size?: number;
  color?: string;
}) => {
  switch (name) {
    case 'wrap':
      return <ShawarmaIcon size={size} color={color} />;
    case 'platter':
      return <PlatterIcon size={size} color={color} />;
    case 'combo':
      return <ComboIcon size={size} color={color} />;
    case 'sides':
      return <SidesIcon size={size} color={color} />;
    case 'drink':
      return <DrinkIcon size={size} color={color} />;
    default:
      return <ShawarmaIcon size={size} color={color} />;
  }
};
