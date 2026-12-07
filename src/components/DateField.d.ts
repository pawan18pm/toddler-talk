// Types for the platform files: DateField.web.tsx and DateField.native.tsx.
import type { JSX } from 'react';

export declare function DateField(props: {
  value: string;
  onChange: (v: string) => void;
  min?: string;
  max?: string;
  accessibilityLabel: string;
}): JSX.Element;
