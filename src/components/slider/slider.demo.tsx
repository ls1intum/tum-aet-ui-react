import { useState } from 'react';
import { Slider } from './slider';

const DAY = 24 * 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1);
const format = (value: number) => new Date(value).toISOString().slice(0, 10);

export default function SliderDemo() {
  const [zoom, setZoom] = useState(1.5);
  const [range, setRange] = useState<readonly number[]>([START + 40 * DAY, START + 200 * DAY]);
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
      <div>
        Zoom: {zoom.toFixed(1)}
        <Slider thumbLabels={['Zoom']} value={zoom} onValueChange={setZoom} min={1} max={3} step={0.1} />
      </div>
      <div>
        Timeline: {range.map(format).join(' to ')}
        <Slider
          thumbLabels={['From', 'To']}
          value={range}
          onValueChange={setRange}
          min={START}
          max={START + 365 * DAY}
          step={DAY}
          formatValue={format}
        />
      </div>
      <Slider thumbLabels={['Disabled']} defaultValue={40} disabled />
    </div>
  );
}
