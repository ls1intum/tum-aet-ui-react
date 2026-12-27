import { Button } from '../button';
import { Drawer, DrawerBackdrop, DrawerClose, DrawerPopup, DrawerPortal, DrawerTitle, DrawerTrigger } from './drawer';

export default function DrawerDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {(['left', 'right', 'up', 'down'] as const).map((edge) => (
        <Drawer key={edge} swipeDirection={edge}>
          <DrawerTrigger render={<Button severity="secondary" />}>Open {edge}</DrawerTrigger>
          <DrawerPortal>
            <DrawerBackdrop />
            <DrawerPopup>
              <div className="tumaet-ui-drawer-header">
                <DrawerTitle>Filter topics</DrawerTitle>
                <DrawerClose />
              </div>
              <div className="tumaet-ui-drawer-content">Narrow down the list of open topics.</div>
              <div className="tumaet-ui-drawer-footer">
                <DrawerClose render={<Button />}>Show topics</DrawerClose>
              </div>
            </DrawerPopup>
          </DrawerPortal>
        </Drawer>
      ))}
    </div>
  );
}
