import { tune } from '../presets/one-player'
import { type InstrumentSet, type SetDirection } from './set'
import { chainsOf, STYLES } from './strings'

// The ambient set of the string section: ten styles, twenty-five of each. What
// makes one row another is first who plays and with what stroke, then how the
// bows start and leave, and only then the room. Bows stay off the far end of
// the fingerboard, where hair is heard and not tone, and tunes are played by
// players who read the line.

const directions: readonly SetDirection[] = [
  {
    ...STYLES.clouds,
    rows: `
Forty people exhale | Warm film pad | attack=1.2 release=2.4 breath=.8 swell=.5 volume=-3.5 | hall | cloud | Everybody comes in out of nothing and lets go as slowly
Cumulus in F | Warm film pad | attack=.9 release=1.8 swell=.6 vibrato=.35 tuning=.5 volume=-2 | soft | cloud | A broad chord with no beginning
Wool over the valley | Muted night | attack=.8 release=2 mute=.7 | wool | drift | Muted bows, two slow chords
Two hours of dusk | - | attack=1.6 release=3 swell=.42 press=.45 mute=.4 | undertow | cloud | Covered strings that take seconds to arrive
A chord left to dry | Chorale | attack=.5 release=1.4 seats=One_each vibrato=.2 volume=-1.5 | chamber | open | A few soloists on stacked fifths, nearly still
Slow bright morning | Out of nowhere | swell=.58 release=1.6 volume=-7.5 | silk | cloud | The chord fades up as a window lightens
Clouds in single file | - | way=Reads_the_line attack=.4 breath=.7 apart=.7 swell=.5 | drift | drift | The players lean into each change one after another
High thin layer | - | part=First_violins attack=1 swell=.35 mute=.45 vibrato=.3 volume=12 | plate | highpad | First violins alone, soft and covered
The lower sky | - | part=Cellos attack=.9 release=1.8 swell=.45 vibrato=.3 tuning=.5 volume=11 | darkplate | lowpad | Cellos only, closely spaced and low
Middle distance | - | part=Violas attack=.7 release=1.5 mute=.3 swell=.5 volume=3 | steps | drift | Violas alone in the middle of the keys
Drift of forty bows | - | apart=1 attack=1.4 release=2.5 breath=1 swell=.45 volume=-3 | water | cloud | Nobody starts together, and nobody minds
Breathing hillside | - | breath=1 swell=.5 attack=.7 release=1.5 vibrato=.25 | breathing | open | Stacked fifths that grow and sink
Pale without vibrato | - | vibrato=0 attack=.8 release=1.2 tuning=.3 swell=.45 press=.45 hand=.2 volume=-0.5 | room | open | Straight tone with all the hands kept still
Sour milk sky | - | tuning=.85 vibrato=.2 attack=.9 swell=.42 volume=2.5 width=.95 | twotapes | cloud | Players a little out with each other
Rain is still far | - | swell=.36 mute=.8 attack=1.2 release=2.6 room=.5 volume=3 | infog | drift | The quietest full section, all mutes on
Eiderdown chord | - | seats=Four_each mute=.55 attack=.6 release=1.4 press=.42 volume=-5 | parlour | cloud | Four to a part, soft bows and mutes
Lifted off the ground | - | basses=Resting attack=.9 swell=.5 release=1.8 | bloom | highpad | No basses at all, the chord floats
Weight under the cloud | - | basses=An_octave_below attack=1 swell=.5 release=1.8 mute=.2 volume=-3 | subs | cloud | The lowest key doubled far below
Hand on a warm wall | Chorale | seats=Four_each mute=.3 attack=.35 place=.3 | thick | drift | A small group playing two chords closely
The hour turns over | Out of nowhere | attack=2.2 release=3.5 swell=.5 breath=.2 | slowfilter | open | Three seconds up, and as long going away
Second desk of violas | - | part=Violas seats=Four_each attack=.5 swell=.42 press=.4 place=.3 width=.4 volume=8.5 | mike | lowpad | Four violas near enough to touch
Slow cumulative light | - | attack=1.3 swell=.55 vibrato=.6 vibratoRate=.8 release=2 volume=-1.5 width=.9 | common | drift | Wide slow vibrato over two chords
Haze from the orchard | - | way=A_bow_for_each attack=.5 swell=.4 mute=.5 breath=.8 volume=-4.5 | hanging | drift | Fresh bows on every chord, softly
Everyone at the window | - | attack=.3 release=.9 swell=.48 vibrato=.4 slide=.15 hand=.7 volume=-2 | ambience | drift | Unhurried chords by very human players
Cloud on a short rope | - | attack=.8 release=.5 swell=.5 breath=.6 width=1 volume=2 | seaswell | cloud | A wide section on a tide
`,
  },
  {
    ...STYLES.drones,
    rows: `
Ground note of the barn | Low doom | swell=.55 press=.5 attack=1.2 release=2 volume=10 | room | drone | Basses hold a low fifth with some weight
Open fifth at noon | - | vibrato=0 attack=.8 tuning=.25 swell=.5 basses=As_written | chamber | fifth | An open fifth, plain and without vibrato
One bow after another | - | way=A_bow_for_each breath=.3 apart=1 swell=.45 vibrato=.1 attack=.5 volume=-1 | hall | fifth | Bows turn at odd moments, so it never stops
Long D for cellos | - | part=Cellos attack=1 vibrato=.12 swell=.48 press=.42 release=1.6 volume=5.5 | reel | drone | Cellos on one note and its fifth
Black earth | - | part=Basses attack=.9 swell=.5 mute=.4 press=.42 release=2 volume=10 | undertow | drone | Muted basses, all roundness
A field with no wind | - | vibrato=0 breath=0 hand=.3 attack=1.4 swell=.42 volume=6 | thinhalo | fifth | Flat and level from start to end
The hum in the hull | - | part=Basses way=Tremolo strokes=5 swell=0.56 mute=.6 attack=.8 volume=8.5 | lowgrains | drone | Slow trembling basses with mutes on
Beating of two reeds | - | tuning=1 vibrato=0 seats=One_each swell=.45 attack=.6 | drawn | fifth | Soloists far enough out to beat
Slow bell of cellos | - | part=Cellos attack=.2 swell=.4 release=3 breath=.9 volume=10 | longplate | drone | Cellos swell and leave a long tail
Hollow tree | - | part=Violas place=.24 press=.5 vibrato=.05 attack=.7 swell=.45 volume=6 | wood | fifth | Violas bowed over the fingerboard
Standing on a low note | - | basses=An_octave_below attack=.8 swell=.45 vibrato=.15 seats=Four_each volume=5 | shade | drone | Low strings with the basses an octave under
River below the house | - | part=Cellos way=Tremolo strokes=4 swell=0.54 mute=.3 attack=1 volume=4.5 | water | drone | Cellos turning their bows slowly
Monks of rope | - | part=Basses press=.4 swell=0.6 breath=.7 attack=1.4 release=2.4 volume=10 | choir | drone | Basses that swell like chant
Ten thousand evenings | - | attack=2.4 release=4 swell=.45 mute=.5 breath=.4 volume=4.5 | heldstrings | fifth | A fifth that takes a long time to be there
A wire between hills | - | fingers=Harmonics part=Cellos attack=.8 swell=0.75 vibrato=0 volume=12 | late | fifth | Cello harmonics on a bare fifth
Pressed clay | - | press=.62 swell=.4 place=.42 attack=.6 mute=.5 vibrato=.1 part=Cellos volume=8.5 | valve | drone | Heavy slow bows under a mute
Slow turning axle | - | breath=1 swell=.5 attack=.7 vibrato=.15 part=Violas volume=3 | chorale | fifth | Violas that rise and sink
Bourdon of forty | Warm film pad | vibrato=.1 attack=1 swell=.6 tuning=.45 volume=-3 | nave | fifth | The whole orchestra on a fifth
Thick as peat | - | part=Basses swell=.5 press=.45 tuning=.7 attack=.6 seats=Eight_each volume=9.5 | blanket | drone | Eight basses, none quite in tune
Rust on the low wire | - | part=Cellos place=.62 press=.5 swell=.4 vibrato=0 attack=.8 volume=3.5 | darkecho | drone | Cellos nearer the bridge, a little rough
Slow rain on the lake | - | way=Tremolo strokes=6 mute=.7 swell=0.54 vibrato=0 attack=.9 volume=1.5 | under | fifth | Muted trembling on two notes
Glass under the floor | - | fingers=Harmonics part=Violas attack=1 vibrato=0 swell=.6 release=1.6 touch=.4 volume=9.5 | halo | fifth | Viola harmonics held very still
Held by the elbows | - | seats=One_each vibrato=.08 attack=.4 swell=.42 width=.9 hand=.8 volume=1.5 touch=.3 | mike | fifth | One of each instrument, close
The generator sleeps | - | part=Basses attack=.5 swell=.4 mute=.8 room=.1 width=.2 volume=12 | throb | drone | Heavily muted basses in the middle
Last note of a hymn | Chorale | attack=.5 swell=.48 vibrato=.25 release=2.5 volume=2 | frozen | fifth | The end of a hymn, never let go
`,
  },
  {
    ...STYLES.tape,
    rows: `
Attic reel of strings | Warm film pad | swell=.5 attack=.2 vibrato=.55 volume=-3 | reel | hymn | A slow hymn by the full section
Found under the stairs | - | seats=Four_each vibrato=.65 vibratoRate=1.2 swell=.5 slide=.5 attack=.12 hand=.8 | shellac | hymn | A small old band with fast vibrato
Sunday cassette | Chorale | swell=.5 mute=.2 attack=.15 | cassette | hymn | Plain chords by four to a part
The wedding film | The big tune | swell=.55 slide=.45 volume=-2 vibratoRate=1.1 | fourtrack | tune | A tune with slides over soft chords
Curtain with moths | Muted night | attack=.3 swell=.48 volume=-2 | thinreel | drift | Mutes on, the chords change slowly
Slept on the bus | - | mute=.4 attack=.5 swell=.45 vibrato=.3 | pillow | drift | Soft covered chords
Coast road tape | - | way=Reads_the_line swell=.5 vibrato=.5 slide=.35 volume=-2 | seasick | tune | The section reads a slow tune
Unposted letter | - | part=Violas swell=.48 vibrato=.55 slide=.4 attack=.12 volume=3 | record | mid | Violas alone sing a short line
Same summer twice | - | swell=.45 attack=.4 release=1.2 volume=1 | afterimage | drift | Two chords and what they leave
Kitchen radio at four | The big tune | swell=.5 vibrato=.6 seats=Four_each volume=-0.5 | radio | tune | A small orchestra playing an old song
Kept in a shoebox | - | seats=One_each vibrato=.45 swell=.5 slide=.3 attack=.1 volume=3.5 width=.5 | sampler | hymn | Five soloists on a hymn
Slowly less of it | - | attack=.6 swell=.5 mute=.25 release=1.5 | copies | drift | Warm chords that wear away
Loop of the old hall | Warm film pad | attack=.5 swell=.45 vibrato=.35 release=1 | loopfade | hymn | The section goes round four chords
Bleached photograph | - | place=.28 press=.46 vibrato=.2 swell=.45 attack=.25 volume=-2 | sunburnt | hymn | Pale bows over the fingerboard
The projector stops | - | part=First_violins swell=.42 vibrato=.55 slide=.5 mute=.3 volume=-2 | platform | mid | Muted first violins with old slides
Drum of brown tape | - | part=Cellos swell=.48 vibrato=.45 slide=.35 attack=.15 volume=4.5 | blanket | midlow | Cellos sing low and near
Wow of the lower desk | - | part=Cellos attack=.4 swell=.42 tuning=.6 release=1 volume=5.5 | sway | lowpad | Cello chords, a shade apart in pitch
An hour past closing | - | basses=Resting mute=.6 swell=.45 vibrato=.35 attack=.2 volume=1.5 | downhall | hymn | Muted upper strings, no basses
Two reels disagree | - | swell=.48 attack=.35 vibrato=.3 tuning=.55 breath=.8 | twotapes | drift | Broad breathing chords
Dust on the pickup | - | way=Plucked seats=Four_each touch=.4 swell=.55 | shellac | plucks | Plucked by a few to a part
Watery negative | - | attack=.7 swell=.42 vibrato=.2 release=1.6 | trace | cloud | A chord that blurs at its rims
Somebody else's piano | - | way=Short_bows seats=Four_each swell=.5 mute=.4 volume=-2 width=.35 | lastcopy | steps | Short muted bows go up and down
Home movie of snow | - | fingers=Harmonics basses=Resting swell=.5 attack=.4 vibrato=0 touch=.4 volume=2 | sunburnt | highpad | Pale harmonics, a little unsteady
Long player side two | Five soloists | swell=.48 mute=.2 attack=.15 volume=4 | record | tune | Soloists play the slow side
Grandfather's hum | - | part=Basses swell=.42 vibrato=.3 attack=.2 slide=.5 volume=11.5 | combo | lowline | Basses find a tune by themselves
`,
  },
  {
    ...STYLES.rooms,
    rows: `
Last lamp upstairs | Muted night | swell=.45 seats=Four_each room=.15 | silk | hymn | Mutes, four to a part, close
Night kitchen quintet | Five soloists | swell=.42 mute=.4 vibrato=.3 room=.1 width=.4 touch=.4 | bare | hymn | Five muted soloists round a table
Whispered agreement | - | seats=One_each swell=.34 mute=.6 attack=.2 room=.15 touch=.3 volume=3.5 | mike | drift | Soloists at the softest they can hold
Thin walls | - | seats=Four_each swell=.42 vibrato=.25 attack=.15 room=.1 volume=4.5 width=.3 | nextdoor | hymn | Someone else's quartet, late
Coat still on | - | part=Violas seats=Four_each swell=.42 mute=.3 vibrato=.35 slide=.25 volume=4.5 | booth | mid | Four violas on a short tune
Curtains drawn | - | mute=.85 swell=.45 attack=.3 room=.1 volume=2 | shade | drift | The heaviest mutes on every bridge
Small hours, warm feet | Chorale | swell=.4 mute=.35 attack=.25 room=.15 touch=.4 volume=2.5 | warm | hymn | A slow hymn kept low
Quiet staircase | - | seats=One_each vibrato=.2 swell=.38 attack=.3 release=.9 room=.2 volume=6 | tight | open | One player each on open fifths
Three o'clock cellos | - | part=Cellos seats=Four_each swell=.4 mute=.35 attack=.25 room=.12 volume=11 | parlour | lowpad | Four cellos, low and near
Floorboards | - | part=Basses seats=One_each swell=0.55 attack=.12 room=.1 vibrato=.25 volume=10 | bare | lowline | One bass walks softly about
Under the reading light | - | way=Reads_the_line seats=One_each swell=.45 vibrato=.45 room=.12 volume=4.5 width=.5 | silk | tune | Soloists read a small tune aloud
Clock in the next room | - | way=Plucked seats=One_each swell=.45 room=.1 touch=.4 volume=12 | booth | plucks | Single plucked strings, quite dry
Fogged pane, upstairs | - | part=First_violins seats=Four_each swell=.32 mute=.6 vibrato=.25 room=.15 volume=10 | doubled | highpad | Four violins, hardly there
House with sleepers | - | way=Reads_the_line mute=.7 swell=.4 seats=Four_each apart=.6 volume=2.5 touch=.35 | warmth | hymn | Muted players move carefully
Slippers | - | way=Thrown_bows mute=.6 seats=One_each swell=.42 room=.12 | warm | steps | Muted bows let fall very lightly
Alone with the radiator | - | part=Violas seats=One_each swell=.42 vibrato=.3 slide=.3 room=.1 hand=.7 volume=6.5 | wood | mid | A single viola thinks aloud
Nearly said it | - | swell=.38 attack=.45 release=.4 mute=.4 breath=.9 seats=Four_each volume=2 | ambience | drift | Chords that swell and stop short
Tea going cold | - | seats=Four_each vibrato=.4 swell=.42 attack=.15 tuning=.55 room=.15 volume=6 | valve | hymn | A few people, not perfectly in tune
Soft hinge | - | part=Second_violins seats=Four_each swell=.38 mute=.5 slide=.6 vibrato=.35 volume=9.5 | chamber | mid | Second violins slide from note to note
Lamp behind paper | - | place=.25 press=.48 swell=.42 vibrato=.15 seats=Four_each attack=.3 volume=-2 | thick | open | Bows over the fingerboard, very round
The spare room | - | seats=One_each swell=.4 vibrato=.1 attack=.4 width=1 room=.1 | drawn | fifth | One each on a bare fifth, spread wide
Snow past the sill | - | mute=.6 swell=.4 basses=Resting attack=.6 release=1.4 volume=2 | wool | cloud | Muted upper strings hold on
Late train, low window | - | part=Cellos seats=Four_each way=A_bow_for_each swell=.42 mute=.5 volume=5.5 | combo | midlow | Muted cellos, a bow for each note
Asleep in a chair | - | swell=.36 attack=.9 release=1.8 mute=.5 breath=.9 room=.2 volume=5 | sigh | drift | The section dozes over two chords
Match in the dark | - | seats=One_each fingers=Harmonics basses=Resting swell=.5 attack=.2 room=.12 volume=11.5 | mike | highpad | Harmonics by single players, close
`,
  },
  {
    ...STYLES.halls,
    rows: `
Far end of the nave | Warm film pad | attack=.4 swell=.5 volume=-1 | nave | hymn | A slow hymn of full bows
Heard from the harbour | - | swell=.6 attack=.5 vibrato=.35 volume=-1.5 | shore | drift | Broad chords
Empty after rehearsal | Chorale | swell=.5 attack=.2 release=.8 volume=1.5 | hall | hymn | Four to a part, chords let ring
Stone and forty bows | - | vibrato=.1 attack=.3 swell=.5 tuning=.3 volume=1 | stairs | open | Straight tone on stacked fifths
Late answer | - | attack=.25 release=.5 swell=.48 | late | drift | Two chords, each with a gap after it
Across the lake at six | - | mute=.3 attack=.6 swell=.55 volume=1 | outdoors | hymn | Covered strings
Low vault | - | part=Cellos attack=.5 swell=.45 vibrato=.25 release=1 volume=8.5 | crypt | lowpad | Cellos in close low chords
Up in the gallery | - | part=First_violins swell=.42 mute=.25 attack=.35 vibrato=.4 volume=8.5 vibratoRate=1.15 | hall | highline | First violins on a long high tune
Bottom of the well | - | part=Basses swell=.45 attack=.3 vibrato=.2 release=1 volume=8.5 | cave | lowline | Basses move by step
Hall of slow doors | - | attack=.9 release=1.6 swell=.5 breath=.8 | tides | drift | Bows open and close
Procession far away | - | way=A_bow_for_each attack=.12 swell=.5 vibrato=.3 volume=-1.5 | backrow | hymn | A bow for every chord, steady
Winter chapel | - | seats=Four_each vibrato=.05 swell=.45 attack=.3 place=.32 volume=5 hand=.3 | darkplate | open | A small group without vibrato
Airless and wide | - | width=1 attack=.8 swell=.45 vibrato=.2 release=1.8 | space | cloud | The players sit as far apart as they can
Lost third verse | Muted night | swell=.5 attack=.25 volume=-0.5 vibratoRate=.8 width=.9 | darkhall | hymn | A muted hymn
Down a long corridor | - | way=Reads_the_line swell=.5 vibrato=.5 slide=.3 volume=-1 | farechoes | tune | A tune with everybody reading it
Valley floor | - | basses=An_octave_below swell=.5 attack=.7 vibrato=.3 volume=1 | valley | open | Low octave under open fifths
Violas under a dome | - | part=Violas swell=.48 vibrato=.45 slide=.3 attack=.15 volume=3 vibratoRate=.9 | longplate | mid | Violas sing one plain phrase
Cold spring | - | seats=One_each swell=.45 attack=.2 vibrato=.3 volume=-1.5 | spring | open | One of each, a little lonely
Echo of a choir | - | mute=.4 vibrato=.35 attack=.5 swell=.5 volume=-1.5 | ooh | hymn | The section moves as a choir would
After the last bow | - | attack=.15 release=3.5 swell=.5 volume=-4 | longtails | drift | Chords let go very slowly
Tail like a tide | - | attack=.4 release=.4 swell=.5 vibrato=.3 | darkswell | drift | Chords end early
Room opens behind | - | attack=.3 release=.6 swell=.48 mute=.3 | bloom | hymn | Covered chords
A thousand empty seats | The big tune | swell=.55 attack=.15 volume=1 | plate | tune | The full section and one tune
Seconds from a tower | - | part=Second_violins swell=.4 mute=.35 vibrato=.35 attack=.3 volume=10 | clean | mid | Second violins with mutes on
Faint in the west | - | swell=.45 attack=1 release=2 mute=.5 vibrato=.3 volume=-2.5 | evaporate | cloud | A muted chord far off
`,
  },
  {
    ...STYLES.frozen,
    rows: `
Ice on the high strings | Harmonics | swell=.5 attack=.7 release=1.6 volume=3 | glimmering | highpad | Everybody touches harmonics
Sun through frost | High shimmer | swell=.45 mute=.3 volume=11 | frost | highpad | Trembling harmonics under light mutes
Halo of violins | - | part=First_violins swell=.36 mute=.45 attack=.9 vibrato=.2 volume=11.5 | octhalo | highpad | Muted violins, slow to arrive
A chord made of windows | - | swell=.42 attack=.8 mute=.3 release=1.6 vibrato=.2 volume=-1 | halo | cloud | Soft full chord
Still air, minus ten | - | vibrato=0 breath=0 basses=Resting swell=.4 attack=1 mute=.3 volume=6 | frozen | highpad | Not one hand moves
Stained glass, slowly | - | swell=.42 attack=.6 vibrato=.25 mute=.2 volume=2.5 | climbing | drift | Two soft chords
Cathedral of icicles | - | fingers=Harmonics part=Violas swell=.5 attack=.6 release=2 volume=11 | winter | open | Viola harmonics on open fifths
Slow aurora | - | way=Tremolo strokes=5.5 mute=.5 swell=0.56 attack=1.2 basses=Resting volume=4 | shifting | highpad | Slow muted trembling
White noise of stars | - | fingers=Harmonics way=Tremolo strokes=6 swell=0.64 attack=.8 basses=Resting volume=6.5 | sines | highpad | Harmonics with a slow tremble
The lake holds light | - | attack=1 swell=.42 vibrato=.15 release=2 mute=.25 | onwater | cloud | A level chord with no weight
Suspended breath | - | breath=1 attack=1.2 release=2 mute=.6 swell=.42 volume=2 | thinhalo | drift | Muted strings rise and sink
Light with an edge | - | place=.6 press=.45 swell=.36 attack=.8 vibrato=.1 mute=.35 | dissolve | cloud | Bows moved towards the bridge
Fifths of the north | - | vibrato=.05 attack=.7 swell=.42 seats=Four_each volume=4 | fifths | fifth | A bare fifth by a small group
Moon on a wire | - | part=First_violins fingers=Harmonics seats=One_each swell=0.95 attack=.4 volume=12 | mirror | highline | One violin whistles in harmonics
Blue hour, no birds | - | mute=.7 swell=.4 attack=1.4 release=2.4 vibrato=.15 volume=-1.5 | darkwater | cloud | Muted strings from nowhere
Cellos turned to glass | - | part=Cellos fingers=Harmonics swell=0.75 attack=.5 release=1.4 volume=10 | glow | drift | Cello harmonics, two chords
Snow lit from below | - | attack=1.1 swell=.42 mute=.4 basses=Resting release=2 volume=2 | slowhalo | highpad | High strings and no bass
Slow prism | - | swell=.44 attack=.7 vibrato=.2 tuning=.5 mute=.2 volume=4.5 | glacial | drift | Two level chords
Organ far above | - | vibrato=0 breath=.1 swell=.42 attack=.5 mute=.3 hand=.15 apart=.2 | loft | open | Strings held as evenly as pipes
Lace of frost | - | way=Thrown_bows fingers=Harmonics basses=Resting swell=0.75 volume=10.5 | crystals | highsteps | Thrown bows on harmonics
Waterfall, stopped | - | way=Tremolo strokes=9 mute=.8 swell=0.54 attack=.6 volume=-1.5 | stretched | drift | Muted trembling, two chords
Thin gold line | - | part=Violas swell=.38 attack=.8 vibrato=.2 place=.32 volume=11.5 | faintoct | highpad | High violas, softly
Everything at rest | - | attack=1.8 release=3.5 vibrato=0 breath=.1 swell=.4 mute=.5 | linger | open | Stacked fifths with nothing in them moving
Muffled angels | - | mute=.55 swell=.44 attack=.6 vibrato=.35 | muffled | hymn | A covered hymn
Light bends in water | - | fingers=Harmonics swell=.5 attack=.5 part=Second_violins release=1.4 volume=7.5 | shallows | highpad | Harmonics by the second violins
`,
  },
  {
    ...STYLES.patterns,
    rows: `
Slow machine of wood | Pulse of short bows | swell=.5 attack=.03 apart=.2 volume=2 | tight | steps | Short bows go up and down a chord
Rain counted in fours | Thrown and ringing | swell=.45 volume=-2.5 | dotted | steps | Bows let fall and rebound
Patient loom | - | way=Short_bows seats=Four_each swell=.42 mute=.35 | weave | steps | Muted short bows by a few
Steps on wet slate | - | way=Thrown_bows seats=Four_each swell=.45 volume=-4 | slap | steps | Light thrown bows, close
Four against the tide | - | way=Short_bows swell=.42 mute=.5 basses=Resting volume=3.5 | moons | weaving | Muted short bows, no basses
Cellos keep walking | - | part=Cellos way=Short_bows swell=.45 mute=.2 volume=-4 | room | lowsteps | Cellos in short even strokes
Little wheel, big wheel | - | way=Thrown_bows mute=.4 swell=.45 width=1 | phasing | weaving | Muted thrown bows all across the room
Morse for violas | - | part=Violas way=Short_bows swell=.42 seats=Four_each volume=10 | heads | repeat | Violas repeat a note and move on
Bright gravel path | - | part=Second_violins way=Thrown_bows swell=.42 mute=.25 volume=3.5 | pebble | steps | Second violins, bows skipping
Ticking orchard | - | way=Thrown_bows seats=One_each swell=.45 hand=.7 volume=2.5 | clean | weaving | One player each, thrown bows
Canon for forty | - | way=A_bow_for_each attack=.05 swell=.42 mute=.3 volume=-2.5 | answer | slowsteps | A separate bow for each slow note
Pulse beneath the ice | - | way=Short_bows mute=.8 swell=.45 | darkecho | repeat | Heavily muted repeated bows
Trains pass at night | - | part=Cellos way=Thrown_bows swell=.5 mute=.3 apart=.3 volume=0 | trail | lowsteps | Muted cellos with bouncing bows
Round for slow bows | - | way=A_bow_for_each attack=.08 swell=.42 seats=Four_each vibrato=.25 volume=-1.5 | round | slowsteps | Four to a part play a round
Bass takes small steps | - | part=Basses way=Short_bows swell=.48 mute=.2 volume=12 | reel | lowsteps | Basses in short soft bows | bass
Eight lines of ink | - | way=Short_bows swell=.4 mute=.2 apart=.7 touch=.8 volume=5.5 | ensemble | weaving | Short bows, not quite together
Falling leaves in order | - | way=Thrown_bows mute=.5 swell=.42 basses=Resting volume=8.5 | slowing | highsteps | Muted bows drop on high notes
Mending by lamplight | - | way=Short_bows seats=One_each mute=.5 swell=.42 room=.1 | silk | steps | Five muted soloists, neat and near
Second hand sweeps | - | part=First_violins way=Short_bows swell=.38 mute=.4 volume=7.5 | octhop | highsteps | Muted first violins on short bows
Gentle interference | - | way=Reads_the_line swell=.42 mute=.3 volume=3 | drift | weaving | The players choose bows for a quick figure
Footnotes | - | way=Short_bows part=Violas mute=.4 swell=.42 attack=.03 volume=4 | ripple | steps | Violas with mutes, short and even
Clouds on rails | - | way=Short_bows swell=.45 room=.4 apart=.6 touch=.3 volume=2 | grains | repeat | Soft repeated bows
Slow gears turning | - | way=A_bow_for_each attack=.1 swell=.45 vibrato=.1 volume=-1.5 | throb | slowsteps | Plain bows, one to a note
Swallows on a line | - | way=Thrown_bows part=First_violins swell=.42 mute=.3 volume=7 | stars | highsteps | First violins, bows thrown lightly
Stairs without a light | - | way=Thrown_bows seats=Four_each swell=.48 basses=An_octave_below volume=2 | booth | lowsteps | Thrown bows with a bass below
`,
  },
  {
    ...STYLES.plucked,
    rows: `
Drops from forty hands | Pizzicato | swell=.5 volume=1.5 | room | plucks | The whole section plucks a slow chord apart
Plucked at the pond | - | way=Plucked swell=.45 mute=.2 volume=8.5 | water | scatter | Soft plucks spread about
Stones across the river | - | way=Plucked seats=Four_each swell=.5 volume=4.5 | pebble | plucks | A few fingers to a part
Drip in a stone sink | - | way=Plucked seats=One_each swell=.5 volume=12 | cave | scatter | Single plucks far between
Low drops, slow rings | - | part=Basses way=Plucked swell=0.75 release=2 volume=6 | undertow | lowplucks | Basses plucked and left to ring | bass
Cello fingertips | - | part=Cellos way=Plucked swell=.5 seats=Four_each volume=9 | warm | lowplucks | Four cellos, plucked close by
Rain in a zinc pail | - | way=Plucked swell=.42 attack=.15 mute=.3 volume=12 | dotted | plucks | Rounded plucks under mutes
Garden after rain | - | way=Plucked swell=.45 basses=Resting apart=.8 volume=10.5 | stars | highplucks | High plucks that miss each other a little
Koto dream of cellos | - | part=Cellos way=Plucked swell=.55 place=.6 volume=12 | plate | plucks | Cellos plucked nearer the bridge
Beads slipping off | - | part=First_violins way=Plucked swell=0.7 seats=Four_each volume=4.5 | clean | highplucks | Violins plucked by four players
Puddle with moon | - | way=Plucked swell=.48 room=.5 release=1.5 volume=8.5 | shallows | scatter | Loose plucks in a larger hall
Slow leak | - | way=Plucked seats=One_each swell=.45 touch=.3 volume=12 | slowing | plucks | One player each, evenly soft
Fingers under wool | - | way=Plucked mute=.8 swell=.5 attack=.1 volume=5 | wool | plucks | The most covered pluck there is
Broken lute | - | part=Violas way=Plucked seats=One_each swell=.55 volume=10 | record | plucks | A single viola strummed apart
Bells of gut | - | way=Plucked swell=0.65 fingers=Harmonics seats=Four_each volume=4 | longplate | highplucks | Plucked harmonics that ring
Skipping rope at dusk | - | way=Plucked swell=.48 part=Second_violins volume=6 | warmecho | plucks | Second violins pluck in turn
Deep well, one coin | - | part=Basses way=Plucked seats=One_each swell=0.8 volume=2 | late | lowplucks | One bass, one finger | bass
Rain that forgets | - | way=Plucked swell=.45 mute=.4 apart=1 volume=9.5 | recall | scatter | Muted plucks at odd times
Night harp | - | way=Plucked swell=.5 attack=.06 width=1 volume=7 | octcanon | plucks | Broken chord across the whole stage
Dew on the wires | - | way=Plucked fingers=Harmonics basses=Resting swell=.45 volume=8.5 | glimmering | highplucks | High plucked harmonics
Seeds in a jar | - | way=Plucked seats=Four_each swell=.45 place=.7 mute=.3 volume=9.5 | tight | steps | Quick small plucks near the bridge
Under the jetty | - | part=Cellos way=Plucked swell=.5 mute=.5 attack=.12 volume=9 | under | lowplucks | Muted cellos plucked softly
Slow applause of rain | - | way=Plucked apart=1 swell=.42 hand=.9 volume=7 | grains | plucks | Every pluck is a small crowd
Clock with soft hands | - | part=Violas way=Plucked mute=.3 swell=.45 volume=10 | heads | steps | Muted violas keep time
Water finds the step | - | way=Plucked seats=Four_each swell=.5 tuning=.6 volume=5 | embers | plucks | Plucks a shade out of tune
`,
  },
  {
    ...STYLES.weather,
    rows: `
Front moving in | Tremolo fear | swell=.42 mute=.5 attack=1.4 volume=9 | overcast | storm | Muted trembling swells slowly up
Leaves turning over | - | way=Tremolo strokes=7 mute=.6 swell=0.56 attack=.8 basses=Resting volume=3 | gusts | highpad | Light tremolo without basses
Low cloud, long field | - | part=Cellos way=Tremolo strokes=5 swell=0.56 attack=1 mute=.3 volume=6.5 | bank | lowpad | Cellos tremble in low chords
Snow that will not land | - | way=Tremolo strokes=6 fingers=Harmonics swell=0.62 attack=1 volume=5.5 | mist | highpad | Slow trembling harmonics
Wind in the reeds | - | way=Tremolo part=Violas strokes=8 mute=.5 swell=0.56 attack=.9 volume=5 | sigh | open | Violas tremble under mutes
Pressure falling | Low doom | swell=.5 press=.45 attack=1.6 mute=.3 volume=12 | sinking | storm | Basses lean in as the light goes
Thunder over the ridge | - | part=Basses way=Tremolo strokes=7 swell=0.68 attack=1.2 mute=.3 volume=10 | crypt | storm | Basses tremble far down
Drizzle on canvas | - | way=Thrown_bows mute=.7 swell=.4 apart=1 volume=3.5 | rain | scatter | Muted thrown bows, no two together
Weather over water | - | attack=1.5 swell=.5 breath=1 mute=.2 release=2 volume=-1.5 | surf | cloud | A chord that comes in on waves
Fog signal, two notes | - | part=Cellos attack=.8 release=1.5 swell=.5 slide=.8 vibrato=.1 volume=2.5 | infog | lowline | Cellos slide between two low notes
Flock over stubble | - | way=Tremolo strokes=10 mute=.6 swell=0.52 seats=Four_each basses=Resting volume=3 | flock | highpad | Quick muted bows
Tar in the afternoon | - | tuning=.8 mute=.4 swell=.42 attack=.8 vibrato=.5 vibratoRate=.7 volume=4 | flange | drift | Slow wide vibrato, loose tuning
First drops | - | way=Plucked apart=1 swell=.42 hand=.9 seats=Four_each volume=10.5 | pan | scatter | Plucks begin here and there
Hour of the barometer | - | attack=2 release=3 swell=.5 mute=.4 breath=.6 volume=-4 | slowfilter | storm | A dark cluster on the way up
Slow lightning | - | way=Tremolo strokes=12 swell=0.56 mute=.7 attack=.3 release=1.5 volume=-1.5 | darkfield | drift | Fast bows held far down
Dunes at night | - | part=Cellos fingers=Harmonics way=Tremolo strokes=5 swell=0.75 attack=1 volume=12 | smear | fifth | Trembling cello harmonics
Rising damp | - | way=Tremolo strokes=4 swell=0.56 mute=.4 attack=1.2 place=.3 volume=3 | soft | cloud | Very slow turning bows
Storm in a cupboard | - | way=Tremolo strokes=11 mute=.9 swell=0.64 attack=.5 room=.1 volume=1.5 | nextdoor | storm | Furious bows under heavy mutes
Clearing from the west | Out of nowhere | swell=.55 attack=1.8 mute=.2 volume=-6 | dapple | cloud | A chord brightens as it comes
Hail on a far roof | - | way=Thrown_bows part=Second_violins mute=.6 swell=.4 apart=.9 volume=12 | copies | highsteps | Thrown bows on muted violins
Tide between the posts | - | part=Basses attack=1.2 swell=.45 breath=1 release=2 vibrato=.15 volume=12 | tide | drone | Basses breathing in and out
The grass lies down | - | way=Tremolo strokes=6.5 swell=0.54 mute=.5 attack=.9 seats=Four_each volume=3 | pendulum | open | Muted tremolo on open fifths
Long evening gale | - | way=Tremolo swell=0.59 strokes=9 mute=.5 attack=1.6 volume=3 | evening | storm | Tremolo from nothing to a dark chord
Mist burns off | - | attack=1.6 swell=.45 mute=.5 release=1.8 vibrato=.3 volume=8 | opens | drift | Covered chords
Far side of the storm | - | way=Tremolo strokes=8 swell=0.56 mute=.6 attack=.7 release=2 volume=-2.5 | hazypast | drift | Muted trembling, already leaving
`,
  },
  {
    ...STYLES.lines,
    rows: `
Song for a long field | The big tune | swell=.5 vibratoRate=.9 touch=.75 volume=-0.5 | valley | tune | The whole section sings one slow tune
What the violas knew | - | part=Violas way=Reads_the_line swell=.5 vibrato=.5 slide=.35 touch=.8 volume=6.5 | plate | mid | Violas alone read a line
Slow letter home | - | way=Reads_the_line swell=.48 seats=Four_each vibrato=.45 | room | tune | Four to a part, warmly
The higher road | - | part=First_violins way=Reads_the_line swell=.45 mute=.3 vibrato=.45 volume=5.5 vibratoRate=1.1 touch=.75 | hall | highline | First violins under light mutes
Cellos remember | - | part=Cellos way=Reads_the_line swell=.5 vibrato=.5 slide=.4 volume=6.5 | warmecho | midlow | Cellos on a long low tune
Line drawn twice | - | way=Reads_the_line swell=.45 mute=.2 vibrato=.4 volume=-1 | answer | tune | A tune with room for its answer
Five in the evening | Five soloists | way=Reads_the_line swell=.48 vibrato=.45 volume=4 | silk | tune | Five soloists, one tune
Walk by the canal | - | part=Second_violins way=Reads_the_line swell=.42 mute=.3 slide=.3 volume=7.5 | bed | mid | Second violins, softly
Basses have the tune | - | part=Basses way=Reads_the_line swell=.5 vibrato=.4 slide=.4 volume=8.5 | parlour | lowline | Eight basses sing for once | bass
Old hymn, new light | Chorale | way=Reads_the_line swell=.48 vibrato=.3 | glow | hymn | A hymn read by a small section
Thread through snow | - | part=First_violins way=Reads_the_line seats=One_each swell=.45 mute=.5 volume=12 | halftime | highline | One muted violin
A name called once | - | way=Reads_the_line swell=.5 vibrato=.55 slide=.5 mute=.2 volume=-1.5 vibratoRate=1.1 | farstar | mid | Everybody slides into a short phrase
Slow boat, no hurry | - | way=Reads_the_line swell=.45 attack=.2 breath=.8 vibrato=.4 volume=4 | seaswell | tune | Soft bows on a tune that rocks
Muted farewell | - | way=Reads_the_line mute=.7 swell=.5 vibrato=.45 vibratoRate=.85 volume=-4.5 | longtails | tune | Mutes on, every note joined
One voice from many | - | part=Violas seats=One_each way=Reads_the_line swell=.48 vibrato=.5 hand=.6 volume=-11 | drawn | midlow | One viola, plainly
The tune comes back | - | way=Reads_the_line swell=.45 mute=.3 seats=Four_each | recall | mid | A small group and a short phrase
Under the big sky | - | part=Cellos seats=Four_each way=Reads_the_line swell=.6 hand=.6 vibrato=.4 vibratoRate=.9 volume=6.5 | outdoors | midlow | Four cellos sing
Half remembered air | - | way=Reads_the_line swell=.44 vibrato=.35 mute=.4 slide=.4 volume=3.5 | mirror | tune | A covered tune
Wide hand, old song | - | part=First_violins swell=.42 vibrato=.8 vibratoRate=1.2 slide=.7 mute=.25 volume=3.5 | tight | mid | Wide quick vibrato and long slides
Straight and simple | - | part=Violas vibrato=0 slide=0 swell=.45 way=Reads_the_line volume=3.5 | chamber | mid | No vibrato and no slides
River in no hurry | - | part=Cellos way=Reads_the_line swell=.45 mute=.4 vibratoRate=.75 vibrato=.55 volume=5.5 | trail | midlow | Muted cellos with a slow hand
Someone hums above | - | part=First_violins way=Reads_the_line mute=.6 swell=.42 place=.3 volume=7.5 | ooh | highline | Violins as round as a voice
Two lines and a lake | - | way=Reads_the_line swell=.45 vibrato=.4 basses=Resting volume=1.5 | octcanon | tune | Upper strings on a tune
Slow handwriting | - | part=Violas way=A_bow_for_each attack=.1 swell=.45 vibrato=.4 vibratoRate=.8 volume=-2.5 | reel | mid | Violas with a fresh bow for each note
Home before dark | - | way=Reads_the_line swell=.5 vibrato=.5 touch=.8 slide=.3 volume=1.5 | summer | tune | A tune that leans on its high notes
`,
  },
]

export const SET: InstrumentSet = {
  device: 'string-section',
  names: {
    part: ['Everybody', 'First violins', 'Second violins', 'Violas', 'Cellos', 'Basses'],
    way: [
      'Long and joined',
      'A bow for each',
      'Short bows',
      'Thrown bows',
      'Tremolo',
      'Plucked',
      'Reads the line',
    ],
    fingers: ['Pressed', 'Harmonics'],
    basses: ['As written', 'An octave below', 'Resting'],
    seats: ['One each', 'Four each', 'Eight each'],
  },
  chains: chainsOf(directions),
  // prettier-ignore
  phrases: {
    // Held: a wide chord that gathers, two chords with shared notes, bare fifths.
    cloud: tune(1, [[0, 5.6, 41, .6], [.2, 5.4, 48, .55], [.5, 5.1, 57, .6], [.8, 4.8, 60, .6], [1.1, 4.5, 64, .62], [2.6, 3, 67, .66]]),
    drift: tune(1, [[0, 2.9, 45, .6], [0, 2.9, 52, .55], [.1, 5.7, 60, .6], [.15, 2.75, 64, .62], [2.8, 3, 41, .62], [2.85, 2.95, 53, .55], [2.8, 3, 57, .6], [2.9, 2.9, 67, .64]]),
    open: tune(1, [[0, 5.7, 36, .6], [.3, 5.4, 43, .58], [.7, 5, 50, .6], [1.2, 4.5, 57, .6], [1.8, 3.9, 64, .64]]),
    lowpad: tune(1, [[0, 2.9, 43, .6], [0, 2.9, 50, .56], [.1, 2.8, 59, .6], [2.8, 3, 41, .62], [2.8, 3, 48, .56], [2.9, 2.9, 57, .62]]),
    highpad: tune(1, [[0, 5.6, 64, .56], [.4, 5.2, 71, .58], [.9, 4.7, 72, .54], [1.5, 4.1, 79, .56]]),
    drone: tune(1, [[0, 5.8, 38, .64], [.6, 5.2, 45, .6], [2.6, 3.2, 50, .58]]),
    fifth: tune(1, [[0, 5.8, 50, .62], [.5, 5.3, 57, .6], [2.8, 3, 62, .56]]),
    storm: tune(1, [[0, 5.8, 40, .66], [.5, 5.3, 47, .62], [1.4, 4.4, 52, .62], [2.4, 3.4, 53, .6], [3.2, 2.6, 59, .64]]),
    // Moving: a hymn in four parts, tunes high, in the middle and low.
    hymn: tune(.8, [[0, 1.95, 48, .6], [0, 1.95, 55, .55], [0, 1.95, 64, .58], [0, 1.95, 72, .64], [1.9, 1.95, 45, .6], [1.9, 1.95, 52, .55], [1.9, 1.95, 64, .58], [1.9, 1.95, 72, .62], [3.8, 1.95, 41, .62], [3.8, 1.95, 53, .55], [3.8, 1.95, 60, .58], [3.8, 1.95, 69, .64], [5.7, 1.8, 43, .6], [5.7, 1.8, 50, .55], [5.7, 1.8, 59, .58], [5.7, 1.8, 67, .6]]),
    tune: tune(.6, [[0, 4.9, 41, .46], [0, 4.9, 48, .44], [0, 1.6, 64, .6], [1.5, .6, 67, .64], [2, 2.6, 69, .7], [4.5, .6, 67, .62], [4.8, 5, 45, .48], [4.8, 5, 52, .44], [5, 1.6, 64, .64], [6.5, .6, 62, .58], [7, 2.8, 60, .62]]),
    mid: tune(.6, [[0, 1.6, 57, .58], [1.5, .6, 60, .62], [2, 2.1, 64, .7], [4, 1.1, 62, .62], [5, 1.6, 59, .6], [6.5, .6, 60, .58], [7, 2.8, 57, .6]]),
    midlow: tune(.65, [[0, 2.1, 48, .6], [2, 1.1, 52, .64], [3, 2.1, 55, .7], [5, 1.1, 53, .62], [6, 1.1, 50, .6], [7, 2.2, 48, .6]]),
    lowline: tune(.7, [[0, 2.1, 36, .62], [2, 1.1, 40, .62], [3, 2.1, 43, .68], [5, 1.1, 41, .62], [6, 2.3, 38, .62]]),
    highline: tune(.65, [[0, 2.1, 76, .56], [2, 1.1, 79, .6], [3, 2.6, 81, .64], [5.5, .6, 79, .56], [6, 1.1, 74, .56], [7, 2.2, 76, .56]]),
    // Counted: quick broken chords, slower ones, one note repeated.
    steps: tune(.27, [[0, .9, 45, .64], [1, .9, 52, .54], [2, .9, 57, .58], [3, .9, 60, .56], [4, .9, 64, .64], [5, .9, 60, .52], [6, .9, 57, .56], [7, .9, 52, .52], [8, .9, 41, .66], [9, .9, 48, .54], [10, .9, 57, .58], [11, .9, 60, .56], [12, .9, 67, .66], [13, .9, 60, .52], [14, .9, 57, .56], [15, .9, 48, .5], [16, .9, 45, .62]]),
    weaving: tune(.27, [[0, .9, 48, .62], [0, .9, 64, .6], [1.5, .9, 55, .52], [2, .9, 67, .56], [3, .9, 60, .56], [4, .9, 62, .6], [4.5, .9, 48, .54], [6, .9, 64, .6], [6, .9, 55, .52], [8, .9, 45, .64], [8, .9, 60, .58], [9.5, .9, 52, .52], [10, .9, 64, .58], [11, .9, 57, .54], [12, .9, 71, .62], [12.5, .9, 45, .54], [14, .9, 67, .56], [14, .9, 52, .5], [16, .9, 60, .58]]),
    slowsteps: tune(.45, [[0, 1, 48, .62], [1, 1, 55, .56], [2, 1, 60, .6], [3, 1, 64, .64], [4, 1, 62, .58], [5, 1, 55, .54], [6, 1, 45, .62], [7, 1, 52, .56], [8, 1, 60, .6], [9, 1, 67, .66], [10, 1.6, 64, .58]]),
    repeat: tune(.29, [[0, .85, 57, .66], [1, .85, 57, .5], [2, .85, 57, .56], [3, .85, 57, .5], [4, .85, 60, .66], [5, .85, 60, .5], [6, .85, 60, .56], [7, .85, 60, .5], [8, .85, 59, .66], [9, .85, 59, .5], [10, .85, 59, .56], [11, .85, 55, .52], [12, .85, 57, .64], [13, .85, 57, .48], [14, .85, 57, .54]]),
    lowsteps: tune(.32, [[0, .9, 36, .66], [1.5, .9, 43, .56], [3, .9, 48, .6], [4, .9, 45, .56], [6, .9, 41, .66], [7.5, .9, 48, .56], [9, .9, 52, .6], [10, .9, 48, .54], [12, .9, 43, .62]]),
    highsteps: tune(.3, [[0, .85, 72, .6], [1, .85, 76, .54], [2, .85, 79, .6], [3.5, .85, 74, .52], [5, .85, 71, .58], [6, .85, 76, .56], [8, .85, 69, .6], [9, .85, 72, .54], [10, .85, 76, .6], [11.5, .85, 79, .54], [13, .85, 74, .54]]),
    // Plucked: a chord taken apart, drops, deep ones, small ones.
    plucks: tune(.4, [[0, 2, 45, .7], [.5, 2, 52, .6], [1, 2, 57, .64], [1.5, 2, 60, .62], [2, 2, 64, .7], [3.5, 2, 67, .6], [5, 2, 41, .7], [5.5, 2, 48, .6], [6, 2, 57, .62], [6.5, 2, 60, .6], [7, 2, 69, .7], [8.5, 2, 64, .58], [10, 2, 60, .56]]),
    scatter: tune(.4, [[0, 1.6, 60, .62], [1.8, 1.6, 67, .54], [2.6, 1.6, 50, .62], [4.3, 1.6, 71, .56], [5, 1.6, 57, .58], [7.1, 1.6, 64, .6], [7.8, 1.6, 48, .62], [9.6, 1.6, 74, .54], [11, 1.6, 62, .56]]),
    lowplucks: tune(.5, [[0, 2.5, 36, .72], [2, 2, 43, .62], [3, 2, 48, .64], [5, 2.5, 41, .7], [7, 2, 48, .6], [8, 2, 52, .62], [10, 2, 43, .62]]),
    highplucks: tune(.36, [[0, 1.8, 64, .64], [1, 1.8, 67, .58], [2, 1.8, 72, .66], [4, 1.8, 76, .6], [5, 1.8, 71, .58], [7, 1.8, 74, .62], [8, 1.8, 67, .56], [10, 1.8, 72, .6], [12, 1.8, 64, .56]]),
  },
  directions,
}
