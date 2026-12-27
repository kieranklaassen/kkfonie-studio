import { SOLO_VIOLA_PARAMS } from '../../../devices/solo-viola.gen'
import { SET } from '../solo-viola'
import { describeSet } from './support'

describeSet(
  SET,
  Object.keys(SOLO_VIOLA_PARAMS).filter((knob) => knob !== 'volume'),
)
