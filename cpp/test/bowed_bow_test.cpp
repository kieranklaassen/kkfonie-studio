// What a bow can do and what it cannot, whatever notes it is given.
#include <cstdio>
#include <cmath>
#include <initializer_list>

#include "../kit/bowed/bow.h"

using namespace livemix;
using namespace livemix::bowed;

static int failed = 0;
#define EXPECT(what, ...) \
  do { \
    const bool good = (what); \
    failed += good ? 0 : 1; \
    std::printf("%s ", good ? "ok  " : "FAIL"); \
    std::printf(__VA_ARGS__); \
    std::printf("\n"); \
  } while (0)

int main() {
  constexpr float kHair = 0.65f;
  kit::Rng rng;
  rng.seed(7);
  // Anything at all: every kind of stroke, any length, any strength, any rest.
  int off_the_bow = 0, same_way = 0, jumps = 0, wild = 0, over = 0;
  for (int player = 0; player < 200; ++player) {
    Bow bow;
    bow.reset(kHair);
    for (int i = 0; i < 300; ++i) {
      const int kind = static_cast<int>(rng.uniform() * 3.999f);
      const float seconds = 0.05f + 3.0f * rng.uniform() * rng.uniform() * rng.uniform(), speed = 0.05f + 0.8f * rng.uniform();
      const float off = rng.uniform() < 0.5f ? 0.0f : 0.6f * rng.uniform() * rng.uniform();
      const float way = bow.way(), at = bow.at();
      const Bow::Next next = bow.next(kind, rng.uniform(), seconds * speed, off);
      if (next.way == way && !next.fetched && kind != kTremolo) ++same_way;
      if (std::fabs(next.from - at) > std::fmax(off - Bow::kLifts, 0.0f) * Bow::kCarried + 1.0e-5f) ++jumps;
      if (!(next.haste >= 0.25f && next.haste <= Bow::kHastens)) ++wild;
      if (kind != kTremolo && next.haste > 0.2501f && next.haste * std::fmin(seconds * speed, kHair) > bow.left() + 1.0e-4f) ++over;
      bow.draws(std::fmin(seconds * speed, kHair) * next.haste);
      if (!(bow.at() >= 0.0f && bow.at() <= kHair)) ++off_the_bow;
    }
  }
  EXPECT(off_the_bow == 0, "it is never drawn past its ends");
  EXPECT(same_way == 0, "with no breath between them two strokes go to and fro");
  EXPECT(jumps == 0, "a stroke begins where the last one ended, or as far from there as an arm gets in the time");
  EXPECT(wild == 0 && over == 0, "and no more is asked of it than there is hair for");

  // Equal strokes stay at home, wherever they began.
  for (int kind : {kLong, kShort, kThrown}) {
    Bow bow;
    bow.reset(kHair);
    float farthest = 0.0f, mean = 0.0f;
    for (int i = 0; i < 200; ++i) {
      const float strong = 0.6f + 0.2f * rng.bipolar(), takes = 0.05f * (1.0f + 0.4f * rng.bipolar());
      const Bow::Next next = bow.next(kind, strong, takes, 0.02f);
      bow.draws(takes * next.haste);
      if (i > 30) farthest = std::fmax(farthest, std::fabs(bow.at() / kHair - Bow::home(kind, 0.6f))), mean += bow.at() / kHair / 169.0f;
    }
    EXPECT(farthest < 0.2f, "many equal strokes stay within %.2f of where they are at home, %.2f of the way out", farthest, mean);
  }
  // A long one and a short one by turns do not carry it away.
  {
    Bow bow;
    bow.reset(kHair);
    float least = 1.0f, most = 0.0f;
    for (int i = 0; i < 120; ++i) {
      const float takes = i % 2 ? 0.045f : 0.135f;
      const Bow::Next next = bow.next(kLong, 0.6f, takes, 0.0f);
      bow.draws(takes * next.haste);
      if (i > 20) least = std::fmin(least, bow.at() / kHair), most = std::fmax(most, bow.at() / kHair);
    }
    EXPECT(least > 0.1f && most < 0.9f, "three to one by turns lies between %.2f and %.2f of the bow", least, most);
  }
  // After a breath: loud from the hand and down, out of nothing from the end and up.
  {
    Bow bow;
    bow.reset(kHair);
    bow.is(1.0f, 0.3f);
    const Bow::Next loud = bow.next(kLong, 0.9f, 0.4f, 0.8f);
    EXPECT(loud.way > 0.0f && loud.from < 0.1f * kHair, "after a breath a strong note is a down bow from %.2f", loud.from / kHair);
    bow.is(1.0f, 0.3f);
    const Bow::Next soft = bow.next(kLong, 0.2f, 0.2f, 0.8f);
    EXPECT(soft.way < 0.0f && soft.from > 0.85f * kHair, "and one out of nothing an up bow from %.2f", soft.from / kHair);
    bow.is(1.0f, 0.5f);
    const Bow::Next quick = bow.next(kLong, 0.9f, 0.4f, 0.1f);
    EXPECT(quick.way < 0.0f && quick.from > 0.4f, "a tenth of a second is not enough to bring it back");
  }
  std::printf("%s\n", failed ? "FAILED" : "all passed");
  return failed ? 1 : 0;
}
