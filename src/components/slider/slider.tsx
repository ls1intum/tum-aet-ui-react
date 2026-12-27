import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cx } from '../../internal/cx';

export interface SliderProps<Value extends number | readonly number[]> extends Omit<
  BaseSlider.Root.Props<Value>,
  'children' | 'aria-label' | 'orientation'
> {
  /** Accessible name of each thumb, in the order of the values: one for a number, two for a range. */
  thumbLabels: readonly string[];
  /** Text assistive technology reads for a value, for example a date for a timestamp. */
  formatValue?: (value: number) => string;
}

/**
 * Selects a number, or a range when the value is an array. The current value is not displayed:
 * show it next to the slider.
 */
export function Slider<Value extends number | readonly number[]>({
  thumbLabels,
  formatValue,
  step = 1,
  // Upstream moves by 10 regardless of the step, which does nothing visible for steps such as a day in milliseconds.
  largeStep = step * 10,
  className,
  ...props
}: SliderProps<Value>) {
  return (
    <BaseSlider.Root
      {...props}
      step={step}
      largeStep={largeStep}
      className={(state) => cx('tumaet-ui-slider', typeof className === 'function' ? className(state) : className)}
    >
      {/* In a Drawer that is swiped away sideways, moving a thumb would otherwise move the drawer as well. */}
      <BaseSlider.Control className="tumaet-ui-slider-control" data-base-ui-swipe-ignore="x">
        <BaseSlider.Track className="tumaet-ui-slider-track">
          <BaseSlider.Indicator className="tumaet-ui-slider-indicator" />
          {thumbLabels.map((label, index) => (
            <BaseSlider.Thumb
              key={label}
              index={index}
              aria-label={label}
              getAriaValueText={formatValue ? (_formatted, value) => formatValue(value) : undefined}
              className="tumaet-ui-slider-thumb"
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
