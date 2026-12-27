import type * as React from "react";
import { cn } from "./classnames";

export { cn } from "./classnames";
export * from "./theme-provider";
export * from "./button";
export * from "./document-items";
export { Empty } from "./empty";
export { Skeleton } from "./skeleton";
export { Spinner } from "./spinner";

export { Input } from "./input";
export type { InputProps, InputSearchProps, InputPasswordProps, InputTextAreaProps, InputOTPProps, InputNumberProps, InputVariant, InputControlSize } from "./input";
export { Form } from "./form";
export type { FormProps, FormFieldProps, FormRule, FormInstance, FormValues, FormValidationError, FormValidateTrigger } from "./form";
export type Tone = "neutral" | "blue" | "green" | "orange" | "red" | "purple";
export { Tag } from "./tag";
export type { TagProps, TagSize, TagSizeScale, TagVariant, TagTone, TagSlot, TagCheckableProps } from "./tag";
export const Status = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: Tone;
}) => (
  <span className={cn("mt-status", `mt-tone-${tone}`)}>
    <i />
    {children}
  </span>
);
export { Avatar, AvatarGroup } from "./avatar";
export type { AvatarProps, AvatarGroupProps, AvatarSize, AvatarBreakpoint } from "./avatar";
export { Progress } from "./progress";
export type { ProgressProps, ProgressType, ProgressStatus, ProgressColor } from "./progress";
export { Text } from "./typography";
export { Divider } from "./divider";
export type { DividerProps } from "./divider";
export { Card } from "./card";
export type { CardProps, CardTokens, CardSemantic, CardTabItem, CardMetaProps, CardMetaSemantic, CardGridProps } from "./card";
export { List, ListItem } from "./list";
export type { ListProps, ListItemProps } from "./list";

export const PropertyList = ({ children }: { children: React.ReactNode }) => (
  <dl className="mt-properties">{children}</dl>
);
export const PropertyItem = ({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);
