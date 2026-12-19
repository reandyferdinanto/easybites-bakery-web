import type { SVGProps } from 'react';

export type IconName =
  | 'ig'
  | 'cookie'
  | 'bread'
  | 'book'
  | 'close'
  | 'plus'
  | 'menu'
  | 'grid'
  | 'bag'
  | 'search'
  | 'heart'
  | 'home'
  | 'pencil'
  | 'trash'
  | 'arrow-up-right'
  | 'arrow-left'
  | 'image'
  | 'check'
  | 'chevron-right'
  | 'calendar'
  | 'calculator'
  | 'backspace'
  | 'grip'
  | 'timer'
  | 'play'
  | 'pause'
  | 'replay'
  | 'chevron-up'
  | 'chevron-down';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: IconName;
  className?: string;
};

export function Icon({ name, className = 'icon', ...props }: IconProps) {
  return (
    <svg {...props} aria-hidden="true" className={className}>
      <use href={`/icons.svg#${name}`} />
    </svg>
  );
}
