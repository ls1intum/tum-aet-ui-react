import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import { cx } from '../../internal/cx';
import { useTranslate } from '../../internal/i18n';
import { XIcon } from '../../internal/icons';

/** Snap points are not supported: the drawer is as large as its content and either open or closed. */
export type DrawerProps<Payload = unknown> = Omit<
  BaseDrawer.Root.Props<Payload>,
  'snapPoints' | 'defaultSnapPoint' | 'snapPoint' | 'onSnapPointChange' | 'snapToSequentialPoints'
>;

/** `swipeDirection` is both the edge the drawer sits at and the direction that swipes it away; the default is `down`. */
export function Drawer<Payload = unknown>(props: DrawerProps<Payload>) {
  return <BaseDrawer.Root {...props} />;
}

export type DrawerTriggerProps<Payload = unknown> = BaseDrawer.Trigger.Props<Payload>;
export function DrawerTrigger<Payload = unknown>({ className, ...props }: DrawerTriggerProps<Payload>) {
  return (
    <BaseDrawer.Trigger
      {...props}
      className={(state) =>
        cx('tumaet-ui-drawer-trigger', typeof className === 'function' ? className(state) : className)
      }
    />
  );
}

export type DrawerPortalProps = BaseDrawer.Portal.Props;
export function DrawerPortal({ className, ...props }: DrawerPortalProps) {
  return (
    <BaseDrawer.Portal
      {...props}
      className={(state) =>
        cx('tumaet-ui-drawer-portal', typeof className === 'function' ? className(state) : className)
      }
    />
  );
}

export type DrawerBackdropProps = BaseDrawer.Backdrop.Props;
export function DrawerBackdrop({ className, ...props }: DrawerBackdropProps) {
  return (
    <BaseDrawer.Backdrop
      {...props}
      className={(state) =>
        cx('tumaet-ui-drawer-backdrop', typeof className === 'function' ? className(state) : className)
      }
    />
  );
}

export type DrawerPopupProps = BaseDrawer.Popup.Props;
/** The panel, inside the viewport that handles swiping and locks page scrolling. */
export function DrawerPopup({ className, children, ...props }: DrawerPopupProps) {
  return (
    <BaseDrawer.Viewport className="tumaet-ui-drawer-viewport">
      <BaseDrawer.Popup
        {...props}
        className={(state) => cx('tumaet-ui-drawer', typeof className === 'function' ? className(state) : className)}
      >
        <BaseDrawer.Content className="tumaet-ui-drawer-layout">{children}</BaseDrawer.Content>
      </BaseDrawer.Popup>
    </BaseDrawer.Viewport>
  );
}

export type DrawerTitleProps = BaseDrawer.Title.Props;
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <BaseDrawer.Title
      {...props}
      className={(state) =>
        cx('tumaet-ui-drawer-title', typeof className === 'function' ? className(state) : className)
      }
    />
  );
}

export type DrawerDescriptionProps = BaseDrawer.Description.Props;
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <BaseDrawer.Description
      {...props}
      className={(state) =>
        cx('tumaet-ui-drawer-description', typeof className === 'function' ? className(state) : className)
      }
    />
  );
}

export type DrawerCloseProps = BaseDrawer.Close.Props;
export function DrawerClose({ className, children, 'aria-label': ariaLabel, ...props }: DrawerCloseProps) {
  const t = useTranslate();
  const iconOnly = children === undefined || children === null;
  return (
    <BaseDrawer.Close
      {...props}
      aria-label={ariaLabel ?? (iconOnly ? t('tumAetUi.dialog.close') : undefined)}
      data-icon-only={iconOnly || undefined}
      className={(state) =>
        cx('tumaet-ui-drawer-close', typeof className === 'function' ? className(state) : className)
      }
    >
      {children ?? <XIcon />}
    </BaseDrawer.Close>
  );
}
