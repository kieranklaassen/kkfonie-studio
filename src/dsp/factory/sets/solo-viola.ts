import { tune } from '../presets/one-player'
import { type InstrumentSet, type SetDirection } from './set'
import { chainsOf, PLAYER, STYLES, WOOD } from './strings'

// The ambient set of the solo viola: ten styles, twenty-five of each. The
// viola is the voice in the middle, so its rows are written for the C and G
// strings and for tunes that stay under a singer's highest note. It takes a
// mute better than the violin does, and long rooms worse, since its low
// strings fill them.

const directions: readonly SetDirection[] = [
  {
    ...STYLES.clouds,
    rows: `
Viola under low cloud | - | attack=.9 release=1.6 mute=0.2 vibrato=.25 speed=0.4 hand=0.08 volume=-6.5 | soft | double | Two middle strings, drawn slowly
Grey felt sky | Veiled C string | attack=.8 release=1.6 vibratoDelay=0.7 hand=0.12 | undertow | lowdouble | The C string behind a veil
Husk of a chord | - | wood=Dark mute=0.35 attack=.9 release=2 sympathy=0.6 hand=0.1 volume=-11 | hanging | double | A dark viola with a mute
Slow yeast | - | attack=.8 mute=0.1 vibrato=.3 speed=0.36 hand=0.14 volume=-2.5 swell=.7 | mist | long | One note that rises like dough
Lambswool viola | - | mute=0.5 rosin=.05 attack=.7 release=1.4 vibratoDelay=0.9 hand=0.09 body=1 volume=-11.5 | wool | lowdouble | Softest bow, heaviest mute
From D to E and back | - | leftHand=Clean_slurs attack=.5 mute=0.15 vibrato=.2 hand=0.08 volume=-7.5 | smear | sway | A step up, a step home
Cloud base | - | string=C_string attack=.9 vibrato=.15 mute=0.1 speed=0.44 hand=0.12 volume=-6.5 | lowgrains | lowdouble | The lowest string alone
Standing in soft light | Plain and old | attack=.8 release=1.6 vibratoDelay=0.5 sympathy=0.7 hand=0.1 mute=0.3 place=.28 rosin=.08 volume=-9 | heldstrings | double | An old plain tone
Pale tea sky | - | wood=Clear mute=0.35 attack=.7 vibrato=.3 hand=0.14 volume=-8 | climbing | long | A clear viola, covered
Slack rope of cloud | - | slide=.7 attack=.5 mute=0.2 vibrato=.35 speed=0.4 hand=0.09 volume=-8 | drift | sway | Slow slides between neighbours
All the greys | - | attack=1.1 release=2.2 mute=0.25 vibrato=.2 body=1 vibratoDelay=0.7 hand=0.08 volume=-14 | glow | double | Mostly wood and air
Undecided weather | - | attack=.6 vibrato=.45 vibratoRate=3.8 mute=0.2 hand=0.12 volume=-8 | slowhalo | long | A note with a slow wide roll
Breathing with the dog | Lullaby with a mute | attack=.6 swell=.8 speed=0.36 sympathy=0.6 hand=0.1 volume=-8 | breathing | sway | In and out under a mute
Big quiet barn | - | attack=.7 mute=0.2 release=1.8 string=G_string vibratoDelay=0.9 hand=0.14 volume=-8 | space | long | The G string in no hurry
Middle of the duvet | - | mute=0.4 body=1 attack=.6 vibrato=.25 hand=0.09 volume=-14 | bed | double | Two muted strings and a warm body
Lost in the upper field | - | string=A_string mute=0.25 attack=.8 vibrato=.3 speed=0.44 hand=0.08 volume=-8 | muffled | highlong | The top string kept soft
Low stratus | - | string=C_string wood=Dark attack=1 vibratoDelay=0.5 hand=0.12 body=1 press=.55 speed=.35 mute=0.2 | dissolve | lowdouble | Dark C string from nothing
Viola through cotton | Breath on the board | press=.45 mute=0.3 attack=.6 sympathy=0.7 hand=0.1 volume=-16 | slowfilter | sway | Round tone, far away
Two clouds touch | - | attack=.5 mute=0.2 vibrato=.3 leftHand=Fresh_bow speed=0.4 hand=0.14 volume=-7 | common | sway | Fresh bows, one into the next
No edge to it | - | attack=1.4 release=2.6 swell=.1 vibrato=.1 mute=0.2 vibratoDelay=0.7 hand=0.09 volume=-11.5 | sines | double | Level and nearly still
Milk skin | - | rosin=0 mute=0.35 attack=.7 vibrato=.2 hand=0.08 volume=-10 | water | lowdouble | No rosin, no grain
Slow tilt, G to A | - | vibrato=.35 attack=.4 mute=0.2 release=1.4 speed=0.36 hand=0.12 volume=-8 | halftime | sway | Leans from one note to the next
Woodsmoke at height | Autumn song | attack=.7 mute=0.2 release=1.6 vibratoDelay=0.9 sympathy=0.6 hand=0.1 volume=-8.5 | winter | long | Autumn colours, one long note
Under the quilt of it | - | mute=0.35 attack=.8 string=D_string hand=0.14 volume=-3.5 | ooh | long | The D string beneath a cover
What fog weighs | - | attack=1 mute=0.25 press=.52 vibrato=.15 release=2 speed=0.44 hand=0.09 volume=-11.5 | subs | lowdouble | Two low strings with a floor added
`,
  },
  {
    ...STYLES.drones,
    rows: `
Open C, open G | Open drone | attack=.5 rosin=.15 wolf=0.05 hand=0.08 volume=-7.5 | room | openlow | The two lowest strings, open
Mill pond hum | Open drone | mute=0.35 attack=.6 speed=0.42 hand=0.12 press=.45 body=1 volume=-12.5 | reel | openlow | A muted open fifth
Dark C, dark barn | - | string=C_string wood=Dark vibrato=0 attack=.5 rosin=.2 sympathy=0.7 hand=0.1 volume=-3 | valve | cdrone | The open C on a dark viola
Four hundred slow bows | - | leftHand=Fresh_bow speed=.35 attack=.12 vibrato=0 mute=0.2 hand=0.14 volume=-7 | darkecho | cdrone | One bow after another on C
Threshold tone | Plain and old | attack=.6 string=G_string hand=0.09 mute=0.35 place=.28 rosin=.05 volume=-5.5 | hall | long | One plain note in a doorway
Low C next door | - | mute=0.5 vibrato=0 attack=.6 string=C_string speed=0.38 wolf=0.3 hand=0.08 volume=-8 | nextdoor | cdrone | A low hum under a mute
The bowl keeps ringing | - | sympathy=1 release=3 attack=.2 vibrato=0 hand=0.12 volume=-13 | ringing | cdrone | A low C with the others awake
Moss on the open fifth | - | rosin=.35 mute=0.35 press=.52 vibrato=0 attack=.5 hand=0.1 volume=-7.5 | blanket | openlow | A little grain under a mute
Two strings, one roof | Between two others | attack=.6 mute=0.2 hand=0.14 volume=-5 | chamber | openlow | An inner part that never moves
Slow wheel in C | Open drone | swell=.8 mute=0.2 attack=.5 speed=0.42 hand=0.09 volume=-9 | chorale | openlow | The fifth swells and sinks
Dim kitchen light | - | speed=.3 swell=0 mute=0.35 vibrato=0 attack=.6 sympathy=0.7 wolf=0.05 hand=0.08 volume=-4 | throb | openlow | The bow crawls
Seam in the rock | - | string=C_string press=.58 attack=.4 mute=0.2 vibrato=.05 hand=0.12 volume=-8 | cave | cdrone | Weight on the lowest string
Octave with a shadow | - | attack=.6 mute=0.2 vibrato=.1 hand=0.1 volume=-12.5 | drawn | octave | An octave across the strings
Heron, standing | - | vibrato=0 swell=0 hand=.05 attack=.9 mute=0.25 speed=0.38 volume=-5.5 press=.45 | thinhalo | openlow | Nothing moves at all
A hymn's last bar | - | attack=.4 release=2.5 mute=0.2 vibrato=.2 sympathy=0.8 hand=0.09 | longplate | lowdouble | The end of a hymn, held
Old pipe, low water | - | string=G_string vibrato=0 mute=0.3 swell=.7 attack=.6 wolf=0.3 hand=0.08 volume=-7.5 | tides | long | The G string breathes
Moor at the back door | Open drone | wood=Dark mute=0.2 hand=0.12 volume=-8.5 | outdoors | openlow | A dark open fifth
Wolf in the F | - | wolf=.75 vibrato=0 attack=.4 press=.5 mute=0.15 speed=0.42 hand=0.1 | parlour | wolfnote | The note where the wood gives way
Loom weight | - | string=C_string attack=.3 mute=0.3 vibrato=0 body=1 sympathy=0.7 hand=0.14 | moons | cdrone | A heavy low C
Reed bed viola | - | place=.5 mute=0.35 vibrato=0 attack=.5 press=.5 hand=0.09 volume=-6.5 | choir | openlow | Nearer the bridge, with a mute
Under the bridge | Veiled C string | vibrato=0 attack=.6 wolf=0.05 hand=0.08 volume=-9.5 | under | cdrone | The veiled C string, straight
Slow pulse, warm wood | - | wood=Warm mute=0.25 attack=.4 vibrato=.1 speed=0.38 hand=0.12 volume=-3 | amptrem | openlow | A warm viola on two strings
Tide mark | - | attack=1 swell=.9 mute=0.2 vibrato=.1 release=1.6 sympathy=0.8 hand=0.1 volume=-11 | tide | lowdouble | Two strings that come and go
One long afternoon | - | attack=.8 vibrato=.15 vibratoRate=3.6 mute=0.2 hand=0.14 volume=-7 | hanging | openlow | A fifth with a very slow roll
Barely tuned to dusk | - | hand=.2 vibrato=.05 mute=0.3 attack=.6 volume=-8 | lowgrains | octave | An octave not quite pure
`,
  },
  {
    ...STYLES.tape,
    rows: `
Viola on brown tape | Slow solo | mute=0.1 vibrato=.45 vibratoRate=6.2 hand=0.08 | reel | tune | A slow tune in the middle
Shellac autumn | Autumn song | vibrato=.55 slide=.6 touch=0.5 hand=0.12 volume=-15.5 | shellac | tune | An autumn song from long ago
Reel marked maybe | - | attack=.3 vibrato=.35 place=.24 hand=0.1 volume=-12.5 string=C_string press=.55 mute=.35 | cassette | lowtune | A tune somebody tried once
Four tracks, one player | - | vibrato=.4 mute=0.1 slide=.4 vibratoRate=5.2 hand=0.14 volume=-12 | fourtrack | lowtune | A low song with slides
Wireless at breakfast | - | wood=Clear vibrato=.5 slide=.45 mute=0.1 hand=0.09 volume=-13 | radio | tune | A clear viola
Worn elbow of a coat | - | mute=0.35 attack=.3 vibrato=.3 touch=0.85 hand=0.08 volume=-12 | thinreel | sway | Two muted notes
Second hand waltz | Autumn song | mute=0.15 vibratoRate=6.5 hand=0.12 volume=-14.5 | record | waltz | A slow waltz
Heatwave cassette | - | attack=.3 mute=0.2 vibrato=.3 place=0.44 hand=0.1 body=.6 wood=Clear press=.45 volume=-10.5 | sunburnt | double | Two warm strings
Ferry, last summer | - | slide=.65 vibrato=.45 mute=0.15 hand=0.14 volume=-13.5 | seasick | waltz | A waltz that slides
Blanket over the piano | Lullaby with a mute | vibrato=.4 vibratoRate=6.2 touch=0.5 hand=0.09 volume=-15.5 | blanket | lowtune | A lullaby
Ghost of a G | - | string=G_string mute=0.15 attack=.2 hand=0.08 volume=-8.5 | afterimage | sway | Two notes on the G string
The tape forgets first | - | mute=0.15 attack=.25 release=1.2 vibrato=.3 hand=0.12 volume=-11.5 | copies | lowtune | A low tune that wears away
In a coat pocket | - | mute=0.35 vibrato=.35 attack=.15 vibratoRate=5.2 place=0.34 hand=0.1 volume=-12.5 | pillow | tune | A small covered tune
Twins, badly synced | - | vibrato=.35 attack=.3 mute=0.15 touch=0.85 hand=0.14 volume=-9 | twotapes | tune | A plain tune
Eight bit autumn | - | leftHand=Fresh_bow attack=.12 mute=0.15 vibrato=.3 hand=0.09 volume=-10.5 | sampler | lowtune | A bow for each low note
Round and round the G | - | string=G_string attack=.3 mute=0.1 release=.9 vibratoRate=6.5 hand=0.08 volume=-11.5 | loopfade | sway | Two notes that come round
Strummed, then lost | Round under a finger | mute=0.15 hand=0.12 volume=-12 | fourtrack | plucks | Rounded plucks
Seawater in the deck | - | attack=.6 mute=0.2 vibrato=.2 touch=0.5 place=0.44 hand=0.1 volume=-12 | trace | double | Two veiled strings
Waiting room, 1950s | - | vibrato=.6 vibratoRate=6 slide=.5 mute=0.1 hand=0.14 volume=-10.5 | platform | waltz | Quick vibrato, slow waltz
Low road on rust | Veiled C string | attack=.12 slide=.4 hand=0.09 volume=-11.5 | combo | lowtune | The C string tells it
Belt slips at dusk | - | mute=.35 vibrato=.4 attack=.2 hand=0.08 volume=-12.5 | sway | waltz | A waltz with a mute
Cracked varnish | - | rosin=.3 mute=0.2 vibrato=.35 slide=.4 vibratoRate=5.2 touch=0.85 hand=0.12 volume=-12 | lastcopy | tune | A little grain in every bow
Singer upstairs | - | vibrato=.5 slide=.55 mute=0.15 wood=Warm place=0.34 hand=0.1 volume=-8 | downhall | tune | A warm viola like a voice
Clipped by the door | Dry short bows | mute=0.2 hand=0.14 volume=-9.5 place=.32 rosin=.12 | slap | arps | Short dry bows
Sound of a slide show | - | wood=Dark mute=0.15 vibrato=.45 vibratoRate=6.5 hand=0.09 volume=-9 | record | highsong | A dark viola up high
`,
  },
  {
    ...STYLES.rooms,
    rows: `
Viola on the landing | Lullaby with a mute | room=.12 touch=0.5 hand=0.08 | silk | lowtune | A muted lullaby close by
One lamp, one C string | Veiled C string | room=.1 attack=.2 place=0.33 hand=0.12 volume=-9.5 | bare | lowdouble | The veiled C string, near
Asked to play quietly | - | mute=.6 room=.12 vibrato=.35 vibratoDelay=0.4 hand=0.1 volume=-15.5 place=.42 | warm | tune | A tune kept small
Slow stairs up | - | mute=0.25 attack=.15 room=.15 vibrato=.3 touch=0.45 hand=0.14 volume=-11 | chamber | arpslow | Slow notes one by one
Talks to the plants | - | slide=.45 vibrato=.35 room=.1 mute=.4 place=.5 hand=0.09 volume=-11 | wood | lowtune | A low voice with slides
Cardigan | - | mute=0.4 wood=Warm room=.12 vibrato=.3 hand=0.08 volume=-12 | parlour | waltz | A warm muted waltz
Alto at arm's length | - | mute=0.3 room=.1 attack=.2 vibrato=.3 touch=0.55 hand=0.12 | mike | sway | Two notes at arm's length
Rain keeps us in | Autumn song | mute=0.25 room=.15 place=0.33 vibratoDelay=0.6 hand=0.1 volume=-12 | tight | waltz | A waltz for an afternoon indoors
Wall between beds | - | mute=0.3 vibrato=.35 room=.2 hand=0.14 volume=-10.5 | nextdoor | lowtune | Someone else is still awake
Doorstep at midnight | - | string=G_string mute=0.2 vibrato=.35 room=.15 touch=0.5 hand=0.09 | ambience | lowtune | The G string, plainly
Finger, thumb, quiet | Round under a finger | mute=0.2 room=.1 place=0.36 hand=0.08 volume=-12 | booth | plucks | A few round plucks
Warm side of the glass | - | body=1 mute=0.3 vibrato=.3 room=.12 hand=0.12 wood=Dark string=D_string press=.58 volume=-7 | valve | double | Two strings and a warm body
Read twice, put away | Plain and old | room=.12 touch=0.45 vibratoDelay=0.4 hand=0.1 mute=0.3 place=.3 rosin=.1 volume=-11.5 | bare | tune | A plain tune without vibrato
Low chair | - | string=C_string mute=0.3 vibrato=.3 room=.1 place=0.33 hand=0.14 volume=-10.5 | shade | lowtune | A low tune on the C string
One D before breakfast | - | attack=.35 mute=0.35 room=.12 vibrato=.25 hand=0.09 | room | long | One covered note
Folded letters | - | leftHand=Fresh_bow mute=0.3 attack=.12 room=.12 touch=0.55 hand=0.08 volume=-19.5 | drawn | tune | A bow for every note
Slower than the clock | - | vibratoDelay=.8 mute=0.25 attack=.25 room=.15 place=0.36 hand=0.12 string=G_string wood=Dark body=1 volume=-14.5 | thick | sway | Late vibrato, slow bows
Viola by the grate | - | wood=Dark mute=0.35 room=.12 vibrato=.3 vibratoDelay=0.6 hand=0.1 volume=-10.5 | combo | lowtune | A dark muted viola
Empty chair, second desk | Between two others | mute=0.2 room=.1 touch=0.5 hand=0.14 volume=-9 | bare | inner | An inner part with no outer ones
Practice, not to wake | - | mute=0.5 rosin=.05 room=.1 vibrato=.25 place=0.33 hand=0.09 volume=-10.5 | booth | tune | Under the heaviest mute
Sighs, then sits down | - | swell=.95 release=.7 mute=0.25 room=.15 hand=0.08 | warmth | sway | Each bow a sigh
Fingertips on the table | - | stroke=Plucked mute=0.35 room=.1 release=.7 attack=.06 touch=0.45 volume=-13 | warm | lowplucks | Low plucks under a mute
Two rooms, one door open | - | mute=0.25 vibrato=.35 room=.2 string=D_string place=0.36 vibratoDelay=0.4 hand=0.1 volume=-5.5 | doubled | lowtune | The D string, unhurried
Candle end | - | attack=.4 release=1.4 mute=0.35 vibrato=.2 room=.15 hand=0.14 volume=-10 | silk | double | Two strings burning low
Counting breaths | - | mute=0.3 leftHand=Clean_slurs vibrato=.15 room=.12 touch=0.55 hand=0.09 press=.45 | ensemble | arpslow | Slow slurs across the strings
`,
  },
  {
    ...STYLES.halls,
    rows: `
Viola in the choir stall | Slow solo | place=0.35 hand=0.08 | nave | tune | A slow tune from the side
Waltz over the bay | Autumn song | mute=0.1 vibratoRate=5.2 hand=0.12 volume=-14.5 | shore | waltz | A slow waltz
Last one in the hall | Slow solo | mute=0.1 attack=.2 sympathy=0.65 hand=0.1 volume=-10 | hall | lowtune | A low tune to empty chairs
On the turning stairs | - | mute=0.1 vibrato=.3 rosin=.2 hand=0.14 | stairs | lowtune | A low tune
Viola in the wings | - | mute=.35 vibrato=.35 attack=.2 place=0.42 hand=0.09 volume=-10 | backrow | tune | A covered tune
Alto on the far slope | - | vibrato=.35 mute=0.1 vibratoRate=4.8 hand=0.08 volume=-11.5 | valley | tune | A tune
Dark wood, dark hall | - | wood=Dark string=C_string vibrato=.3 sympathy=0.25 hand=0.12 volume=-11 | darkhall | lowtune | A dark C string
Slow answer from stone | - | mute=0.1 attack=.2 release=.5 hand=0.1 | late | sway | Two notes with gaps
Evensong, no singers | Plain and old | hand=0.14 mute=0.2 place=.3 rosin=.1 volume=-10 | darkplate | tune | A plain inner voice
Room fills like a jug | - | attack=.3 release=.5 mute=0.1 vibratoRate=5.2 hand=0.09 | bloom | sway | Two low notes
Rim of the quarry | - | leftHand=Harmonics attack=.3 sympathy=0.65 hand=0.08 volume=-2.5 | clean | harm | Pale harmonics
Stone barn, cold bow | - | vibrato=.08 mute=0.1 attack=.2 hand=0.12 volume=-13 | farechoes | lowtune | Cold plain bows
Springs behind the organ | - | mute=0.1 slide=.4 vibrato=.4 place=0.42 hand=0.1 volume=-13 | spring | waltz | A waltz
Mouth of the tunnel | - | string=C_string mute=0.1 swell=.7 vibratoRate=4.8 hand=0.14 volume=-11.5 | cave | lowtune | Low swelling bows
Down in the stalls | - | mute=0.1 vibrato=.4 sympathy=0.25 hand=0.09 volume=-7 | plate | highsong | A high tune, for a viola
The room leans in | - | attack=.7 release=.6 mute=0.1 hand=0.08 | rising | double | Two strings at a time
Crypt viola | - | string=C_string attack=.3 mute=0.1 vibrato=.2 place=0.35 hand=0.12 volume=-10 | crypt | lowdouble | Two strings, very low
Nobody in the loft | - | leftHand=Clean_slurs mute=0.1 vibrato=.25 vibratoRate=5.2 hand=0.1 volume=-11 | ooh | lowtune | Plain slurs
Across a wet field | - | mute=0.1 vibrato=.35 wood=Warm sympathy=0.65 hand=0.14 volume=-10 | outdoors | tune | A warm viola
Long slow plate of D | - | string=D_string mute=0.15 vibrato=.35 hand=0.09 volume=-7 | longplate | sway | The D string rocks
Shipping forecast | - | mute=0.1 vibrato=.3 attack=.3 place=0.42 hand=0.08 volume=-10 | infog | waltz | A waltz for small boats
Goodbye takes a while | - | mute=0.15 attack=.3 release=2.5 vibrato=.3 vibratoRate=4.8 hand=0.12 volume=-9 | longtails | sway | Two notes let go late
Someone answers in A | - | string=A_string mute=0.15 vibrato=.35 sympathy=0.25 hand=0.1 volume=-6.5 | farstar | sway | Two notes on the top string
Lungs of the building | - | attack=.5 mute=0.15 vibrato=.2 hand=0.14 volume=-7.5 | tides | lowdouble | Two low strings
The dark comes after | - | attack=.3 mute=.35 release=.8 vibrato=.25 place=0.35 hand=0.09 volume=-8 | darkswell | long | One covered note
`,
  },
  {
    ...STYLES.frozen,
    rows: `
Pale whistle, low sun | Pale harmonics | attack=.4 release=1.5 speed=0.45 hand=0.08 volume=-3.5 | glimmering | harm | Fingers barely on the string
Frost on a low string | - | leftHand=Harmonics string=C_string attack=.6 release=2 hand=0.12 volume=-5.5 | winter | harm | Harmonics on the C string
Ice under the C | - | string=C_string mute=0.4 attack=.9 vibrato=.05 sympathy=0.75 hand=0.1 volume=-14 | darkwater | lowdouble | Low strings, covered
Polar afternoon | - | mute=0.35 attack=1 vibrato=.1 release=2 hand=0.14 volume=-12 | thinhalo | double | Two strings hardly moving
Clear as cold tea | - | leftHand=Harmonics wood=Clear attack=.5 speed=0.55 hand=0.09 volume=-3.5 | halo | harm | Clear pale harmonics
Slow comet | - | leftHand=Harmonics attack=.7 release=2.4 mute=0.15 hand=0.08 volume=-9.5 | sines | harmtwo | Two soft harmonics
First skin of ice | - | mute=0.4 attack=1.1 vibrato=.1 string=A_string sympathy=0.6 hand=0.12 volume=-3 | octhalo | highlong | A covered high note
Winter without wind | - | mute=0.3 swell=0 vibrato=0 attack=1 hand=0.1 volume=-7 | frozen | double | A flat calm on two strings
Wax and glass | - | rosin=0 mute=0.35 attack=.8 vibrato=.15 speed=0.45 hand=0.14 volume=-10.5 | climbing | sway | Smooth bows, slow steps
Dark D on snow | - | wood=Dark mute=0.35 attack=.8 vibrato=.15 hand=0.09 volume=-7.5 | dissolve | long | A dark covered note
Antler | - | leftHand=Harmonics string=G_string attack=.35 sympathy=0.75 hand=0.08 volume=-8 | farshimmer | harmtwo | Harmonics on the G string
Breath on a cold lens | - | mute=0.4 attack=.6 swell=.8 vibrato=.1 hand=0.12 | onwater | sway | Small covered swells
Ice floe, turning | - | slide=1 vibrato=0 mute=0.3 attack=.5 speed=0.55 hand=0.1 volume=-10 | frost | sway | Long straight slides
Moon, a sliver of it | Broken glass | mute=0.4 attack=.6 press=.5 hand=0.14 | shifting | long | Glass from near the bridge, muted
Fifth from the north | - | leftHand=Harmonics attack=.6 string=D_string sympathy=0.6 hand=0.09 | fifths | harmtwo | Harmonics on the D string
Low aurora | - | mute=0.3 attack=.9 vibrato=.3 vibratoRate=3.5 hand=0.08 | loft | double | A slow roll on two strings
Trembling star | - | stroke=Tremolo strokeRate=5.5 leftHand=Harmonics attack=.7 speed=0.45 hand=0.12 volume=-0.5 | crystals | harm | Slow trembling harmonics
Two calls over snow | - | leftHand=Harmonics attack=.4 release=1.2 mute=0.2 hand=0.1 volume=-11 | mirror | harmtwo | Two calls in harmonics
Below zero, holding | - | attack=1.4 release=2.8 mute=0.3 vibrato=.05 sympathy=0.75 hand=0.14 | stretched | lowdouble | Two low strings, slowly there
Plucked icicle | - | stroke=Plucked leftHand=Harmonics release=2.5 volume=-11 | glow | harmplucks | Plucked harmonics
Candle in an ice hotel | - | mute=0.35 attack=.8 vibrato=.25 body=1 speed=0.55 hand=0.08 volume=-14.5 | faintoct | double | Warm wood in the cold
Sleeping glacier | - | string=C_string attack=1.2 mute=0.35 vibrato=0 release=2.4 hand=0.12 volume=-10.5 | linger | lowdouble | The lowest strings
Far bell under snow | - | leftHand=Harmonics attack=.15 release=3 sympathy=1 hand=0.1 volume=-9 | ringing | harmtwo | Harmonics that ring on
Opal | - | mute=0.3 attack=.7 vibrato=.2 hand=0.14 volume=-11.5 | glacial | double | Two soft strings
White on white on white | - | leftHand=Harmonics mute=0.35 attack=1 release=2 speed=0.45 hand=0.09 volume=-3.5 | trail | harm | Muted harmonics
`,
  },
  {
    ...STYLES.patterns,
    rows: `
Viola keeps the time | Dry short bows | wolf=0 hand=0.08 volume=-9 mute=0.2 place=.32 rosin=.1 | clean | arps | Dry short bows
Gravel under a slow cart | Thrown bow | mute=0.15 touch=0.8 hand=0.12 volume=-15 | pebble | arps | Thrown bows
Weaving in the dark | - | stroke=Short_strokes mute=0.2 wood=Dark speed=0.4 hand=0.1 volume=-3.5 | tight | arps | Short bows on a dark viola
Four strings turning | - | leftHand=Clean_slurs mute=0.1 vibrato=0 wolf=0.05 hand=0.14 | dotted | arps | Slurs round all four strings
Tick of the inner part | Between two others | stroke=Short_strokes mute=0.15 hand=0.09 volume=-3.5 | phasing | repeat | An inner part in short notes
Rowing, rowing | - | leftHand=Clean_slurs mute=0.15 swell=.6 vibrato=.1 touch=0.5 hand=0.08 volume=-11.5 | warmecho | lowarps | Low slurs that swell
Middle of the machine | - | stroke=Short_strokes string=G_string mute=0.15 wolf=0 hand=0.12 volume=-4 | darkecho | repeat | Short notes on the G string
River stones in rows | - | leftHand=Clean_slurs mute=0.15 vibrato=.05 speed=0.55 hand=0.1 volume=-11 | water | arps | Even slurs
Rubber on a wooden floor | Thrown bow | string=C_string mute=0.15 strokeRate=6.5 hand=0.14 volume=-9.5 | heads | lowarps | Bouncing on the C string
Asks, waits, asks | - | leftHand=Fresh_bow attack=.06 mute=0.15 vibrato=.15 wolf=0.05 touch=0.8 hand=0.09 volume=-9.5 | answer | arpslow | Separate bows with gaps
Moth hour | - | stroke=Thrown_bow mute=0.35 strokeRate=9 hand=0.08 volume=-10 | booth | repeat | Muted bouncing, very light
Even heartbeat | - | stroke=Short_strokes mute=0.2 string=C_string touch=.4 hand=0.12 volume=-7.5 | slap | lowrepeat | One low note, softly
Three violas, one player | - | leftHand=Clean_slurs mute=0.15 vibrato=.1 wolf=0 speed=0.4 hand=0.1 | round | arpslow | A slow round
Slow traffic of notes | - | stroke=Reads_the_line mute=0.15 vibrato=.1 touch=0.5 hand=0.14 | weave | arps | The bow follows the figure
Quiet escapement | - | stroke=Short_strokes mute=0.25 attack=.03 hand=0.09 volume=-5 | moons | arpslow | Slow short notes
Pebbles, then ripples | - | stroke=Thrown_bow mute=0.15 strokeRate=5.5 wolf=0.05 hand=0.08 volume=-12 | slowing | lowarps | Low bows that bounce on
Embroidery | - | leftHand=Clean_slurs mute=0.2 rosin=.05 vibrato=0 hand=0.12 volume=-10 | silk | arps | Small neat slurs
Low gears | - | stroke=Short_strokes string=C_string mute=0.15 touch=0.8 speed=0.55 hand=0.1 volume=-8 | trail | lowarps | Short bows on the lowest string
Sparrows, evenly spaced | Thrown bow | mute=0.2 string=A_string wolf=0 hand=0.14 volume=-11.5 | stars | higharps | Thrown bows up high
Up a step, down a step | - | leftHand=Clean_slurs mute=0.35 vibrato=.05 hand=0.09 volume=-11.5 | octhop | arpslow | Covered slurs
Turning in warm water | - | stroke=Reads_the_line mute=0.15 string=G_string vibrato=.1 hand=0.08 | ripple | lowarps | A low figure, smoothly
Notes left on repeat | - | stroke=Short_strokes mute=0.35 touch=.35 wolf=0.05 hand=0.12 volume=-5.5 | recall | repeat | Muted, level, patient
Harp made of a viola | - | leftHand=Clean_slurs mute=0.1 sympathy=1 vibrato=0 speed=0.4 hand=0.1 volume=-12 | ringing | arps | Slurs that wake open strings
Slow train, short bow | - | stroke=Thrown_bow mute=0.15 strokeRate=7.5 hand=0.14 | throb | lowrepeat | One low note, bouncing
Six slow stitches | - | leftHand=Fresh_bow attack=.1 mute=0.15 swell=.6 vibrato=.2 wolf=0 hand=0.09 volume=-9 | drift | arpslow | Slow single bows
`,
  },
  {
    ...STYLES.plucked,
    rows: `
Round drops, warm wood | Round under a finger | body=1 sympathy=0.2 hand=0.08 volume=-11.5 | room | plucks | Round plucks
Rain on the shed | - | stroke=Plucked release=.7 mute=0.1 touch=0.5 volume=-11.5 | clean | scatter | Dry plucks far apart
Low string, left ringing | - | stroke=Plucked string=C_string release=3 volume=-12.5 | undertow | lowplucks | The C string, long and low
Soaked paper lantern | - | stroke=Plucked mute=0.35 release=1.6 attack=.06 sympathy=0.7 volume=-13 | shallows | plucks | Soft muted plucks
Fingers in a stream | - | stroke=Plucked release=1.4 hand=.4 volume=-14 | water | arps | A stream of plucks
Guitar with no frets | - | stroke=Plucked release=1.8 slide=.8 wood=Warm | plate | lowplucks | Plucks that slide
Slow bead curtain | - | stroke=Plucked release=2 place=.5 sympathy=0.55 touch=0.8 | stars | scatter | One pluck, seven answers
A stone, a stone, a pond | - | stroke=Plucked release=1.2 body=.95 volume=-12.5 | pebble | plucks | A pluck and its skips
Cistern | - | stroke=Plucked string=G_string release=2.4 volume=-13.5 | cave | lowplucks | Low plucks
Soft rain on felt | - | stroke=Plucked mute=0.35 attack=.1 release=1 sympathy=0.2 volume=-13.5 | wool | plucks | The most covered plucks
Drip onto a drum | - | stroke=Plucked release=.6 string=C_string mute=0.15 volume=-12 | slap | lowplucks | Short low plucks
Garden after midnight | - | stroke=Plucked release=2 sympathy=.9 mute=0.1 touch=0.5 volume=-11 | trail | plucks | Plucks that wake open strings
Bright picking, far off | Bright and picked | mute=0.15 sympathy=0.7 hand=0.1 volume=-11 | late | plucks | Picked near the bridge
Grain by grain | - | stroke=Plucked release=1.2 mute=0.15 volume=-12 | grains | scatter | Loose plucks
Pale drops | - | stroke=Plucked leftHand=Harmonics release=2.4 volume=-11 | glimmering | harmplucks | Harmonics, plucked
Stepping stones in fog | - | stroke=Plucked release=1.6 mute=0.15 wood=Dark sympathy=0.55 volume=-11 | infog | lowplucks | A dark viola
Kalimba thoughts | - | stroke=Plucked release=.9 place=.6 mute=0.15 touch=0.8 volume=-11 | dotted | plucks | Small firm plucks
Plucks below the boat | - | stroke=Plucked release=1.8 mute=0.15 volume=-11 | under | lowplucks | Round low plucks
Drizzle, umbrella, wait | - | stroke=Plucked mute=0.2 release=.8 touch=.4 sympathy=0.2 volume=-12.5 | rain | scatter | Quiet plucks
Echo in a tea bowl | - | stroke=Plucked release=1.6 leftHand=Harmonics string=D_string volume=-10 | octcanon | harmplucks | High plucked harmonics
Half a harp | - | stroke=Plucked release=2.6 attack=.03 volume=-11.5 | answer | plucks | A plucked phrase
Slow drip, G string | - | stroke=Plucked release=2 attack=.08 string=G_string sympathy=0.7 touch=0.5 volume=-12.5 | sag | lowplucks | Soft low plucks
Leaves drop in the well | - | stroke=Plucked release=1.5 mute=0.1 volume=-11 | slowing | scatter | Loose drops
Plucked by lamplight | - | stroke=Plucked release=1 mute=0.15 room=.12 wood=Warm volume=-12 | silk | plucks | Warm and close
Short rope, wet hands | - | stroke=Plucked release=.5 body=1 mute=0.1 sympathy=0.55 volume=-13.5 | heads | arps | Quick dry plucks
`,
  },
  {
    ...STYLES.weather,
    rows: `
Shudder of dry reeds | Shiver | mute=0.4 attack=.7 place=0.35 hand=0.08 volume=-3.5 | overcast | sway | A muted tremble
Barley, moving | - | stroke=Tremolo strokeRate=7 mute=0.4 attack=.7 vibratoRate=4.4 hand=0.12 volume=-7.5 | gusts | double | Two strings trembling
Haar comes in | - | stroke=Tremolo strokeRate=5 mute=0.35 attack=1 hand=0.1 volume=-7.5 | mist | lowdouble | Slow bows in sea mist
Moth against the dark | - | stroke=Tremolo strokeRate=11 mute=0.55 attack=.4 hand=0.14 volume=-5 | pan | long | Quick bows, heavy mute
Rising ground wind | - | slide=.9 vibrato=.15 mute=0.25 attack=.5 place=0.3 hand=0.09 volume=-7 | pendulum | lowsway | Low notes joined by slides
Glass is falling | Veiled C string | attack=1.2 mute=0.3 hand=0.08 volume=-8.5 | sinking | lowdouble | The C string leans in slowly
Hoar frost, dawn | - | stroke=Tremolo strokeRate=6 leftHand=Harmonics attack=.8 hand=0.12 | winter | harmtwo | Trembling pale harmonics
Mizzle | Thrown bow | mute=0.45 vibratoRate=5 hand=0.1 volume=-12 | rain | scatter | Thrown bows here and there
Pressure in the ears | - | string=C_string stroke=Tremolo strokeRate=7 mute=0.4 attack=1 place=0.35 hand=0.14 volume=-6.5 | bank | lowdouble | The C string trembles
Warm front | - | attack=.7 vibrato=.5 vibratoRate=3.5 mute=0.3 hand=0.09 volume=-7 | flange | double | A slow wide roll
Sand over the road | - | stroke=Tremolo strokeRate=9 mute=0.4 attack=.7 hand=0.08 volume=-4 | smear | sway | Covered trembling
Storm under the pillow | - | stroke=Tremolo strokeRate=10 mute=0.6 attack=.5 press=.58 hand=0.12 volume=-7 | nextdoor | lowdouble | Strong bows, heavy mute
Swell from the west | - | attack=1.3 swell=.9 mute=0.2 place=0.3 hand=0.1 volume=-12.5 | surf | double | Double stops that rise
Web in the wind | - | stroke=Tremolo strokeRate=4 mute=0.3 attack=.4 vibratoRate=4.4 hand=0.14 volume=-5 | glacial | double | Bows that turn slowly
Heat lightning | - | stroke=Tremolo strokeRate=12 mute=0.5 attack=.3 release=1.6 hand=0.09 volume=-5.5 | darkfield | lowsway | Fast bows held down
Buoy in the dark | - | string=C_string attack=.4 vibrato=0 slide=.7 mute=0.2 release=1 hand=0.08 volume=-13 | infog | lowsway | Two low notes and a slide
Bracken | - | stroke=Tremolo strokeRate=6.5 mute=0.4 attack=.8 wood=Dark place=0.35 hand=0.12 volume=-4.5 | sigh | lowdouble | A dark viola shivers
Rooks go over | - | stroke=Tremolo strokeRate=8 mute=0.4 attack=.6 hand=0.1 volume=-7.5 | flock | sway | One tremble becomes many
Bows let fall from eaves | - | stroke=Thrown_bow mute=0.45 strokeRate=8 hand=0.14 volume=-11.5 | copies | scatter | Muted bows let fall
Sun through a gap | - | attack=1 mute=0.2 vibrato=.35 release=1.6 vibratoRate=5 hand=0.09 volume=-7.5 | dapple | double | Two strings opening
Leaf in a corner | - | stroke=Tremolo strokeRate=7 mute=0.4 attack=.5 string=G_string place=0.3 hand=0.08 volume=-5 | wander | long | A small tremble on G
After the front | Plain and old | attack=.8 mute=0.3 hand=0.12 | shifting | lowdouble | Plain low strings
Long blue evening | - | attack=1.1 mute=0.4 vibrato=.3 release=2 hand=0.1 volume=-10.5 | evening | double | Covered strings
Thunder, already gone | - | stroke=Tremolo strokeRate=8 mute=0.45 attack=.5 release=2 string=C_string hand=0.14 volume=-7.5 | hazypast | lowdouble | Low trembling
Curtain breathes out | - | stroke=Tremolo strokeRate=5 mute=0.4 attack=.4 release=2.4 place=0.35 hand=0.09 volume=-1.5 | opens | long | Slow bows that thin
`,
  },
  {
    ...STYLES.lines,
    rows: `
Middle voice, at last | Slow solo | stroke=Reads_the_line vibratoDelay=0.35 hand=0.08 wood=Clear string=D_string rosin=.15 volume=-12 | hall | tune | The inner part has the tune
Told by the C string | Veiled C string | stroke=Reads_the_line vibrato=.45 vibratoRate=5.4 hand=0.12 volume=-13.5 | parlour | lowtune | A low tune, veiled
Who was it for | - | stroke=Reads_the_line vibrato=.4 mute=0.1 wolf=0 hand=0.1 volume=-10 | answer | lowtune | A tune with a gap for an answer
Slow walk, long coat | Autumn song | stroke=Reads_the_line mute=0.1 vibratoDelay=0.5 touch=0.8 hand=0.14 volume=-13 | warmecho | waltz | An autumn waltz
Same tune at the window | - | stroke=Reads_the_line mute=0.35 vibrato=.4 vibratoRate=5 hand=0.09 volume=-11 | silk | tune | A muted tune
Highest it can sing | - | stroke=Reads_the_line vibrato=.45 mute=0.1 string=A_string hand=0.08 | longplate | highsong | The top of a viola's voice
Over the reservoir | - | stroke=Reads_the_line vibrato=.35 mute=0.1 vibratoDelay=0.28 wolf=0.05 hand=0.12 volume=-11.5 | farechoes | tune | A tune over water
Ends on a question | - | stroke=Reads_the_line slide=.6 vibrato=.5 mute=0.1 vibratoRate=5.9 hand=0.1 volume=-9.5 | farstar | waltz | Slides like someone asking
Unvarnished | Plain and old | stroke=Reads_the_line touch=0.6 hand=0.14 mute=0.15 place=.3 rosin=.1 volume=-10.5 | room | lowtune | A plain low tune
Long shadow of a tune | - | stroke=Reads_the_line vibrato=.45 mute=0.1 vibratoDelay=0.35 hand=0.09 volume=-12.5 | trail | lowtune | A low tune trailing behind itself
Warm hands, old viola | - | stroke=Reads_the_line wood=Warm body=1 mute=0.1 vibratoRate=5.4 wolf=0 hand=0.08 volume=-16.5 | drawn | tune | Round and near
Song for shelling peas | - | stroke=Reads_the_line mute=0.1 vibrato=.3 rosin=.2 hand=0.12 volume=-12 wood=Clear press=.45 body=.7 | wood | waltz | A kitchen waltz
Outgrown | - | stroke=Reads_the_line mute=0.15 vibrato=.35 vibratoDelay=0.5 hand=0.1 volume=-11.5 | halftime | lowtune | A tune over its slower self
Family of one | - | stroke=Reads_the_line vibrato=.35 mute=0.1 vibratoRate=5 touch=0.8 hand=0.14 wood=Dark string=G_string press=.55 volume=-11.5 | round | tune | One player as three
November, carefully | Autumn song | stroke=Reads_the_line wood=Dark wolf=0.05 hand=0.09 volume=-13.5 | reel | tune | A dark viola in autumn
Tucked in | Lullaby with a mute | stroke=Reads_the_line vibratoRate=4 vibratoDelay=0.28 hand=0.08 | glow | waltz | A muted lullaby in three
Hillside opens | - | stroke=Reads_the_line swell=.9 mute=0.1 vibrato=.4 vibratoRate=5.9 hand=0.12 volume=-11.5 | bloom | tune | Every bow swells
Nearly a voice | - | stroke=Reads_the_line mute=0.15 vibrato=.45 slide=.45 hand=0.1 volume=-12 | ooh | tune | As close to singing as it comes
Once more from memory | - | stroke=Reads_the_line vibrato=.4 mute=0.1 vibratoDelay=0.35 wolf=0 touch=0.6 hand=0.14 volume=-11 | recall | waltz | A waltz that comes back
Rowing home | - | stroke=Reads_the_line vibrato=.35 swell=.7 mute=0.1 vibratoRate=5.4 hand=0.09 volume=-7.5 | seaswell | lowtune | A low tune that rocks
All the way down | - | stroke=Reads_the_line string=C_string slide=.4 mute=0.1 hand=0.08 volume=-11.5 | undertow | lowtune | A tune for the lowest string
Choir practice, one came | - | stroke=Reads_the_line mute=0.15 vibrato=.4 vibratoDelay=0.5 hand=0.12 volume=-12.5 | muffled | tune | A single alto voice
By heart, by dark | Between two others | stroke=Reads_the_line vibratoDelay=.5 vibratoRate=5 wolf=0.05 hand=0.1 volume=-7.5 | tight | inner | An inner part played alone
Low sun, long grass | - | stroke=Reads_the_line vibrato=.45 mute=0.1 wood=Warm touch=0.8 hand=0.14 volume=-9.5 | summer | lowtune | A warm low tune
Song seen from behind | - | stroke=Reads_the_line vibrato=.4 mute=0.1 vibratoDelay=0.28 hand=0.09 volume=-9.5 | mirror | tune | A tune and its reflection
`,
  },
]

export const SET: InstrumentSet = {
  device: 'solo-viola',
  names: {
    ...PLAYER,
    string: ['Nearest', 'C string', 'G string', 'D string', 'A string'],
    wood: WOOD,
  },
  chains: chainsOf(directions),
  // prettier-ignore
  phrases: {
    // Held: one note, two strings at once, open strings, a high one.
    long: tune(1, [[0, 5.6, 62, .62]]),
    highlong: tune(1, [[0, 3, 72, .54], [2.9, 2.8, 74, .56]]),
    double: tune(1, [[0, 5.7, 55, .6], [.6, 2.4, 64, .6], [2.9, 2.8, 62, .62]]),
    lowdouble: tune(1, [[0, 5.7, 48, .64], [.5, 2.5, 57, .58], [2.9, 2.8, 55, .6]]),
    openlow: tune(1, [[0, 5.7, 48, .62], [.4, 5.3, 55, .6]]),
    cdrone: tune(1, [[0, 5.7, 48, .66]]),
    octave: tune(1, [[0, 5.7, 50, .62], [.6, 5.1, 62, .54]]),
    wolfnote: tune(1, [[0, 5.6, 53, .64], [.7, 4.9, 60, .5]]),
    sway: tune(1, [[0, 1.6, 62, .6], [1.5, 1.6, 64, .64], [3, 1.6, 60, .6], [4.5, 1.4, 62, .58]]),
    lowsway: tune(1, [[0, 1.9, 50, .64], [1.8, 1.9, 48, .6], [3.8, 1.9, 50, .62]]),
    // Tunes: middle, low, high, a waltz and an inner part.
    tune: tune(.62, [[0, 1.6, 57, .6], [1.5, .6, 60, .62], [2, 2.1, 64, .7], [4, 1.1, 65, .66], [5, 1.6, 64, .64], [6.5, .6, 62, .58], [7, 2.6, 60, .6]]),
    lowtune: tune(.62, [[0, 1.6, 50, .62], [1.5, .6, 53, .62], [2, 2.1, 55, .7], [4, 1.1, 57, .66], [5, 1.6, 53, .62], [6.5, .6, 52, .58], [7, 2.6, 50, .62]]),
    highsong: tune(.7, [[0, 2.1, 69, .56], [2, 1.1, 72, .6], [3, 2.1, 74, .64], [5, 1.1, 72, .58], [6, 2.2, 67, .56]]),
    waltz: tune(.5, [[0, 2.1, 53, .62], [2, 1.1, 57, .58], [3, 2.1, 60, .68], [5, 1.1, 59, .58], [6, 2.1, 57, .62], [8, 1.1, 55, .56], [9, 2.9, 52, .6]]),
    inner: tune(.6, [[0, 2.1, 60, .62], [2, 2.1, 59, .62], [4, 1.1, 57, .6], [5, 1.1, 59, .6], [6, 2.1, 60, .66], [8, 2.6, 59, .6]]),
    // Harmonics, held and plucked.
    harm: tune(.9, [[0, 1.9, 67, .64], [1.8, 1.9, 74, .62], [3.6, 2.6, 72, .64]]),
    harmtwo: tune(1, [[0, 2.6, 74, .64], [3, 2.6, 69, .64]]),
    harmplucks: tune(.4, [[0, 2, 67, .76], [1, 2, 72, .7], [2, 2, 74, .74], [4, 2, 69, .7], [5, 2, 67, .7], [7, 2, 79, .72], [9, 2, 72, .7]]),
    // Counted: round the strings, slowly, low, high, one note, one low note.
    arps: tune(.24, [[0, 1.05, 50, .66], [1, 1.05, 57, .54], [2, 1.05, 62, .58], [3, 1.05, 65, .6], [4, 1.05, 62, .54], [5, 1.05, 57, .52], [6, 1.05, 50, .64], [7, 1.05, 57, .52], [8, 1.05, 62, .58], [9, 1.05, 67, .64], [10, 1.05, 62, .54], [11, 1.05, 57, .52], [12, 1.05, 48, .66], [13, 1.05, 55, .54], [14, 1.05, 60, .58], [15, 1.05, 64, .62], [16, 1.05, 60, .54], [17, 1.05, 55, .52], [18, 1.5, 48, .62]]),
    arpslow: tune(.48, [[0, 1.05, 50, .64], [1, 1.05, 57, .56], [2, 1.05, 65, .62], [3, 1.05, 64, .58], [4, 1.05, 57, .54], [5, 1.05, 53, .56], [6, 1.05, 48, .62], [7, 1.05, 55, .56], [8, 1.05, 64, .62], [9, 1.05, 62, .58], [10, 1.6, 57, .56]]),
    lowarps: tune(.27, [[0, 1.05, 48, .66], [1, 1.05, 52, .56], [2, 1.05, 55, .6], [3, 1.05, 52, .54], [4, 1.05, 48, .62], [5, 1.05, 52, .54], [6, 1.05, 57, .62], [7, 1.05, 52, .54], [8, 1.05, 50, .66], [9, 1.05, 53, .56], [10, 1.05, 57, .6], [11, 1.05, 53, .54], [12, 1.05, 50, .62], [13, 1.05, 53, .54], [14, 1.05, 55, .6], [15, 1.05, 53, .54], [16, 1.5, 50, .6]]),
    higharps: tune(.26, [[0, 1.05, 69, .6], [1, 1.05, 72, .54], [2, 1.05, 74, .58], [3, 1.05, 72, .52], [4.5, 1.05, 67, .58], [6, 1.05, 64, .58], [7, 1.05, 69, .54], [8, 1.05, 72, .58], [9.5, 1.05, 67, .54], [11, 1.05, 62, .6], [12, 1.05, 65, .54], [13, 1.05, 69, .58], [15, 1.05, 67, .54]]),
    repeat: tune(.27, [[0, .9, 57, .66], [1, .9, 57, .5], [2, .9, 57, .56], [3, .9, 57, .5], [4, .9, 60, .66], [5, .9, 60, .5], [6, .9, 60, .56], [7, .9, 60, .5], [8, .9, 59, .66], [9, .9, 59, .5], [10, .9, 59, .56], [11, .9, 55, .52], [12, .9, 57, .64], [13, .9, 57, .48], [14, .9, 57, .54]]),
    lowrepeat: tune(.36, [[0, .9, 48, .66], [1, .9, 48, .52], [2, .9, 48, .58], [3.5, .9, 48, .54], [5, .9, 50, .66], [6, .9, 50, .52], [7, .9, 50, .58], [8.5, .9, 50, .54], [10, .9, 48, .64], [11, .9, 48, .5], [12, .9, 48, .56]]),
    // Plucked: a tune with gaps, deep ones, drops.
    plucks: tune(.36, [[0, 2, 50, .74], [1, 2, 57, .66], [2, 2, 62, .7], [3.5, 2, 65, .7], [5, 2, 60, .66], [6, 2, 57, .66], [8, 2, 48, .74], [9, 2, 55, .66], [10, 2, 64, .7], [12, 2, 60, .66], [14, 2, 57, .66]]),
    lowplucks: tune(.5, [[0, 2.4, 48, .76], [1.5, 2.4, 55, .68], [3, 2.4, 52, .7], [5, 2.4, 50, .74], [6.5, 2.4, 57, .68], [8, 2.4, 53, .7], [10, 2.4, 48, .72]]),
    scatter: tune(.4, [[0, 1.6, 57, .7], [1.8, 1.6, 64, .64], [2.6, 1.6, 48, .72], [4.3, 1.6, 67, .66], [5, 1.6, 53, .68], [7.1, 1.6, 60, .68], [7.8, 1.6, 50, .7], [9.6, 1.6, 69, .64], [11, 1.6, 55, .68]]),
  },
  directions,
}
