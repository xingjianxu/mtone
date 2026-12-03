import * as React from "react";

export interface BlockEditorImageRenderProps {
  readonly id: string;
  /** Validated HTTP(S) image URL. */
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly readOnly: true;
}

/** Customize the image body in read-only mode. Return undefined for the default body, or null to hide it. */
export type BlockEditorImageRenderer = (image: BlockEditorImageRenderProps) => React.ReactNode;

export const ImageRendererContext = React.createContext<BlockEditorImageRenderer | undefined>(undefined);
