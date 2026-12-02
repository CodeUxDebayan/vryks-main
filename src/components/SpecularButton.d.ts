import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface SpecularProps {
  children?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  radius?: number;
  tint?: string;
  tintOpacity?: number;
  blur?: number;
  textColor?: string;
  lineColor?: string;
  baseColor?: string;
  gradientColors?: string[];
  chromatic?: boolean;
  singleSided?: boolean;
  followEdgeExact?: boolean;
  intensity?: number;
  idleIntensity?: number;
  shineSize?: number;
  shineFade?: number;
  thickness?: number;
  glow?: number;
  speed?: number;
  followMouse?: boolean;
  proximity?: number;
  autoAnimate?: boolean;
  disabled?: boolean;
  className?: string;
}

declare const SpecularButton: (
  props: SpecularProps & Omit<ComponentPropsWithoutRef<'button'>, keyof SpecularProps>
) => ReactNode;

export declare const SpecularFrame: (
  props: SpecularProps & Omit<ComponentPropsWithoutRef<'div'>, keyof SpecularProps>
) => ReactNode;

export default SpecularButton;
