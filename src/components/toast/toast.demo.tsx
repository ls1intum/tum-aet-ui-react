import { Button } from '../button';
import { createToastManager, Toaster } from './toast';

const toasts = createToastManager();

export default function ToastDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Toaster manager={toasts} />
      <Button onClick={() => toasts.add({ severity: 'success', title: 'Saved', description: 'Topic created.' })}>
        Success
      </Button>
      <Button
        severity="danger"
        onClick={() => toasts.add({ severity: 'error', title: 'Error', description: 'The topic was not saved.' })}
      >
        Error
      </Button>
      <Button severity="secondary" onClick={() => toasts.add({ severity: 'warn', title: 'Session ends soon' })}>
        Warning
      </Button>
      <Button severity="secondary" onClick={() => toasts.add({ description: 'Stays until dismissed.', timeout: 0 })}>
        Info without timeout
      </Button>
    </div>
  );
}
