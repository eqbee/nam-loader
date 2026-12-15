export enum AmplifierModelId {
  Clean = -1,
  Plexi = 1,
  Orange = 2,
  CustomDeluxe = 3,
  Princeton = 4,
  Peavey5150 = 5
}
export const DEFAULT_AMP_PRESET_ID = AmplifierModelId.Clean
export const AMP_PRESET_OPTIONS = [
  { label: 'Clean', value: AmplifierModelId.Clean },
  { label: 'Plexi', value: AmplifierModelId.Plexi },
  { label: 'Orange', value: AmplifierModelId.Orange },
  { label: 'Custom Deluxe', value: AmplifierModelId.CustomDeluxe },
  { label: 'Princeton', value: AmplifierModelId.Princeton },
  { label: '5150', value: AmplifierModelId.Peavey5150 },
]