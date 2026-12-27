import type { HTMLAttributes, Ref } from 'react';
import { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import { cx } from '../../internal/cx';
import { UserIcon } from '../../internal/icons';

export type AvatarSize = 'small' | 'default' | 'large' | 'xlarge';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Full name of the person: the accessible name, the initials and their colour come from it. */
  name?: string;
  /** Address of the picture. The initials stay until it is loaded, and when it fails. */
  src?: string;
  size?: AvatarSize;
  /** Hides the avatar from assistive technology. Use it next to the visible name, which would be read twice otherwise. */
  decorative?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

const TONES = 8;

function initialsOf(words: readonly string[]): string {
  const outer = words.length > 1 ? [words[0], words.at(-1)] : words;
  return outer
    .map((word = '') => {
      // Composed first, so a separately encoded accent stays with its letter.
      const first = word.normalize('NFC').codePointAt(0);
      return first === undefined ? '' : String.fromCodePoint(first);
    })
    .join('')
    .toUpperCase();
}

/** The same name always gets the same colour, on every page and in every session. */
function toneOf(words: readonly string[]): number {
  let hash = 0;
  for (const char of words.join(' ')) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return (hash % TONES) + 1;
}

/**
 * Picture of a person, or their initials. Without a name and a picture it shows a placeholder icon.
 * An avatar without any name is hidden from assistive technology.
 */
export function Avatar({
  name = '',
  src,
  size = 'default',
  decorative = false,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-hidden': ariaHidden,
  ...rest
}: AvatarProps) {
  const words = name.split(/\s+/).filter((word) => word !== '');
  const label = ariaLabel ?? words.join(' ');
  const named = label !== '' || ariaLabelledBy !== undefined;
  const hidden = decorative || !named || ariaHidden === true || ariaHidden === 'true';
  return (
    <BaseAvatar.Root
      {...rest}
      role={hidden ? undefined : 'img'}
      aria-label={hidden || label === '' ? undefined : label}
      aria-labelledby={hidden ? undefined : ariaLabelledBy}
      aria-hidden={hidden || undefined}
      data-size={size}
      data-tone={words.length > 0 ? toneOf(words) : undefined}
      className={cx('tumaet-ui-avatar', className)}
    >
      {src === undefined || src === '' ? null : (
        <BaseAvatar.Image className="tumaet-ui-avatar-image" src={src} alt="" />
      )}
      <BaseAvatar.Fallback className="tumaet-ui-avatar-fallback">
        {words.length > 0 ? initialsOf(words) : <UserIcon />}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
