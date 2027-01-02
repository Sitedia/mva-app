/** The thin line icons of the site (DEC-334), in the color of the text around them. */
import SvgIcon from '@mui/material/SvgIcon';

const SHAPES = {
  menu: 'M4 8.5h16M4 15.5h16',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  checklist: 'M3.5 7l1.8 1.8L8.5 5.5M3.5 16l1.8 1.8 3.2-3.3M12.5 7.5h8M12.5 16.5h8',
  send: 'M12 19V5M6 11l6-6 6 6',
  chat: 'M12 4a8 8 0 1 1-3.8 15L4 20l1-4.1A8 8 0 0 1 12 4zM8.5 12h.01M12 12h.01M15.5 12h.01',
  share: 'M12 15V4M8 7.5L12 3.5l4 4M6 11.5H5V20h14v-8.5h-1',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  more: 'M12 5v14M5 12h14',
  external: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
  search: 'M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM16 16l4.5 4.5',
} as const;

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: keyof typeof SHAPES;
  size?: number;
  className?: string;
}) {
  return (
    <SvgIcon
      {...(className && { className })}
      sx={{
        fontSize: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }}
    >
      <path d={SHAPES[name]} />
    </SvgIcon>
  );
}
