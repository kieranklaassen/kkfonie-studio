import { DOUBLE_BASS_PARAMS } from '../../../devices/double-bass.gen'
import { SET } from '../double-bass'
import { describeSet } from './support'

describeSet(
  SET,
  Object.keys(DOUBLE_BASS_PARAMS).filter((knob) => knob !== 'volume'),
)
