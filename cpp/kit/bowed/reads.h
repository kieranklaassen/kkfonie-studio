#pragma once

#include "../kit.h"

namespace livemix {
namespace bowed {

using namespace kit;

enum Stroke { kLong = 0, kShort, kThrown, kTremolo, kPlucked, kReads };

// What kind of note is meant, told from how the keys go down and up: whether one is still
// held when the next comes, how long the last ones were held of the time they had, how
// quickly they come, how hard this one is against its neighbours and what silence was
// before it. A player who reads a part decides the same things note by note.
class Reads {
 public:
  void reset() { *this = Reads(); }

  // A key of a line goes down. `gap` seconds after the one before, which is `held` still or
  // has been up for `rest` seconds.
  void hear(float gain, float gap, bool held, float rest) {
    if (notes_ == 0) usual_ = plain_ = min(gain, 0.72f);
    accent_ = clamp((gain - max(usual_, plain_) - 0.05f) * 6.0f, 0.0f, 1.0f);
    // What is loud all the time is no accent and neither is a line that grows, and one accent
    // does not make the next one less.
    if (accent_ < 0.3f) plain_ = gain;
    usual_ += (accent_ > 0.0f ? 0.1f : 0.3f) * (gain - usual_);
    if (notes_ > 0) {
      const float share = held ? 1.0f : clamp((gap - rest) / max(gap, 0.02f), 0.0f, 1.0f), lasted = held ? gap : max(gap - rest, 0.01f);
      // A last note before a rest says little about how much of its time a note is given.
      const bool breath = !held && rest > 0.5f;
      if (!breath) share_ += (share - share_) * 0.6f;
      lasted_ += (min(lasted, 2.0f) - lasted_) * 0.6f;
      pace_ += (clamp(gap, 0.04f, 1.6f) - pace_) * (breath ? 0.2f : 0.6f);
    }
    ++notes_;
    stroke_ = kLong;
    slurs_ = held;
    if (held) return;
    if (lasted_ < 0.13f && share_ < 0.85f) {
      // Quick and let go of: off the string where the touch is light, on it where it is firm.
      stroke_ = share_ < 0.62f && pace_ < (usual_ < 0.5f ? 0.3f : 0.2f) && accent_ < 0.6f && usual_ < 0.72f ? kThrown : kShort;
    } else if (lasted_ < 0.32f && share_ < 0.68f) {
      stroke_ = kShort;
    }
  }

  float accent() const { return accent_; }  // from 0 to 1, a note that is struck
  int stroke() const { return stroke_; }
  bool slurs() const { return slurs_; }

 private:
  float usual_ = 0.65f, plain_ = 0.65f, accent_ = 0.0f, share_ = 0.95f, lasted_ = 0.6f, pace_ = 0.6f;
  int notes_ = 0, stroke_ = kLong;
  bool slurs_ = false;
};

}  // namespace bowed
}  // namespace livemix
