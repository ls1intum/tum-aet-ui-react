import type { ReactNode, Ref } from 'react';
import { Toast as BaseToast } from '@base-ui/react/toast';
import { cx } from '../../internal/cx';
import { useTranslate } from '../../internal/i18n';
import { CircleCheckIcon, CircleXIcon, InfoIcon, WarningIcon, XIcon } from '../../internal/icons';

export type ToastSeverity = 'info' | 'success' | 'warn' | 'error';

export interface ToastOptions {
  title?: ReactNode;
  description?: ReactNode;
  /** Colour and icon. `error` interrupts screen readers, all others wait for a pause. Defaults to `info`. */
  severity?: ToastSeverity;
  /** Milliseconds until the toast closes by itself; `0` keeps it open. Defaults to the `timeout` of the Toaster. */
  timeout?: number;
  /** Adding a toast with the id of a visible one replaces its content and restarts its time. */
  id?: string;
  /** Called when the toast closes, by the user or by itself. */
  onClose?: () => void;
}

export interface ToastManager {
  /** Shows a toast and returns its id. */
  add: (options: ToastOptions) => string;
  /** Closes the toast with this id, or all toasts. */
  close: (id?: string) => void;
}

type UpstreamManager = ReturnType<typeof BaseToast.createToastManager<object>>;
const upstreamManagers = new WeakMap<ToastManager, UpstreamManager>();

/** Create one manager outside React and give it to a `Toaster`. Toasts can then be added from anywhere. */
export function createToastManager(): ToastManager {
  const upstream = BaseToast.createToastManager<object>();
  const manager: ToastManager = {
    add: ({ severity = 'info', ...options }) =>
      upstream.add({ ...options, type: severity, priority: severity === 'error' ? 'high' : 'low' }),
    close: (id) => {
      upstream.close(id);
    },
  };
  upstreamManagers.set(manager, upstream);
  return manager;
}

export interface ToasterProps {
  manager: ToastManager;
  /** Most toasts shown at once; older ones are hidden first. */
  limit?: number;
  /** Milliseconds until a toast closes by itself. Hovering or focusing the toasts pauses the time. */
  timeout?: number;
  /** Accessible name of the region, which `F6` moves the focus to. */
  'aria-label'?: string;
  /** Destination of the toasts. Place the host within the intended theme, outside clipping containers. */
  portalContainer?: BaseToast.Portal.Props['container'];
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

const ICONS: Record<ToastSeverity, ReactNode> = {
  info: <InfoIcon />,
  success: <CircleCheckIcon />,
  warn: <WarningIcon />,
  error: <CircleXIcon />,
};

function isSeverity(type: string | undefined): type is ToastSeverity {
  return type !== undefined && type in ICONS;
}

function ToastList() {
  const t = useTranslate();
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((toast) => {
    const severity = isSeverity(toast.type) ? toast.type : 'info';
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        swipeDirection={['right', 'up']}
        data-severity={severity}
        className="tumaet-ui-toast"
      >
        <BaseToast.Content className="tumaet-ui-toast-content">
          <span className="tumaet-ui-toast-icon" aria-hidden="true">
            {ICONS[severity]}
          </span>
          <div className="tumaet-ui-toast-text">
            <BaseToast.Title className="tumaet-ui-toast-title" />
            <BaseToast.Description className="tumaet-ui-toast-description" />
          </div>
          {/* Upstream hides the button until the stack is hovered. These toasts are never stacked, so it always works. */}
          <BaseToast.Close
            className="tumaet-ui-toast-close"
            aria-label={t('tumAetUi.message.dismiss')}
            aria-hidden={undefined}
          >
            <XIcon />
          </BaseToast.Close>
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

/** Shows the toasts of a manager in a corner of the window, all of them in full. Render it once per manager. */
export function Toaster({
  manager,
  limit = 5,
  timeout = 5000,
  'aria-label': ariaLabel = 'Notifications',
  portalContainer,
  className,
  ref,
}: ToasterProps) {
  const upstream = upstreamManagers.get(manager);
  if (upstream === undefined) throw new Error('Toaster needs a manager made by createToastManager().');
  return (
    <BaseToast.Provider toastManager={upstream} limit={limit} timeout={timeout}>
      <BaseToast.Portal container={portalContainer}>
        <BaseToast.Viewport ref={ref} aria-label={ariaLabel} className={cx('tumaet-ui-toaster', className)}>
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
