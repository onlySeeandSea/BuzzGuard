import { DomLabel, labelHTML } from '../scenes/DomLabel';

/**
 * Floating object label anchored to a 3D position.
 * variant: 'tag' (hover), 'active' (selected), 'info', 'warn'.
 */
export default function ObjectTooltip({ position = [0, 0, 0], title, text, variant = 'tag', visible = true }) {
  return <DomLabel position={position} visible={visible} html={labelHTML({ title, text, variant, pill: !text })} />;
}
