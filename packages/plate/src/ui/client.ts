/**
 * Plate's client entry: what a host's client components use to hold an item's responses, with the
 * contract that decides what a host posts of them and the capability to store the file an Upload's
 * child chooses (`FileUploads`, which `<Responses>` requires), to type into a Text Entry from a
 * keypad of the host's own, to hold the options a test's cross-out has eliminated, to hear of
 * a Portable Custom Interaction that fails and to post a sitting's presence beacon, with the
 * provider that hands its `touch` to the islands whose input the page cannot hear,
 * and the interactions' islands with their props and labels types, which the server entry renders,
 * with `radixOf`, which reads a Text Entry's or an Extended Text's `base` into the `Radix` its
 * island takes. Every module it re-exports is a client module, or holds types and pure data only.
 *
 * @module
 */
export { Choice } from "#plate/ui/choice/choice.tsx";

export type { ChoiceProps } from "#plate/ui/choice/choice.tsx";

export { ExtendedText } from "#plate/ui/extended-text/extended-text.tsx";

export type { ExtendedTextProps } from "#plate/ui/extended-text/extended-text.tsx";

export { RichText } from "#plate/ui/extended-text/rich-text.tsx";

export type { RichTextProps } from "#plate/ui/extended-text/rich-text.tsx";

export { Gap, GapMatch } from "#plate/ui/gap-match/gap-match.tsx";

export type { GapMatchProps, GapProps } from "#plate/ui/gap-match/gap-match.tsx";

export type { GapMatchLabels } from "#plate/ui/gap-match/labels.ts";

export { InlineChoice } from "#plate/ui/inline-choice/inline-choice.tsx";

export type { InlineChoiceProps } from "#plate/ui/inline-choice/inline-choice.tsx";

export type { Limit } from "#plate/placement/limit.ts";

export { Match } from "#plate/ui/match/match.tsx";

export type { MatchProps } from "#plate/ui/match/match.tsx";

export type { MatchLabels } from "#plate/ui/match/labels.ts";

export { Order, OrderList } from "#plate/ui/order/order.tsx";

export type { OrderListProps, OrderProps } from "#plate/ui/order/order.tsx";

export type { OrderLabels } from "#plate/ui/order/labels.ts";

export { Eliminated } from "#plate/ui/picks/eliminated.tsx";

export type { EliminatedOption } from "#plate/interactions/eliminated.ts";

export type { AssociableChoice } from "#plate/ui/placement/associable.ts";

export type { PlacementLabels } from "#plate/ui/placement/labels.ts";

export { PciFailures, pciFailureText } from "#plate/ui/portable-custom/failures.tsx";

export type { PciFailure, PciFailureCause } from "#plate/ui/portable-custom/failures.tsx";

export { PresenceTouches, usePresenceBeacon } from "#plate/ui/presence/beacon.ts";

export type { PresenceBeacon } from "#plate/ui/presence/beacon.ts";

export {
  isChildInput,
  presenceBeaconPeriodMillis,
  presenceIdleMillis,
  presenceInputEvents,
  runPresenceBeacon,
} from "#plate/ui/presence/run.ts";

export type { PresenceInputEvent, PresencePage, RunningBeacon } from "#plate/ui/presence/run.ts";

export { Responses, useTyping } from "#plate/ui/responses.tsx";

export type {
  FileUploads,
  UploadFailure,
  UploadRequest,
  UploadResult,
} from "#plate/ui/responses.tsx";

export { InvalidInstance, parseInstance } from "#plate/instance.ts";

export type { Instance, InstanceBreach, InstanceRequirement } from "#plate/instance.ts";

export type { Change, Held, Typed } from "#plate/held.ts";

export {
  answerOf,
  changed,
  EndedUnheld,
  endedOf,
  heldOf,
  sameResponses,
  savedOf,
  Unread,
} from "#plate/held.ts";

export { digitsClass } from "#plate/ui/text-entry/digits.ts";

export { TextEntryKeypad } from "#plate/ui/text-entry/keys.tsx";

export type { TextEntryKeypadProps } from "#plate/ui/text-entry/keys.tsx";

export { TextEntry } from "#plate/ui/text-entry/text-entry.tsx";

export type { TextEntryProps } from "#plate/ui/text-entry/text-entry.tsx";

export { Upload } from "#plate/ui/upload/upload.tsx";

export type { UploadProps } from "#plate/ui/upload/upload.tsx";

export type { BoxCounts } from "#plate/ui/typed.ts";

export { radixOf } from "#plate/model/typed-text.ts";

export type { Radix } from "#plate/model/typed-text.ts";
