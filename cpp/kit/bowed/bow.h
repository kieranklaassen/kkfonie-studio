#pragma once

#include "reads.h"

namespace livemix {
namespace bowed {

// The one bow a player has. It is some two feet long and it is always somewhere: a stroke
// begins where the last one ended, or where the arm has carried it through the air, and that
// takes time. So it goes to and fro, and it is brought back only where there is a breath to do
// it in. Each kind of stroke has a part of the bow it is at home in, and a player who has
// drifted from there comes back by strokes that are a little longer one way than the other.
// What is asked for never matters more than what hair there is.
class Bow {
 public:
  static constexpr float kLifts = 0.07f;    // seconds to take it off the string and lay it on again
  static constexpr float kCarried = 2.4f;   // metres a second in the air
  static constexpr float kSaves = 0.65f, kHastens = 2.0f;  // how much slower and faster than usual it may be drawn

  // What the next stroke is: which way, 1 down and -1 up, from where, in metres from the hand,
  // and how much faster than usual it is drawn to end where it should.
  struct Next {
    float way = 1.0f, from = 0.0f, haste = 1.0f;
    bool fetched = false;
  };

  void reset(float metres) {
    *this = Bow();
    long_ = metres;
    at_ = 0.1f * metres;
  }

  // Where a stroke of this kind lies on the bow, as a share of it: heavy ones near the hand,
  // light ones where the stick springs or beyond, a trembling one at the end.
  static float home(int kind, float strong) {
    switch (kind) {
      case kThrown: return lerp(0.44f, 0.34f, strong);
      case kShort: return lerp(0.6f, 0.32f, strong);
      case kTremolo: return lerp(0.88f, 0.55f, strong);
      default: return lerp(0.56f, 0.46f, strong);
    }
  }

  // The next stroke. `strong` is how hard it is struck, `takes` how many metres it would need
  // at the usual speed, and `off` for how many seconds the hair has been off the string.
  Next next(int kind, float strong, float takes, float off) {
    Next it;
    const float carried = max(off - kLifts, 0.0f) * kCarried;
    const bool long_one = kind == kLong;
    // After a breath the arm begins anew: down from near the hand, and only a long note that
    // is to come out of nothing up from the end.
    it.fetched = off > kBreath;
    if (it.fetched) {
      it.way = long_one && strong < 0.4f ? -1.0f : 1.0f;
    } else {
      it.way = kind == kTremolo ? way_ : -way_;
    }
    takes = clamp(takes, 0.0f, long_);
    float best;
    if (it.fetched && long_one) {
      best = it.way < 0.0f ? 0.92f : lerp(0.16f, 0.05f, strong);
      // There must be hair for all of it, and no more than that is fetched.
      best = it.way < 0.0f ? max(best, takes / long_) : min(best, 1.0f - takes / long_);
      best *= long_;
    } else {
      best = home(kind, strong) * long_ - 0.5f * it.way * takes;
    }
    best = clamp(best, 0.02f * long_, 0.98f * long_);
    it.from = at_ + clamp(best - at_, -carried, carried);
    // What is left of the way home is made up for in the stroke.
    if (takes > 0.0f && kind != kTremolo) {
      const float left = it.way > 0.0f ? long_ - it.from : it.from;
      const float ends = it.fetched ? it.from + it.way * takes : home(kind, strong) * long_ + 0.5f * it.way * takes;
      const float asks = it.way * (ends - it.from) / takes;
      // A short stroke is hardly another for it, or no two would be equally loud: a few strokes
      // together bring the bow home.
      it.haste = long_one ? clamp(lerp(1.0f, asks, 0.7f), kSaves, kHastens) : clamp(lerp(1.0f, asks, 0.3f), 0.88f, 1.14f);
      if (it.haste * takes > left) it.haste = max(left / takes, 0.25f);
    }
    way_ = it.way;
    at_ = it.from;
    return it;
  }

  // It is drawn on, so many metres in the way it goes.
  void draws(float metres) { at_ = clamp(at_ + way_ * metres, 0.0f, long_); }
  // Where it is, as whoever holds it says.
  void is(float way, float at) {
    way_ = way;
    at_ = clamp(at, 0.0f, long_);
  }
  void turns() { way_ = -way_; }

  float way() const { return way_; }
  float at() const { return at_; }
  float left() const { return way_ > 0.0f ? long_ - at_ : at_; }
  float metres() const { return long_; }

 private:
  static constexpr float kBreath = 0.3f;  // seconds
  float long_ = 0.65f, at_ = 0.065f, way_ = -1.0f;
};

}  // namespace bowed
}  // namespace livemix
