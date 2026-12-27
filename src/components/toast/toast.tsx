import { useEffect, type ReactNode, type Ref } from 'react';
import { useDirection } from '@base-ui/react/direction-provider';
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
  /** Shows a toast and returns its id. Without a rendered Toaster it waits for one. */
  add: (options: ToastOptions) => string;
  /** Closes the toast with this id, or all toasts. */
  close: (id?: string) => void;
}

interface Connection {
  upstream: ReturnType<typeof BaseToast.createToastManager<object>>;
  /** Shows the waiting toasts and passes on new ones until the returned function is called. */
  connect: () => () => void;
}

const connections = new WeakMap<ToastManager, Connection>();
let lastId = 0;

/** Create one manager outside React and give it to a `Toaster`. Toasts can then be added from anywhere. */
export function createToastManager(): ToastManager {
  const upstream = BaseToast.createToastManager<object>();
  let connected = 0;
  // Upstream drops toasts while nothing listens, such as an error reported before the page is rendered.
  let waiting: Array<ToastOptions & { id: string }> = [];

  const show = ({ severity = 'info', ...options }: ToastOptions) => {
    upstream.add({ ...options, type: severity, priority: severity === 'error' ? 'high' : 'low' });
  };
  const manager: ToastManager = {
    add: (options) => {
      const id = options.id ?? `tumaet-ui-toast-${String(++lastId)}`;
      if (connected > 0) show({ ...options, id });
      else waiting = [...waiting.filter((toast) => toast.id !== id), { ...options, id }];
      return id;
    },
    close: (id) => {
      const closed = waiting.filter((toast) => id === undefined || toast.id === id);
      waiting = waiting.filter((toast) => !closed.includes(toast));
      for (const toast of closed) toast.onClose?.();
      upstream.close(id);
    },
  };
  connections.set(manager, {
    upstream,
    connect: () => {
      connected += 1;
      const missed = waiting;
      waiting = [];
      missed.forEach(show);
      return () => {
        connected -= 1;
      };
    },
  });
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
  // Towards the window edge the toasts sit at.
  const outwards = useDirection() === 'rtl' ? 'left' : 'right';
  return toasts.map((toast) => {
    const severity = isSeverity(toast.type) ? toast.type : 'info';
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        swipeDirection={[outwards, 'up']}
        // Upstream makes every toast a dialog, but it neither opens over the page nor takes the focus. An error
        // stays as it is: it is hidden from assistive technology until it has the focus, as an alert announces it.
        {...(severity !== 'error' && { role: 'group', 'aria-modal': undefined })}
        data-severity={severity}
        className="tumaet-ui-toast"
      >
        <BaseToast.Content
          className="tumaet-ui-toast-content"
          onPointerDown={(event) => {
            // Dragging with a mouse selects text, such as an error message to report. Swiping is for touch and pen.
            if (event.pointerType === 'mouse') event.stopPropagation();
          }}
        >
          <span className="tumaet-ui-toast-icon" aria-hidden="true">
            {ICONS[severity]}
          </span>
          <div className="tumaet-ui-toast-text">
            {/* Upstream renders a heading, which would appear in the outline of the page for a few seconds. */}
            <BaseToast.Title render={<div />} className="tumaet-ui-toast-title" />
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
  const connection = connections.get(manager);
  if (connection === undefined) throw new Error('Toaster needs a manager made by createToastManager().');
  const { upstream, connect } = connection;
  // Runs after the effect of the provider below, which subscribes to the manager.
  useEffect(() => connect(), [connect]);
  return (
    <BaseToast.Provider toastManager={upstream} limit={limit} timeout={timeout}>
      {/* An open dialog hides everything around it from screen readers except elements with aria-live. Without the
          attribute here, it would hide the alerts that upstream renders next to the viewport. */}
      <BaseToast.Portal container={portalContainer} aria-live="off">
        <BaseToast.Viewport ref={ref} aria-label={ariaLabel} className={cx('tumaet-ui-toaster', className)}>
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
