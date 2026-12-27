// Native test of what a bow reads from a line (cpp/kit/bowed/reads.h): the keys go down
// and up as a hand gives them, a little late and a little early and never twice as strong,
// and what each note is taken for is held to what was meant.

#include "../kit/bowed/reads.h"

#include <string>

#include "support/test_kit.h"

using namespace testkit;
using livemix::bowed::Reads;
namespace b = livemix::bowed;

struct Note {
  float at, lasts, gain;
};

enum Meant { kSlurred, kApart, kStopped, kThrownUp };

static const char* kSaid[] = {"slurred", "a bow each", "short", "thrown"};

// How many of these notes, from `first` on, are taken for what was meant.
static float right(const std::vector<Note>& line, Meant meant, size_t first = 2) {
  Reads reads;
  int good = 0, all = 0;
  float up = -10.0f, was = -10.0f;
  for (size_t i = 0; i < line.size(); ++i) {
    const Note& n = line[i];
    const bool held = up > n.at;
    reads.hear(67.0f + 2.0f * static_cast<float>(i % 5), n.gain, i == 0 ? 10.0f : n.at - was, held, held ? 0.0f : n.at - up);
    const Meant told = reads.stroke() == b::kShort ? kStopped : reads.stroke() == b::kThrown ? kThrownUp : reads.goes_on() ? kSlurred : kApart;
    if (i >= first) {
      ++all;
      good += told == meant;
    }
    was = n.at;
    up = n.at + n.lasts;
  }
  return static_cast<float>(good) / static_cast<float>(all);
}

// `share` of the time from note to note is played, by a hand that is `loose`.
static std::vector<Note> line_of(int notes, float apart, float share, float gain, float loose = 1.0f) {
  std::vector<Note> line;
  for (int i = 0; i < notes; ++i) {
    const float at = static_cast<float>(i) * apart + 0.008f * loose * white();
    line.push_back({at, apart * share * (1.0f + 0.1f * loose * white()), gain + 0.05f * loose * white()});
  }
  return line;
}

static void lines() {
  struct {
    float apart, share, gain;
    Meant meant;
  } kLines[] = {
      {0.5f, 1.12f, 0.6f, kSlurred},   {0.12f, 1.25f, 0.7f, kSlurred}, {1.5f, 1.12f, 0.4f, kSlurred},
      {0.5f, 0.85f, 0.6f, kApart},     {0.25f, 0.86f, 0.75f, kApart},  {1.0f, 0.86f, 0.5f, kApart},
      {0.5f, 0.4f, 0.6f, kStopped},    {0.25f, 0.45f, 0.8f, kStopped}, {0.6f, 0.3f, 0.75f, kStopped},
      {0.125f, 0.45f, 0.5f, kThrownUp}, {0.17f, 0.4f, 0.6f, kThrownUp}, {0.14f, 0.5f, 0.45f, kThrownUp},
  };
  for (const auto& l : kLines) {
    const float share = right(line_of(32, l.apart, l.share, l.gain), l.meant);
    std::printf("  %.3f s apart, %.0f %% of it held, at %.2f: %s %.0f %%\n", l.apart, 100.0f * l.share, l.gain, kSaid[l.meant], 100.0f * share);
    EXPECT(share > 0.9f, "a line is read as it is meant");
  }
}

// Where the way of playing changes, the second note of the new way is played in it.
static void changes() {
  struct {
    float apart, share;
    Meant meant;
  } kNext[] = {{0.25f, 1.15f, kSlurred}, {0.25f, 0.4f, kStopped}, {0.14f, 0.42f, kThrownUp}, {0.4f, 0.86f, kApart}};
  for (const auto& from : kNext) {
    for (const auto& to : kNext) {
      if (from.meant == to.meant) continue;
      int good = 0;
      for (int t = 0; t < 50; ++t) {
        std::vector<Note> line = line_of(10, from.apart, from.share, 0.62f), after = line_of(6, to.apart, to.share, 0.62f);
        // The last of the old way ends where the new one begins.
        if (line.back().lasts > from.apart) line.back().lasts = 0.95f * from.apart;
        for (Note n : after) {
          n.at += 10.0f * from.apart + 0.01f;
          line.push_back(n);
        }
        good += right(line, to.meant, 11) > 0.75f;
      }
      std::printf("  from %s to %s: %d of 50 at once\n", kSaid[from.meant], kSaid[to.meant], good);
      EXPECT(good >= 40, "a new way of playing is taken up with its second note");
    }
  }
}

// One note in four is struck harder: those are accents, and the others are not.
static void accents() {
  Reads reads;
  int struck = 0, plain = 0;
  for (int i = 0; i < 64; ++i) {
    reads.hear(67.0f + static_cast<float>(i % 3), (i % 4 == 0 ? 0.88f : 0.62f) + 0.04f * white(), 0.12f, true, 0.0f);
    if (i < 4) continue;
    if (i % 4 == 0) struck += reads.accent() > 0.5f;
    else plain += reads.accent() > 0.15f;
  }
  std::printf("  accents heard: %d of 15, others taken for one: %d of 45\n", struck, plain);
  EXPECT(struck >= 14, "a note over its neighbours is an accent");
  EXPECT(plain <= 4, "the notes between are none");
  // A line that grows is not a row of accents, and neither is one that is loud throughout.
  reads.reset();
  int grew = 0;
  for (int i = 0; i < 24; ++i) {
    reads.hear(60.0f + static_cast<float>(i), 0.3f + 0.025f * static_cast<float>(i) + 0.02f * white(), 0.25f, false, 0.03f);
    grew += reads.accent() > 0.3f;
  }
  EXPECT(grew <= 1, "a line that grows has no accents");
}

// A part as a machine writes it: every note as long as its place and all of them equally
// strong unless `gains` says otherwise. What comes back is the bowing, a letter for each
// note: `n` a new bow, `-` the same bow goes on, `t` thrown, `s` short.
static std::string bowing(const std::vector<int>& notes, float apart, float gain, float share = 1.0f, const std::vector<float>& more = {}) {
  Reads reads;
  std::string said;
  for (size_t i = 0; i < notes.size(); ++i) {
    const bool held = i > 0 && share > 1.0f;
    const float g = gain + (more.empty() ? 0.0f : more[i % more.size()]);
    reads.hear(static_cast<float>(notes[i]), g, i == 0 ? 10.0f : apart, held, i == 0 ? 10.0f : held ? 0.0f : apart * (1.0f - share));
    said += reads.stroke() == b::kShort ? 's' : reads.stroke() == b::kThrown ? 't' : reads.goes_on() ? '-' : 'n';
  }
  return said;
}

static void is(const char* what, const std::string& got, const std::string& meant) {
  std::printf("  %-52s %s\n", what, got.c_str());
  if (got != meant) std::printf("  %-52s %s\n", "  meant", meant.c_str());
  EXPECT(got == meant, what);
}

// How a violinist bows what is written without a bowing.
static void bowings() {
  const std::vector<int> scale = {62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81}, chord = {62, 65, 69, 74, 77, 81, 77, 74, 69, 65, 62, 57}, same(12, 69), slow = {69, 71, 72, 74, 72, 71, 69, 67};
  // As quick as sixteenths go in a lively piece the hair stays on the string. Only what is
  // quicker than that leaves it by itself: a bow that bounces under a line tears it.
  is("a loud run: two slurred, two on their own", bowing(scale, 0.115f, 0.75f), "n-nnn-nnn-nn");
  is("a quicker one: those on their own are thrown", bowing(scale, 0.085f, 0.75f), "n-ttn-ttn-tt");
  is("a soft run: four to a bow", bowing(scale, 0.115f, 0.4f), "n---n---n---");
  is("broken chords: a bow each, to and fro on the string", bowing(chord, 0.115f, 0.7f), "nnnnnnnnnnnn");
  is("quicker ones: thrown, once the bow has set out", bowing(chord, 0.085f, 0.7f), "n-tttttttttt");
  is("a loud run low down: four to a bow, on the string", bowing({38, 40, 41, 43, 45, 46, 48, 50}, 0.115f, 0.75f), "n---n---");
  is("the same note again: a bow each", bowing(same, 0.115f, 0.7f), "nnnnnnnnnnnn");
  is("a run that is slurred by the hand stays slurred", bowing(scale, 0.115f, 0.75f, 1.2f), "n-----------");
  is("an accent begins a bow", bowing(scale, 0.115f, 0.62f, 1.0f, {0.25f, 0.0f, 0.0f}), "n-nn-nn-nn-n");
  // A melody goes on under one bow for as long as the bow lasts, whatever the steps.
  is("a melody in quarter notes: as long as the bow lasts", bowing(slow, 0.5f, 0.6f), "n----n--");
  is("a soft melody: longer bows", bowing(slow, 0.5f, 0.35f), "n-----n-");
  is("wide steps in a melody: under one bow as well", bowing({60, 67, 72, 64, 71, 62}, 0.5f, 0.6f), "n----n");
  is("a leap of more than a sixth: a new one", bowing({60, 72, 71, 60, 62, 64}, 0.5f, 0.6f), "nn-n--");
  is("notes let go of early stay apart", bowing(scale, 0.5f, 0.6f, 0.45f), "nsssssssssss");
}

int main() {
  bowings();
  lines();
  changes();
  accents();
  if (failures() == 0) std::printf("what a bow reads: all passed\n");
  return failures() == 0 ? 0 : 1;
}
