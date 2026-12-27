// What a player makes of a line that is written down with every note equally loud.
#include <cmath>
#include <cstdio>
#include <vector>

#include "../kit/bowed/phrase.h"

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

struct Note {
  float key, strength, gap, rest;
};
static std::vector<float> read(const std::vector<Note>& notes) {
  Phrase phrase;
  std::vector<float> said;
  for (const Note& n : notes) phrase.hear(n.key, n.strength, n.gap, n.rest), said.push_back(phrase.tension());
  return said;
}
static std::vector<Note> line(const std::vector<int>& keys, float strength = 0.65f, float gap = 0.4f) {
  std::vector<Note> notes;
  for (int k : keys) notes.push_back({static_cast<float>(k), strength, gap, 0.0f});
  return notes;
}

int main() {
  // Up to a top and home again, as a tune goes. A home of C major is heard first.
  const std::vector<int> arch = {67, 69, 71, 72, 74, 76, 79, 81, 79, 77, 76, 74, 72, 71, 69, 67};
  const std::vector<float> flat = read(line(arch));
  size_t top = 0;
  for (size_t i = 1; i < flat.size(); ++i) top = flat[i] > flat[top] ? i : top;
  EXPECT(top >= 5 && top <= 8, "a line goes to its highest note: it is fullest at note %zu of 16, and the highest is the 8th", top + 1);
  EXPECT(flat[top] - flat[0] > 0.9f && flat[top] - flat.back() > 1.2f, "it begins %.2f under that and ends %.2f under it", flat[top] - flat[0], flat[top] - flat.back());
  float jump = 0.0f;
  for (size_t i = 1; i < flat.size(); ++i) jump = std::fmax(jump, std::fabs(flat[i] - flat[i - 1]));
  EXPECT(jump < 0.7f, "and no note stands out of it: %.2f from one to the next at most", jump);

  // A climb over a long way keeps growing.
  std::vector<int> climb;
  for (int i = 0; i < 15; ++i) climb.push_back(60 + 12 * (i / 7) + std::vector<int>{0, 2, 4, 5, 7, 9, 11}[i % 7]);
  const std::vector<float> up = read(line(climb));
  EXPECT(up[14] > up[7] && up[7] > up[2], "two octaves up it leans in %.2f, %.2f and %.2f", up[2], up[7], up[14]);

  // The same phrase after a breath begins again from below.
  std::vector<Note> twice = line({72, 74, 76, 79, 76});
  for (Note n : line({72, 74, 76, 79, 76})) twice.push_back(n);
  twice[5].rest = 0.4f, twice[5].gap = 0.9f;
  const std::vector<float> two = read(twice);
  EXPECT(two[5] < two[3] - 0.7f && two[8] > two[5] + 0.7f, "after a breath it begins at %.2f and goes to %.2f again", two[5], two[8]);

  // A note from outside the key is leant on.
  std::vector<int> home = {60, 64, 67, 65, 62, 59, 60, 64, 62, 65, 64, 60, 62, 64};
  std::vector<int> away = home;
  home.push_back(65), away.push_back(66);
  const float plain = read(line(home)).back(), strange = read(line(away)).back();
  EXPECT(strange > plain + 0.15f, "F sharp in C leans in %.2f, F %.2f", strange, plain);

  // Whoever plays the dynamics is followed, and the line on its own adds less to it.
  std::vector<Note> played = line(arch);
  for (size_t i = 0; i < played.size(); ++i) played[i].strength = 0.9f - 0.04f * std::fabs(static_cast<float>(i) - 1.0f);
  const std::vector<float> led = read(played);
  EXPECT(led[1] > led[0] && led[1] > led[12] + 0.6f, "where the keys are harder at the beginning it leans in there: %.2f, and %.2f later", led[1], led[12]);
  std::vector<Note> uneven = line(arch);
  for (size_t i = 0; i < uneven.size(); ++i) uneven[i].strength = 0.65f + (i % 2 ? 0.12f : -0.12f);
  Phrase even, rough;
  for (const Note& n : line(arch)) even.hear(n.key, n.strength, n.gap, n.rest);
  for (const Note& n : uneven) rough.hear(n.key, n.strength, n.gap, n.rest);
  EXPECT(even.tells() > 1.4f && rough.tells() < 1.05f, "of equal keys it makes %.2f times as much, of keys that differ %.2f", even.tells(), rough.tells());

  // The same note over and over stays where it is.
  const std::vector<float> same = read(line(std::vector<int>(24, 69)));
  EXPECT(std::fabs(same[23]) < 0.3f, "one note over and over comes to rest at %.2f", same[23]);
  std::printf("%s\n", failed ? "FAILED" : "all passed");
  return failed ? 1 : 0;
}
