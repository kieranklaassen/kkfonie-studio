import { SOLO_CELLO_PARAMS } from '../../../devices/solo-cello.gen'
import { SET } from '../solo-cello'
import { describeSet } from './support'

describeSet(
  SET,
  Object.keys(SOLO_CELLO_PARAMS).filter((knob) => knob !== 'volume'),
)
