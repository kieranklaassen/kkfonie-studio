# How the bowed strings play a line

`solo-violin`, `solo-viola`, `solo-cello` and `double-bass` are one player each, built on `cpp/kit/bowed`. `string-section` is forty players. You give all five plain keys: no marks, no key switches. They read from the notes what a player would read off the page. This page says what they read, and where that is written and tested.

## The way of playing

Set Stroke (Way to play on the section) to its last choice, Reads the line. Then `reads.h` decides for each note:

| What the keys do                                     | What is played                                                                                                                                       |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| The next key goes down before the last is up         | A slur: the bow goes on under it                                                                                                                     |
| Notes as long as their place, slow                   | Slurs for as long as a bow lasts, 1.7 s when loud and 3.6 s when soft. A leap of more than a sixth, an accent or the same note again takes a new bow |
| Notes as long as their place, as quick as sixteenths | Two slurred and two separate when loud, four to a bow when soft or low                                                                               |
| Quicker than about 0.115 s a note                    | Notes with a bow to themselves leave the string                                                                                                      |
| Let go of early                                      | Short on the string, or thrown when quick and light                                                                                                  |
| Much stronger than its neighbours                    | An accent, on a new bow                                                                                                                              |

`cpp/test/bowed_reads_test.cpp` holds each row as a string of letters, one letter per note.

## The bow

There is one bow (`bow.h`). It is always somewhere along its hair, is used up by what is drawn, turns before it runs out, and starts a down bow where the last up bow left off. It rests on at most two neighbouring strings for longer than a moment, so a chord of three rolls from the low strings to the high ones. In a section each player has a bow of their own and changes bow at their own moments. `cpp/test/bowed_bow_test.cpp` plays random parts and checks that no bow is in two places or longer than its hair.

## The dynamics

A part is often written with every key equally strong. `phrase.h` shapes it as a player would:

- A phrase starts softer than where it is going. After a breath it starts again.
- It grows as it climbs, is fullest at its highest note, and eases off after it.
- A note that was hardly heard among the last thirty or so is leaned on.
- One note repeated settles in the middle.

This is worth up to about 5 dB either way on a soloist and 3 dB on the section. Where the keys differ in strength the player follows them and adds half as much of its own. Human hand (Human touch on the section) at 0 turns it off. A singing bow lets no note drop more than about 7 dB. `cpp/test/bowed_phrase_test.cpp` holds these.

Notes side by side vary little by chance. A bow that has to hurry back along its hair, or save it, is drawn faster or slower, and the weight and contact point make up for most of that: about 1 dB is heard. Keys struck alike, each with its own bow, vary by about 1.5 to 2 dB around their mean at the default Human hand, and under 1 dB at 0. Under a slur the arm is a little freer. `cpp/test/bowed_person.h` holds this for all four soloists.

## The left hand

A finger lands up to about 15 cents off its note and corrects most of that, not all. Half steps are played narrow. Vibrato waits, widens as the note goes on, and is about 30 cents from top to bottom on a violin and 40 on a cello at the defaults. Quick notes have none.

## Tests and sources

The tests above, the native tests of the five devices, and the pieces in `playground/strings`, which `playground/strings/run.sh` plays and mixes. Figures of real players come from published studies and, for the section, from free recordings. No recording is in this repository.

Known limits:

- The player guesses where a line is going from what it has played so far, and can guess wrong.
- A firm bow drawn fast far over the fingerboard is rough, and the pitch is veiled.
- A leap to a high note can be heard about 100 ms late.
- Every note of a slurred run on the viola grows a little.
- No bowed double bass and no high viola could be measured.
