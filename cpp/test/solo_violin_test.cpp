// Solo Violin: what the player and the instrument have to do, measured.

#include "../devices/solo-violin/solo_violin.h"

namespace bowed_measure {
using Played = livemix::SoloViolin;
}

#include "bowed_lines.h"
#include "bowed_person.h"

using namespace bowed_measure;

// High and loud it is rounder than low down: the second and third partials stay well
// under the first, and little is left over 4 kHz. Held still, or the roll would smear
// the first partial, which is what is measured against.
void high_notes_are_round() {
  for (float gain : {0.6f, 1.0f}) {
    double next = 0.0;  // over four notes: the wood favours a partial of one and not of the other
    for (float note : {84.0f, 86.0f, 88.0f, 90.0f}) {
      const Stereo s = play({{kRoom, 0.0f}, {kVibrato, 0.0f}}, {on(0.0, 1, note, gain)}, 2.4);
      const auto p = partials(s.left, midi(note), 0.6, 2.2, 6);
      next += 2.5 * std::log10(std::pow(10.0, 0.1 * (p[1] - p[0])) + std::pow(10.0, 0.1 * (p[2] - p[0])));
    }
    EXPECT(next < (gain > 0.8f ? -4.0 : -8.0), SAY("C6 to F#6 at %.1f: the second and third partial together %.1f dB against the first", gain, next));
  }
}

int main() {
  up = 19.0f;
  kin = {"solo-violin", {55.0f, 62.0f, 69.0f, 76.0f}, 55.0f, 91.0f, 69.2f, 3.0, 3.0, 18.0, 90.0, 1, 11.0};
  Conformance spec;
  spec.name = "solo-violin";
  spec.num_params = solo_violin::kNumParams;
  spec.mins = solo_violin::kParamMin;
  spec.maxs = solo_violin::kParamMax;
  spec.defaults = solo_violin::kParamDefault;
  spec.tail_seconds = 14.0f;
  spec.max_peak = 1.01f;
  all_of(spec);
  edges(solo_violin::Violin::kIs, kin.lowest, kin.open[0]);
  one_person(solo_violin::Violin::kIs.hair);
  starts_speak(kin.lowest);
  high_notes_are_round();
  return finish("solo-violin");
}
