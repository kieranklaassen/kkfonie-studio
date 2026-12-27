#pragma once

#include "../kit.h"

namespace livemix {
namespace bowed {

using namespace kit;

enum Stroke { kLong = 0, kShort, kThrown, kTremolo, kPlucked, kReads };

// What a player makes of a part that says nothing of the bow. From the notes alone, as they
// come, it tells what kind of note each is, whether the bow goes on under it or begins anew,
// and how it is leaned on. A key that is still held when the next goes down is a slur the
// hand asks for and stays one. A key that is let go of early is a short note. Between the two
// lie notes as long as their place, which is how a part is written down, and there the bow is
// chosen as a violinist would: a new one for an accent, for the same note again and for a wide
// step, which goes to another string; steps close by under one bow, the more of them the
// softer it is; and in a loud run two of each four under one bow and two on their own.
class Reads {
 public:
  void reset() { *this = Reads(); }

  // A key of a line goes down. `note` in semitones, `gap` seconds after the one before, which
  // is `held` still or has been up for `rest` seconds.
  void hear(float note, float gain, float gap, bool held, float rest) {
    const bool first = notes_ == 0 || (!held && rest > max(0.3f, 0.78f * gap));
    if (notes_ == 0) usual_ = plain_ = min(gain, 0.72f);
    accent_ = clamp((gain - max(usual_, plain_) - 0.05f) * 6.0f, 0.0f, 1.0f);
    // What is loud all the time is no accent and neither is a line that grows, and one accent
    // does not make the next one less.
    if (accent_ < 0.3f) plain_ = gain;
    usual_ += (accent_ > 0.0f ? 0.1f : 0.3f) * (gain - usual_);
    if (notes_ > 0) {
      const float share = held ? 1.0f : clamp((gap - rest) / max(gap, 0.02f), 0.0f, 1.0f), lasted = held ? gap : max(gap - rest, 0.01f);
      // A last note before a rest says little about how much of its time a note is given.
      const bool breath = !held && rest > max(0.5f, 0.78f * gap);
      const float much = notes_ == 1 ? 1.0f : 0.6f;
      if (!breath) share_ += (share - share_) * much;
      lasted_ += (min(lasted, 2.0f) - lasted_) * much;
      pace_ += (clamp(gap, 0.04f, 1.6f) - pace_) * (breath ? 0.2f : much);
    }
    const float far = std::fabs(note - last_), quick = min(gap, pace_);
    last_ = note;
    // Where the line lies, which one high note does not change.
    lies_ += (note - lies_) * (first ? 1.0f : 0.2f);
    ++notes_;
    // Four to a group, or three where the accents say so. A group begins after a
    // rest, on an accent and where a longer note has gone before.
    const bool begins = first || accent_ > 0.4f || (gap > 1.6f * before_ && notes_ > 2);
    before_ = gap;
    if (begins) {
      // Accents three apart, twice in a row, are a line in threes.
      const int apart = first ? 0 : since_accent_ + 1;
      if (first || (apart == last_apart_ && accent_ > 0.4f)) group_ = apart == 3 || apart == 6 ? 3 : 4;
      last_apart_ = apart;
      since_accent_ = 0;
      in_group_ = 0;
    } else {
      ++since_accent_;
      if (++in_group_ >= group_) in_group_ = 0;
    }

    stroke_ = kLong;
    goes_on_ = held;
    turns_ = false;
    full_ = true;
    leads_ = in_group_ == 0;
    if (held || first) {
      if (!held) drawn_ = 0.0f;
      return;
    }
    if (lasted_ < 0.13f && share_ < 0.8f) {
      // Quick and let go of: off the string where the touch is light, on it where it is firm.
      stroke_ = share_ < 0.62f && quick < (usual_ < 0.5f ? 0.3f : 0.2f) && accent_ < 0.6f && usual_ < 0.72f ? kThrown : kShort;
    } else if (lasted_ < 0.32f && share_ < 0.68f) {
      stroke_ = kShort;
    }
    full_ = stroke_ == kLong;
    if (!full_) return;
    drawn_ += gap;
    if (rest > 0.012f + 0.05f * gap || share_ < 0.92f) {
      drawn_ = 0.0f;
      return;  // it was let go of on purpose
    }
    if (quick < kRuns) {
      // A quick note with a bow to itself is thrown. Low down a string has no time to come
      // round under a stick that falls, nor at each turn of the bow: there a whole group goes
      // under one bow, thirds and all, and where it turns the bow stays on the string.
      const bool slow = quick * 440.0f * std::exp2((lies_ - 69.0f) * (1.0f / 12.0f)) < kComesRound, whole = slow || usual_ < 0.5f;
      const bool near = far > 0.3f && far < (whole ? 4.5f : 2.5f);
      goes_on_ = near && in_group_ > 0 && in_group_ < (whole ? group_ : 2) && accent_ < 0.4f;
      // Only a very quick note with a bow to itself leaves the string. The others are drawn to
      // and fro on it.
      const bool leaves = quick < kLeaves && !slow && !(in_group_ == 0 && near);
      if (!goes_on_ && leaves) stroke_ = kThrown;
      turns_ = !goes_on_ && !leaves;
    } else {
      // The softer, the slower the bow, and the longer it lasts.
      goes_on_ = far > 0.3f && far < 9.5f && accent_ < 0.4f && drawn_ + gap < lerp(3.6f, 1.7f, clamp((usual_ - 0.25f) * 1.6f, 0.0f, 1.0f));
      // Between two notes that are held for all of their time the bow turns on the string.
      turns_ = !goes_on_;
    }
    if (!goes_on_) drawn_ = 0.0f;
  }

  // From 0 to 1, a note that is struck. The first of a group in a run is leant on, if ever
  // so little, or a run would be a row of equal notes.
  float accent() const { return max(accent_, leads_ && pace_ < kRuns ? 0.3f : 0.0f); }
  int stroke() const { return stroke_; }
  bool goes_on() const { return goes_on_; }  // under the bow of the note before
  bool turns() const { return turns_; }      // the bow turns under it and stays on the string
  // Held for all of its time: a desk of players keeps such a note on the string, however quick.
  bool full() const { return full_; }
  bool leads() const { return leads_; }      // the first of its group

 private:
  static constexpr float kRuns = 0.2f;  // seconds from note to note under which a line is a run
  static constexpr float kLeaves = 0.115f;  // and under which a bow for one note springs
  static constexpr float kComesRound = 26.0f;  // periods
  float usual_ = 0.65f, plain_ = 0.65f, accent_ = 0.0f, share_ = 0.95f, lasted_ = 0.6f, pace_ = 0.6f;
  float last_ = 60.0f, lies_ = 60.0f, before_ = 0.6f, drawn_ = 0.0f;
  int notes_ = 0, stroke_ = kLong, group_ = 4, in_group_ = 0, since_accent_ = 0, last_apart_ = 0;
  bool goes_on_ = false, turns_ = false, full_ = true, leads_ = false;
};

}  // namespace bowed
}  // namespace livemix
