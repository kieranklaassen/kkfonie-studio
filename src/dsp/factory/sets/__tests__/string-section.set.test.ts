import { STRING_SECTION_PARAMS } from '../../../devices/string-section.gen'
import { SET } from '../string-section'
import { describeSet } from './support'

describeSet(
  SET,
  Object.keys(STRING_SECTION_PARAMS).filter((knob) => knob !== 'volume'),
)
