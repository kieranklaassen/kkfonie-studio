# How the bowed strings play a line

`solo-violin`, `solo-viola`, `solo-cello` and `double-bass` are one player each, built on `cpp/kit/bowed`. `string-section` is forty players. All five are handed keys and nothing else: no marks, no key switches. What a player would read off the page is read from the notes. This page says what is read, and where it is written and tested.

## The way of playing

The knob Stroke (Way on the section) has a last choice, Reads the line. With it `reads.h` decides for each note:

| What the keys do                                     | What is played                                                                                                                                       |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| The next key goes down before the last is up         | A slur: the bow goes on under it                                                                                                                     |
| Notes as long as their place, slow                   | Slurs for as long as a bow lasts, 1.7 s when loud and 3.6 s when soft. A leap of more than a sixth, an accent or the same note again takes a new bow |
| Notes as long as their place, as quick as sixteenths | Two slurred and two on their own when loud, four to a bow when soft or low                                                                           |
| Quicker than about 0.115 s a note                    | Those with a bow to themselves leave the string                                                                                                      |
| Let go of early                                      | Short on the string, or thrown when quick and light                                                                                                  |
| Well over its neighbours in strength                 | An accent, on a new bow                                                                                                                              |

`cpp/test/bowed_reads_test.cpp` holds each row as a string of letters, a letter for a note.

## The bow

There is one bow (`bow.h`). It is somewhere on its hair at every moment, is used up by what is drawn, turns before it runs out, and starts a down bow where the last up bow left it. It lies on two neighbouring strings at most for longer than a moment, so a chord of three rolls over from the low strings to the high ones, and a join over a string crosses to it. The players of a section each keep to a bow of their own, and change at moments of their own. `cpp/test/bowed_bow_test.cpp` plays random parts and holds that no bow is in two places, or longer than its hair.

## The dynamics

A part is often written with every key equally strong. `phrase.h` makes of it what a player would:

- A phrase begins under what it comes to. After a breath it begins again.
- It grows as it climbs, is fullest at its highest note, and lets go behind it.
- A note that was hardly heard among the last thirty or so is leant on.
- One note over and over comes to rest in the middle.

It is worth up to about 5 dB either way on a soloist and 3 dB on a section. Where the keys differ in strength the player follows those and adds half as much of its own. Hand at none leaves all of it out. A bow that sings lets no note go under by more than about 7 dB. `cpp/test/bowed_phrase_test.cpp` holds these.

What is left to chance is small where notes stand side by side. A bow that has to hurry home over its hair, or to save it, is drawn faster or slower, and the weight and the place make up for most of that: about 1 dB of it is heard. Keys struck alike with a bow each lie some 1.5 to 2 dB about their mean at the default Hand, and under 1 dB at none. Under a slur the arm is left a little freer. `cpp/test/bowed_person.h` holds this for all four soloists.

## The left hand

A finger lands up to some 15 cents beside its note, and the ear mends most of that and not all. Half steps are taken narrow. The roll waits, opens as the note goes on, and is about 30 cents from top to bottom on a violin and 40 on a cello at the defaults. Quick notes have none.

## What has been checked

The tests above, the native tests of the five devices, and the pieces in `playground/strings`, which `playground/strings/run.sh` plays and mixes. Figures of real players come from published studies and, for the section, from free recordings. No recording is in this repository.

What is not known, or known to be weak:

- The goal of a line is guessed from what has been played so far. The player cannot know what comes, and can guess wrong.
- A firm bow drawn fast far over the board is rough, and the pitch is veiled.
- A leap to a high note may be heard some 100 ms late.
- Every note of a slurred run on the viola grows a little.
- No bowed double bass and no high viola could be measured.
