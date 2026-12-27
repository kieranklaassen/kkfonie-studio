import { SOLO_VIOLIN_PARAMS } from '../../../devices/solo-violin.gen'
import { SET } from '../solo-violin'
import { describeSet } from './support'

describeSet(
  SET,
  Object.keys(SOLO_VIOLIN_PARAMS).filter((knob) => knob !== 'volume'),
)
