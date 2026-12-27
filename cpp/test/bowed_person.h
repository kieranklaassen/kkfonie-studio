#pragma once

// Whatever notes come, one person plays them: one bow of some two feet, one arm, four
// fingers. The bow is watched every few thousandths of a second under notes nobody would
// write, and it never does what an arm cannot.

#include "bowed_hands.h"

namespace bowed_measure {

struct Seen {
  double leap = 0.0, apart = 0.0, many = 0.0, crowd = 0.0, both = 0.0;
  int strokes = 0;
};

// One player under a stream of events. What is seen: how fast the bow went along its hair, in
// metres a second, and for how many seconds on end it lay on strings that are not neighbours,
// on three of them, and on four.
inline Seen watched(const Knobs& knobs, const std::vector<Event>& events, double seconds, float hair) {
  player.init(kRate);
  for (const auto& k : knobs) player.set_param(k.first, k.second);
  Seen seen;
  constexpr int kBlock = 128;
  const double step = kBlock / kRate;
  size_t next = 0;
  double at_before = 0.0, unseen = 1.0, apart = 0.0, many = 0.0, crowd = 0.0;
  float speed_before = 0.0f;
  for (double now = 0.0; now < seconds; now += step) {
    while (next < events.size() && events[next].seconds <= now + 1.0e-9) events[next++].act(player);
    player.process(kBlock);
    unseen += step;
    int first = -1, last = -1, count = 0;
    for (int v = 0; v < 4; ++v) {
      if (!(player.meter(7 + 3 * v + 2) > 0.02f)) continue;
      if (first < 0) first = v;
      last = v;
      ++count;
    }
    if (count == 0) {
      apart = many = crowd = 0.0;
      continue;
    }
    const double at = player.meter(0) * hair;
    seen.leap = std::max(seen.leap, std::fabs(at - at_before) / unseen);
    at_before = at;
    unseen = 0.0;
    const float speed = player.meter(1);
    if (speed * speed_before < 0.0f) ++seen.strokes;
    if (speed != 0.0f) speed_before = speed;
    apart = last - first + 1 > count ? apart + step : 0.0;
    many = count > 2 ? many + step : 0.0;
    crowd = count > 3 ? crowd + step : 0.0;
    seen.apart = std::max(seen.apart, apart), seen.many = std::max(seen.many, many), seen.crowd = std::max(seen.crowd, crowd);
  }
  return seen;
}

// Keys struck alike, each with a bow of its own: the hand lets no two be quite the same, but
// they are of one loudness, and the bow's way home over its hair is hardly heard.
inline void keys_alike_sound_alike() {
  for (float hand : {0.0f, 0.3f}) {
    std::vector<Event> events;
    for (int i = 0; i < 24; ++i) events.push_back(on(i, 1 + i, up + 48.0f, 0.6f)), events.push_back(off(i + 0.8, 1 + i));
    const Stereo s = play({{kHand, hand}}, events, 24.0);
    std::vector<double> loud;
    double mean = 0.0, wide = 0.0;
    for (int i = 0; i < 24; ++i) loud.push_back(level(s.left, i + 0.3, i + 0.8)), mean += loud.back() / 24.0;
    for (double l : loud) wide += (l - mean) * (l - mean) / 24.0;
    wide = std::sqrt(wide);
    EXPECT(wide < (hand > 0.0f ? 2.3 : 0.9) && (hand == 0.0f || wide > 0.6), SAY("hand %.1f: keys struck alike lie %.1f dB about their mean", hand, wide));
  }
}

inline void one_person(float hair) {
  Seen worst;
  for (uint32_t seed = 1; seed <= 24; ++seed) {
    kit::Rng rng;
    rng.seed(9176u * seed);
    // Lines, trills, chords of up to six keys, the same key hammered, keys left lying.
    std::vector<Event> events;
    double t = 0.02;
    int id = 1;
    float note = up + 50.0f;
    while (t < 5.5) {
      const int kind = static_cast<int>(rng.uniform() * 4.999f);
      const double gap = kind == 3 ? 0.07 : 0.06 + 0.9 * rng.uniform() * rng.uniform();
      const int notes = 2 + static_cast<int>(rng.uniform() * 8.0f), chord = kind == 0 ? 2 + static_cast<int>(rng.uniform() * 4.99f) : 1;
      const double keeps = gap * (0.3 + 1.2 * rng.uniform());
      for (int i = 0; i < notes; ++i) {
        note = std::min(std::max(note + std::round(kind == 2 ? 0.0f : 5.0f * rng.bipolar()), up + 36.0f), up + 72.0f);
        for (int k = 0; k < chord; ++k, ++id) {
          events.push_back(on(t, id, std::min(note + 4.0f * k + std::floor(4.0f * rng.uniform()), up + 78.0f), 0.1f + 0.9f * rng.uniform()));
          events.push_back(off(t + keeps, id));
        }
        t += gap;
      }
      if (rng.uniform() < 0.4f) t += 0.8 * rng.uniform();
    }
    std::stable_sort(events.begin(), events.end(), [](const Event& a, const Event& b) { return a.seconds < b.seconds; });
    const float strokes[] = {static_cast<float>(kLong), static_cast<float>(kReads), static_cast<float>(kShort), static_cast<float>(kThrown), static_cast<float>(kReads), static_cast<float>(kTremolo)};
    const Seen seen = watched({{kStroke, strokes[seed % 6]}, {kHand, 0.3f * rng.uniform()}}, events, 6.0, hair);
    worst.leap = std::max(worst.leap, seen.leap), worst.apart = std::max(worst.apart, seen.apart);
    worst.many = std::max(worst.many, seen.many), worst.crowd = std::max(worst.crowd, seen.crowd);
  }
  EXPECT(worst.leap < 3.2, SAY("under any notes at all the bow goes along its hair at %.2f m/s at most", worst.leap));
  EXPECT(worst.apart < 0.12, SAY("it lies on strings that are no neighbours for %.3f s at most, as it goes over", worst.apart));
  // One hard chord upon another may keep three of them down a little longer.
  EXPECT(worst.many < 0.6 && worst.crowd < 0.13, SAY("on three strings for %.2f s and on four for %.2f s", worst.many, worst.crowd));
  keys_alike_sound_alike();
}

// A note starts as a player starts it: the string goes round once a period almost at once,
// soft or hard, high or low, and does not groan or whistle first.
inline void starts_speak(float lowest) {
  double sum = 0.0;
  int all = 0, late = 0;
  for (float attack : {0.03f, 0.12f, 0.3f}) {
    for (float gain : {0.3f, 0.65f, 1.0f}) {
      for (float over_it : {0.0f, 3.0f, 7.0f, 10.0f, 15.0f, 20.0f, 26.0f, 34.0f}) {
        const double hz = midi(lowest + over_it), period = kRate / hz;
        const Stereo s = play({{kAttack, attack}, {kVibrato, 0.0f}, {kRoom, 0.0f}}, {on(0.0, 1, lowest + over_it, gain)}, 1.0);
        double unlike = 0.0;
        for (double t = 0.0; t < 0.6; t += 0.005) {
          double both = 0.0, one = 0.0, two = 0.0;
          for (int i = 0; i < 2.0 * period; ++i) {
            const double x = s.left[at(t) + i], u = at(t) + i + period;
            const int whole = static_cast<int>(u);
            const double y = s.left[whole] * (1.0 - (u - whole)) + s.left[whole + 1] * (u - whole);
            both += x * y, one += x * x, two += y * y;
          }
          if (both / std::sqrt(one * two + 1.0e-30) < 0.85) unlike = t + 0.005;
        }
        sum += unlike;
        ++all;
        late += unlike > 0.09 + 0.3 * attack;
      }
    }
  }
  EXPECT(sum / all < 0.055 && late <= all / 18, SAY("a string sings after %.0f ms, and %d of %d notes are late", 1000.0 * sum / all, late, all));
}

}  // namespace bowed_measure
