import { tune } from '../presets/one-player'
import { type InstrumentSet, type SetDirection } from './set'
import { chainsOf, PLAYER, STYLES } from './strings'

// The ambient set of the solo cello: ten styles, twenty-five of each. The
// cello can be the whole piece, bass and song in one, so many rows are two
// strings at once. Low and loud it rasps when the bow leans on it, so it leans
// little there, and hardly any rosin is on the hair.

const directions: readonly SetDirection[] = [
  {
    ...STYLES.clouds,
    rows: `
Cello under low cloud | - | attack=.9 release=1.8 mute=0.1 vibrato=.25 speed=0.4 hand=0.05 press=0.42 rosin=0.1 volume=-6 | soft | double | Two strings under a slow bow
Big slow animal | - | attack=.8 swell=.9 release=1.4 vibrato=.2 vibratoDelay=0.7 hand=0.09 press=0.38 | undertow | lowdouble | Long low bows that rise and sink
Bronze haze | - | mute=0.35 attack=.9 release=2 vibrato=.3 sympathy=0.6 hand=0.07 rosin=0.14 volume=-11.5 | hanging | double | A muted cello, held
Slope with sheep on it | Broad song | attack=.7 release=1.6 mute=0.1 speed=0.36 hand=0.12 press=0.4 rosin=0.1 volume=-8 | mist | sway | Broad slow steps
Blanket weather | Muted lullaby | attack=.7 release=1.5 vibratoDelay=0.9 hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-11.5 | wool | lowdouble | Two low strings with a mute on
Hum of the big room | - | string=G_string attack=.8 vibrato=.2 mute=0.1 hand=0.05 volume=-8 | tides | long | The G string breathes
Folds of a curtain | - | leftHand=Clean_slurs attack=.5 mute=0.15 vibrato=.2 speed=0.44 hand=0.09 press=0.45 rosin=0.1 volume=-6.5 | smear | sway | Slurs without a seam
Sunk in the sofa | - | mute=0.35 body=1 attack=.6 vibrato=.25 vibratoDelay=0.5 sympathy=0.7 hand=0.07 press=0.4 rosin=0.06 volume=-12 | bed | double | All wood and air
Low cloud, slow cow | - | string=C_string attack=.8 vibrato=.15 speed=.4 hand=0.12 rosin=0.14 volume=-9 | lowgrains | lowdouble | The C string goes nowhere
Late light on brick | - | string=D_string attack=.7 vibrato=.35 mute=0.15 speed=0.4 hand=0.06 press=0.38 volume=-3.5 | climbing | long | One warm note on the D string
Weight, taken off | - | attack=1.2 release=2.4 mute=0.2 vibrato=.2 vibratoDelay=0.7 hand=0.05 press=0.45 rosin=0.06 volume=-7.5 | heldstrings | double | A slow start and a long letting go
Sails at anchor | - | attack=.6 slide=.7 vibrato=.3 mute=0.1 hand=0.09 rosin=0.14 | drift | sway | Slow slides
Cello in a snow globe | - | mute=0.35 string=A_string attack=.8 vibrato=.3 speed=0.36 sympathy=0.6 hand=0.07 press=0.42 rosin=0.1 volume=-6.5 | muffled | highlong | The top string, covered
The long exhale | - | swell=1 attack=1 release=2 mute=0.15 vibratoDelay=0.9 hand=0.12 press=0.38 body=0.78 | sigh | double | One breath to a bow
Evening in one chord | - | attack=.7 vibrato=.3 mute=0.2 body=.95 hand=0.06 rosin=0.14 volume=-11.5 | glow | fifthchord | A fifth and what blooms over it
Brown velvet | - | rosin=0 mute=0.25 attack=.6 vibrato=.3 speed=0.44 hand=0.05 press=0.4 | slowfilter | lowdouble | No rosin and no edge
Moving house slowly | - | attack=.5 leftHand=Fresh_bow mute=0.2 vibrato=.3 vibratoDelay=0.5 hand=0.09 press=0.42 rosin=0.06 | common | sway | New bows that lean on the old ones
What the floor feels | - | string=C_string attack=1 mute=0.2 vibrato=.1 sympathy=0.7 hand=0.07 | subs | lowlong | A low C with a floor below it
Half a tone from sleep | - | vibrato=.5 vibratoRate=3.4 attack=.7 mute=0.2 speed=0.4 hand=0.12 press=0.45 rosin=0.1 volume=-8 | slowhalo | long | A roll as slow as breathing
Field after harvest | - | attack=.8 mute=0.15 vibrato=.25 release=1.8 vibratoDelay=0.7 hand=0.06 press=0.4 rosin=0.06 | space | double | Two bare strings
Heavy air, no storm | - | attack=1.1 mute=0.2 swell=.1 vibrato=.1 hand=0.05 rosin=0.14 volume=-10.5 | dissolve | lowdouble | Level and low
Oil on still water | - | attack=.8 mute=0.2 vibrato=.2 speed=0.36 hand=0.09 press=0.38 | water | fifthchord | A fifth that barely stirs
Giant, dreaming | - | string=C_string attack=.9 swell=.7 mute=0.15 release=2 vibratoDelay=0.9 sympathy=0.6 hand=0.07 press=0.45 rosin=0.06 body=1 volume=-10.5 | halftime | lowsway | Two deep notes, slowly
Loft with pigeons | - | attack=.6 vibrato=.3 mute=0.35 release=1.4 hand=0.12 rosin=0.14 volume=-11 | ooh | sway | Soft steps under a mute
Cloud shadow on hills | - | attack=.9 mute=0.2 vibrato=.25 release=1.8 speed=0.44 hand=0.06 press=0.42 rosin=0.1 | overcast | double | Two strings, light and shade
`,
  },
  {
    ...STYLES.drones,
    rows: `
C and G, all morning | Double stops | attack=.5 vibrato=0 wolf=0.05 hand=0.05 press=0.42 rosin=0.1 volume=-10.5 | room | openlow | The two lowest strings, open
Ground of a slow song | Ground of the hall | attack=.5 release=1.4 speed=0.42 hand=0.09 press=0.38 volume=-4.5 | hall | openlow | A deep open fifth
Barge engine | - | string=C_string vibrato=0 attack=.4 mute=.3 sympathy=0.7 hand=0.07 rosin=0.14 | throb | lowlong | The low C, muted
Chant for one cello | - | string=C_string swell=.8 vibrato=.05 attack=.6 hand=0.12 press=0.4 rosin=0.1 | choir | openlow | An open fifth that swells like chant
Basement resonance | - | sympathy=1 vibrato=0 attack=.3 release=3 hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-13 | ringing | lowlong | A low C and the strings it wakes
Bow after bow after bow | - | leftHand=Fresh_bow speed=.35 vibrato=0 attack=.12 wolf=0.3 hand=0.05 volume=-6.5 | darkecho | lowlong | One slow bow after another
Slate | - | mute=0.3 vibrato=0 swell=0 attack=.7 sympathy=0.8 hand=0.09 press=0.45 rosin=0.1 | thinhalo | openlow | Flat, grey and even
Wolf at the edge | Wolf let loose | mute=0.2 attack=.5 hand=0.07 press=0.4 rosin=0.06 volume=-5.5 | parlour | wolfnote | The wolf note, kept on a lead
Cellar with a stream | - | string=C_string mute=0.2 attack=.6 vibrato=0 hand=0.12 rosin=0.14 | under | openlow | Two low strings
Muted hum in the wall | - | mute=0.4 vibrato=0 attack=.5 press=.42 speed=0.42 hand=0.06 volume=-8 | nextdoor | openlow | A muted hum
Rope under strain | - | press=.55 attack=.5 vibrato=0 mute=0.25 speed=.4 sympathy=0.7 wolf=0.05 hand=0.05 rosin=0.06 volume=-6 | valve | lowlong | Slow heavy bow on the C string
Resting on D | - | string=D_string vibrato=0 attack=.6 mute=0.15 hand=0.09 rosin=0.14 | reel | openhigh | The open D and A
Octave in the dark | - | attack=.6 vibrato=.1 mute=0.15 hand=0.07 press=0.42 rosin=0.1 volume=-7.5 | cave | octave | An octave on two strings
Iron bridge at night | - | place=.55 mute=0.35 vibrato=0 attack=.5 speed=0.38 hand=0.12 press=0.38 body=0.78 volume=-5.5 | late | openlow | Close to the bridge, under a mute
Slow tide in C | - | swell=.95 attack=.9 vibrato=.05 mute=0.15 sympathy=0.8 hand=0.06 rosin=0.14 volume=-7 | tide | openlow | A fifth that comes and goes
Holding the door | - | attack=.4 swell=.1 vibrato=.1 mute=0.2 wolf=0.3 hand=0.05 press=0.4 rosin=0.1 volume=-14.5 | drawn | fifthchord | A steady fifth with a guest
Organ pedal, no organ | - | string=C_string swell=0 vibrato=0 attack=.3 body=1 hand=0.09 press=0.42 rosin=0.06 volume=-13.5 | subs | lowlong | A pedal note with an octave below
Dark fifth, bog wood | - | rosin=.2 mute=0.35 vibrato=0 attack=.5 string=C_string speed=0.42 hand=0.07 volume=-12 | blanket | openlow | A dark covered fifth
G string, slow loop | - | string=G_string vibrato=0 attack=.6 mute=0.2 sympathy=0.7 hand=0.12 press=0.45 rosin=0.1 volume=-4 | moons | long | The G string over its own loop
Snore of the harbour | - | string=C_string mute=0.3 swell=.7 attack=.6 hand=0.06 press=0.4 rosin=0.06 volume=-11.5 | chorale | lowlong | A low note that turns
Last ember, low C | - | attack=.4 release=3 mute=0.2 vibrato=.05 wolf=0.05 hand=0.05 rosin=0.14 | longplate | lowlong | A low C allowed to die
Steady as a table | - | speed=.35 swell=0 vibrato=0 attack=.5 mute=0.1 hand=0.09 press=0.38 volume=-7.5 | chamber | openlow | The plainest fifth there is
Deep C, sliding down | - | string=C_string attack=.5 vibrato=0 slide=.6 mute=0.15 sympathy=0.8 hand=0.07 press=0.45 rosin=0.06 body=1 volume=-11 | sinking | lowsway | A low note and the one below
Pine tar | - | mute=0.25 attack=.5 vibrato=0 press=.5 hand=0.12 rosin=0.14 volume=-7 | amptrem | openlow | A thick slow pulse
Horizon at sea | - | attack=1.2 release=2.6 vibrato=.05 mute=0.2 hand=0.06 press=0.42 rosin=0.1 volume=-10.5 | hanging | openlow | A level line
`,
  },
  {
    ...STYLES.tape,
    rows: `
Cello in the garage | Broad song | mute=0.1 vibrato=.45 vibratoRate=5.3 hand=0.05 press=0.42 rosin=0.1 | reel | tune | A broad tune
Wax cylinder cello | - | vibrato=.6 vibratoRate=6 slide=.6 touch=0.5 hand=0.09 press=0.38 volume=-12.5 | shellac | tune | An old player's slides
The deck eats low notes | - | string=C_string mute=0.15 vibrato=.3 place=0.34 hand=0.07 rosin=0.14 volume=-11.5 | cassette | lowtune | A tune on the C string
Demo for nobody | - | vibrato=.4 mute=0.1 slide=.35 vibratoRate=4.4 hand=0.12 press=0.4 rosin=0.1 volume=-13 | fourtrack | lowtune | A low tune in one take
Transistor nocturne | - | vibrato=.45 mute=0.1 slide=.4 string=A_string hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-10.5 | radio | highsong | A high song on the A string
Frayed at the cuffs | - | mute=0.2 attack=.3 vibrato=.3 touch=0.85 hand=0.05 volume=-10.5 | thinreel | sway | Two worn notes
Last dance, scratched | Broad song | mute=0.15 vibrato=.5 vibratoRate=5.5 hand=0.09 press=0.45 rosin=0.1 volume=-14.5 | record | waltz | A slow waltz
Dashboard in August | - | attack=.3 mute=0.15 vibrato=.3 place=0.44 hand=0.07 rosin=0.06 volume=-11.5 string=C_string body=1 press=.52 | sunburnt | double | Two strings, softly
Overnight ferry | Sliding hand | mute=0.15 hand=0.12 rosin=0.14 volume=-13 | seasick | waltz | A waltz with slides
Father's old recorder | Muted lullaby | vibrato=.4 vibratoRate=5.3 touch=0.5 hand=0.06 press=0.38 volume=-14 | blanket | lowtune | A lullaby kept low
G, and its ghost | - | string=G_string mute=0.1 attack=.2 hand=0.05 press=0.45 rosin=0.06 | afterimage | sway | Slow steps on the G string
Oxide coming off | - | mute=0.1 attack=.25 vibrato=.3 release=1.2 hand=0.09 rosin=0.14 | copies | tune | A tune that is worn away
Phone in a jumper | - | mute=0.2 vibrato=.35 attack=.15 vibratoRate=4.4 place=0.34 hand=0.07 press=0.42 rosin=0.1 volume=-7.5 | pillow | lowtune | A small low tune
Two takes at once | - | vibrato=.35 attack=.3 mute=0.1 touch=0.85 hand=0.12 press=0.38 body=0.78 | twotapes | lowtune | A low tune
Sixteen kilobytes | - | leftHand=Fresh_bow attack=.1 mute=0.15 vibrato=.3 hand=0.06 rosin=0.14 volume=-10.5 | sampler | tune | A bow for each note
Four low bars, looped | - | string=C_string attack=.25 mute=0.1 release=.9 vibratoRate=5.5 hand=0.05 press=0.4 rosin=0.1 volume=-10.5 | loopfade | lowsway | Two deep notes come round
Thumb and brown tape | Plucked bass | mute=0.1 volume=-12 | fourtrack | plucks | A plucked line
Rain got in the box | - | attack=.6 mute=0.35 vibrato=.2 touch=0.5 place=0.44 hand=0.07 volume=-10.5 | trace | double | Two covered strings
Announcement, delayed | - | vibrato=.5 slide=.5 mute=0.15 vibratoRate=5.3 hand=0.12 press=0.45 rosin=0.1 volume=-13.5 | platform | waltz | A waltz with a wide hand
Rust in the low end | High on the C string | mute=0.1 rosin=.1 hand=0.06 press=0.4 | combo | lowtune | High up the C string
Drive belt lullaby | - | mute=.35 vibrato=.4 attack=.2 hand=0.05 rosin=0.14 volume=-11.5 string=G_string body=.7 | sway | waltz | A muted waltz
Splice after splice | Short strokes | mute=0.2 vibratoRate=4.4 touch=0.85 hand=0.09 press=0.38 volume=-7 | slap | arps | Short bows
Father hums below | - | vibrato=.4 slide=.5 mute=0.2 string=G_string place=0.34 hand=0.07 press=0.45 rosin=0.06 body=1 volume=-9 | downhall | lowtune | A low hum of a tune
Moths in the archive | - | mute=0.2 vibrato=.4 slide=.4 hand=0.12 rosin=0.14 volume=-11.5 | lastcopy | tune | A soft tune
Dust sheet, big cello | - | body=1 mute=0.15 attack=.3 vibrato=.3 vibratoRate=5.5 hand=0.06 press=0.42 rosin=0.1 volume=-13.5 | record | lowdouble | Two low strings
`,
  },
  {
    ...STYLES.rooms,
    rows: `
Cello by the bookcase | Muted lullaby | room=.12 touch=0.5 hand=0.05 press=0.42 rosin=0.1 volume=-11.5 | silk | lowtune | A muted lullaby, very near
Low light, low string | - | string=C_string mute=0.25 room=.1 vibrato=.3 place=0.33 hand=0.09 press=0.38 volume=-11.5 | bare | lowtune | The C string, close
Knees against the wood | - | body=1 mute=0.2 room=.1 vibrato=.35 vibratoDelay=0.4 hand=0.07 rosin=0.14 volume=-14.5 | warm | tune | A tune felt in the ribs
Neighbours are away | Broad song | room=.15 mute=0.1 touch=0.45 hand=0.12 press=0.4 rosin=0.1 volume=-11.5 | parlour | tune | A broad tune at home
Hardly bowing | - | mute=0.3 press=.42 room=.1 attack=.25 place=0.36 hand=0.06 rosin=0.06 body=0.95 string=A_string | mike | sway | The least bow that still sings
One foot on the rug | - | mute=0.25 vibrato=.35 room=.15 hand=0.05 string=D_string body=.75 press=.48 volume=-7.5 | tight | waltz | A waltz for one
Someone below us | - | mute=0.2 vibrato=.35 room=.2 touch=0.55 hand=0.09 press=0.45 rosin=0.1 volume=-10 | nextdoor | lowtune | A cello through the floor
Breakfast in the dark | - | mute=0.35 attack=.35 room=.12 vibrato=.25 place=0.33 vibratoDelay=0.6 hand=0.07 press=0.4 rosin=0.06 string=A_string body=.95 volume=-7.5 | room | long | One covered note
Peeling an orange | Plucked bass | room=.1 mute=0.2 volume=-11 | booth | plucks | Plucks, dry and slow
Wool and varnish | - | mute=0.4 rosin=0 room=.12 vibrato=.3 touch=0.5 hand=0.06 press=0.38 volume=-10 | shade | lowtune | Covered and smooth
Thinks before it speaks | - | attack=.4 vibratoDelay=.8 room=.12 place=0.36 hand=0.05 press=0.45 rosin=0.06 string=C_string mute=0.15 body=1 volume=-11.5 | wood | sway | Slow to start, late to roll
Old dog, warm stove | - | string=G_string mute=0.3 room=.1 vibrato=.35 hand=0.09 rosin=0.14 volume=-6.5 | valve | lowtune | The G string dozes
A bow for every word | - | leftHand=Fresh_bow mute=0.2 attack=.1 room=.12 touch=0.45 vibratoDelay=0.4 hand=0.07 press=0.42 rosin=0.1 speed=.4 volume=-14 | drawn | tune | Each note said by itself
Night shift | - | mute=0.3 room=.15 vibrato=.3 place=0.33 hand=0.12 press=0.38 body=0.78 volume=-12 | combo | waltz | A tired waltz
Two strings, four walls | - | mute=.45 room=.15 attack=.45 vibrato=.2 hand=0.06 rosin=0.14 volume=-10.5 | chamber | double | Two strings together
Letters under the bed | - | mute=.6 slide=.45 vibrato=.35 room=.1 touch=0.55 hand=0.05 press=0.4 rosin=0.1 volume=-10.5 | bare | tune | Small slides, kept private
Slow hands, small room | - | leftHand=Clean_slurs mute=0.2 vibrato=.15 room=.12 place=0.36 hand=0.09 press=0.42 rosin=0.06 volume=-7.5 | ensemble | arpslow | Slow slurs over the strings
Sitting with it | - | swell=.8 mute=0.25 room=.15 attack=.3 vibratoDelay=0.6 hand=0.07 volume=-11 | warmth | lowdouble | Low strings, no hurry
Lid of a wooden box | - | stroke=Plucked mute=0.35 room=.1 release=.8 attack=.05 touch=0.5 volume=-15 | warm | lowplucks | Muted low plucks
High up, under breath | - | string=A_string mute=0.35 vibrato=.35 room=.12 place=0.33 hand=0.06 press=0.4 rosin=0.06 volume=-11.5 | thick | highsong | High and hushed
D string, blinds down | - | vibrato=.25 mute=0.25 room=.15 string=D_string hand=0.05 rosin=0.14 volume=-8 | doubled | sway | Slow steps on the D string
The chair creaks | - | rosin=.15 mute=0.2 vibrato=.3 room=.1 touch=0.45 hand=0.09 press=0.38 | mike | lowtune | A close low tune
Embers and socks | - | mute=0.35 body=1 vibrato=.3 room=.12 place=0.36 vibratoDelay=0.4 hand=0.07 press=0.45 rosin=0.06 volume=-11.5 | silk | fifthchord | A soft fifth
Rests its chin | Slow solo | mute=0.25 room=.15 hand=0.12 rosin=0.14 volume=-11.5 | ambience | waltz | A slow waltz, softly
Cup on the cello case | - | mute=0.4 vibrato=.25 room=.1 attack=.2 touch=0.55 hand=0.06 press=0.42 rosin=0.1 | booth | tune | A tune under a heavy mute
`,
  },
  {
    ...STYLES.halls,
    rows: `
Cello, seventh pillar | Broad song | vibrato=.4 place=0.35 hand=0.05 press=0.42 rosin=0.1 | nave | tune | A broad slow tune
Across black water | - | vibrato=.35 vibratoRate=4.4 hand=0.09 press=0.38 volume=-11.5 | shore | lowtune | A low tune
One cello, all the seats | Slow solo | attack=.2 sympathy=0.65 hand=0.07 rosin=0.14 volume=-10 | hall | tune | A slow tune in full voice
Boots on the stairs | - | mute=0.1 vibrato=.25 hand=0.12 press=0.4 rosin=0.1 volume=-8 | stairs | lowtune | A low tune
From the prompt box | - | mute=0.1 vibrato=.35 place=0.42 hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-11 | backrow | waltz | A quiet waltz
Echo of the quarrymen | - | string=C_string vibrato=.2 vibratoRate=4.1 hand=0.05 volume=-10 | valley | lowtune | A deep plain tune
Black hall, brown wood | - | mute=0.1 vibrato=.35 string=G_string sympathy=0.25 hand=0.09 press=0.45 rosin=0.1 volume=-10.5 | darkhall | tune | The G string goes high
Question, long silence | - | attack=.2 release=.5 mute=0.1 hand=0.07 press=0.4 rosin=0.06 volume=-10 | late | sway | Slow notes with gaps
Plain chant for strings | - | vibrato=0 mute=0.1 leftHand=Clean_slurs place=0.35 hand=0.12 rosin=0.14 | darkplate | lowtune | No vibrato, plain slurs
Bell jar | - | attack=.3 release=.5 mute=0.1 vibratoRate=4.4 hand=0.06 press=0.38 volume=-8 | bloom | fifthchord | A soft fifth
Whale, far down | - | slide=.9 attack=.4 vibrato=.1 mute=0.1 string=G_string sympathy=0.65 hand=0.05 press=0.45 rosin=0.06 | farechoes | sway | Long slides
Behind the pipes | - | mute=0.1 vibrato=.35 slide=.4 hand=0.09 rosin=0.14 volume=-13.5 | spring | waltz | A waltz
In the old cistern | - | mute=0.1 swell=.7 vibrato=.2 place=0.42 hand=0.07 press=0.42 rosin=0.1 | cave | lowdouble | Slow swelling double stops
Song from the balcony | - | string=A_string vibrato=.45 mute=0.1 vibratoRate=4.1 hand=0.12 press=0.38 body=0.78 volume=-6 | plate | highsong | The A string sings
Doors open inward | - | attack=.8 release=.6 mute=0.1 sympathy=0.25 hand=0.06 rosin=0.14 | rising | double | Two strings
Cello in the undercroft | - | string=C_string mute=0.1 attack=.3 hand=0.05 press=0.4 rosin=0.1 | crypt | lowtune | A tune at the bottom
Slow choir of one | - | mute=0.1 vibrato=.35 attack=.25 place=0.35 hand=0.09 press=0.42 rosin=0.06 volume=-10.5 | ooh | tune | A tune
Harvest home | Broad song | mute=0.1 vibratoRate=4.4 hand=0.07 volume=-12 | outdoors | waltz | A broad waltz
Bow on cold metal | - | leftHand=Harmonics attack=.3 sympathy=0.65 hand=0.12 press=0.45 rosin=0.1 volume=-8 | clean | harm | Harmonics
Plate as long as a road | - | mute=0.1 vibrato=.35 attack=.2 hand=0.06 press=0.4 rosin=0.06 | longplate | lowtune | A low tune
Trawler leaving | - | mute=0.1 vibrato=.3 attack=.3 place=0.42 hand=0.05 rosin=0.14 | infog | lowtune | A low slow tune
Notes under the door | - | release=2.6 mute=0.1 attack=.3 vibrato=.3 vibratoRate=4.1 hand=0.09 press=0.38 volume=-10.5 | longtails | sway | Slow notes let go late
Two bars and a gap | - | mute=0.1 vibrato=.35 sympathy=0.25 hand=0.07 press=0.45 rosin=0.06 string=C_string body=1 volume=-13 | farstar | lowsway | Deep slow notes
What the arches do | - | attack=.4 mute=0.1 vibrato=.25 hand=0.12 rosin=0.14 | space | fifthchord | A fifth with a third over it
Dark water, after | - | attack=.3 release=.8 mute=0.1 place=0.35 hand=0.06 press=0.42 rosin=0.1 | darkswell | lowlong | One low note
`,
  },
  {
    ...STYLES.frozen,
    rows: `
Cello turned to mist | - | leftHand=Harmonics attack=.5 release=1.6 speed=0.45 hand=0.05 press=0.42 rosin=0.1 | glimmering | harm | Fingers only brush the string
Iceberg, lower half | - | string=C_string attack=1 mute=0.25 vibrato=0 hand=0.09 press=0.38 volume=-15.5 | darkwater | lowdouble | Two low strings, very still
Lake at four below | - | mute=0.3 attack=1 vibrato=.05 release=2 sympathy=0.75 hand=0.07 rosin=0.14 volume=-8 | frozen | double | Two strings, held
Signal from the ice | - | leftHand=Harmonics string=A_string attack=.4 hand=0.12 press=0.4 rosin=0.1 volume=-8.5 | clean 1.mix=.3 | harmtwo | High harmonics
Slow satellite | - | leftHand=Harmonics attack=.8 release=2.4 mute=0.15 speed=0.55 hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-12 | sines | harmtwo | Two far harmonics
Whale under the shelf | - | slide=1 vibrato=0 mute=0.25 attack=.6 hand=0.05 volume=-11 | frost | lowsway | Deep straight slides
White breath | - | mute=0.35 swell=.8 attack=.7 vibrato=.1 sympathy=0.6 hand=0.09 press=0.45 rosin=0.1 | winter | sway | Small covered swells
Glass bottomed boat | - | mute=0.35 attack=.8 vibrato=.2 string=A_string hand=0.07 press=0.4 rosin=0.06 volume=-5.5 | octhalo | highlong | The A string, covered
Halogen snow | - | leftHand=Harmonics string=D_string attack=.5 speed=0.45 hand=0.12 rosin=0.14 place=.32 mute=0.25 volume=-9.5 | halo | harm | Harmonics on the D string
Permafrost | - | string=C_string swell=0 vibrato=0 attack=1.2 mute=0.3 hand=0.06 press=0.38 volume=-12 | linger | openlow | The lowest fifth, motionless
Slow bright splinters | - | stroke=Tremolo strokeRate=5 leftHand=Harmonics attack=.7 sympathy=0.75 hand=0.05 press=0.45 rosin=0.06 volume=-7 | crystals | harm | Trembling harmonics
North window | - | mute=0.3 attack=.8 vibrato=.15 hand=0.09 rosin=0.14 volume=-10.5 | climbing | double | Two pale strings
Underside of ice | - | mute=0.35 attack=.9 vibrato=.1 speed=0.55 hand=0.07 press=0.42 rosin=0.1 volume=-11 | dissolve | lowdouble | Low strings, covered
Fifth of cold air | - | leftHand=Harmonics attack=.6 string=G_string hand=0.12 press=0.38 body=0.78 volume=-6.5 | fifths | harmtwo | Harmonics on the G string
Glacier with a pulse | - | attack=1 mute=0.25 vibrato=.3 vibratoRate=3.2 sympathy=0.6 hand=0.06 rosin=0.14 | loft | double | A very slow roll
Reindeer bell | - | stroke=Plucked leftHand=Harmonics release=3 volume=-13 | glow | harmplucks | Plucked harmonics
Reflected in black ice | - | leftHand=Harmonics attack=.4 mute=0.2 speed=0.45 hand=0.09 press=0.42 rosin=0.06 volume=-7 | mirror | harmtwo | Two harmonics
Rime | - | rosin=0 mute=0.3 attack=.7 vibrato=.1 hand=0.07 volume=-7.5 | onwater | long | A smooth cold note
Light years | - | attack=1.6 release=3 mute=0.3 vibrato=.1 sympathy=0.75 hand=0.12 press=0.45 rosin=0.1 volume=-8 | stretched | double | Two strings, slowly there
Faint star on the G | - | leftHand=Harmonics attack=.2 release=3 sympathy=1 hand=0.06 press=0.4 rosin=0.06 volume=-8 | ringing | harmtwo | Harmonics that wake the strings
Moonrise, no wind | - | mute=0.3 attack=.9 vibrato=.2 body=1 speed=0.55 hand=0.05 rosin=0.14 volume=-12.5 | faintoct | fifthchord | A still fifth
Drift ice | - | mute=0.3 attack=.7 vibrato=.2 hand=0.09 press=0.38 volume=-6.5 | glacial | lowdouble | Low strings on the move
Near the bridge, frozen | - | mute=0.35 attack=.6 vibrato=0 press=.48 sympathy=0.6 hand=0.07 rosin=0.06 place=.68 body=.6 volume=0 | shifting | long | Near the bridge, under a mute
Snow lands on the sea | - | leftHand=Harmonics mute=.35 attack=1 release=2 hand=0.12 rosin=0.14 volume=-7 | trail | harm | Muted harmonics
Weightless C | - | string=C_string mute=0.35 attack=1.2 vibrato=.05 release=2.4 speed=0.45 hand=0.06 press=0.42 rosin=0.1 | thinhalo | lowlong | A low C with no weight
`,
  },
  {
    ...STYLES.patterns,
    rows: `
Cello, wheel, water | - | leftHand=Clean_slurs vibrato=0 wolf=0 hand=0.05 press=0.42 rosin=0.1 volume=-11 | water | arps | Slurs across four strings
Short bows, long road | Short strokes | mute=0.1 touch=0.8 hand=0.09 press=0.38 volume=-6 | clean | arps | Short bows
Coal train far away | Thrown bow | string=C_string mute=0.1 speed=0.4 hand=0.07 rosin=0.14 volume=-8 | trail | lowarps | Thrown bows, very low
Arches in a row | - | leftHand=Clean_slurs vibrato=0 mute=0.1 wolf=0.05 hand=0.12 press=0.4 rosin=0.1 volume=-10.5 | hall | arps | Arches of slurred notes
Slow typewriter | - | stroke=Short_strokes mute=0.35 touch=.45 hand=0.06 press=0.42 rosin=0.06 body=0.95 | tight | repeat | Short muted notes
Oars | - | leftHand=Clean_slurs swell=.7 mute=0.1 vibrato=.1 touch=0.5 hand=0.05 volume=-11.5 | warmecho | lowarps | Low slurs that pull
Two hands, one clock | - | stroke=Short_strokes mute=0.15 wolf=0 hand=0.09 press=0.45 rosin=0.1 volume=-8 | phasing | arpslow | Slow short notes
Skipping on wet stone | Thrown bow | mute=0.15 strokeRate=6 speed=0.55 hand=0.07 press=0.4 rosin=0.06 volume=-7 | pebble | arps | Bows that bounce away
Low C, walking | - | stroke=Short_strokes string=C_string mute=0.2 hand=0.12 rosin=0.14 | slap | lowrepeat | One low note, walking
Basket weave | - | leftHand=Clean_slurs mute=0.2 rosin=0 vibrato=0 wolf=0.05 touch=0.8 hand=0.06 press=0.38 | silk | arps | Smooth neat slurs
Slow reply in fifths | - | leftHand=Fresh_bow attack=.06 mute=0.1 vibrato=.15 hand=0.05 press=0.45 rosin=0.06 volume=-8.5 | answer | arpslow | A bow for each note
Pistons in felt | - | stroke=Thrown_bow mute=0.35 strokeRate=7 hand=0.09 rosin=0.14 volume=-8 | booth | lowrepeat | Bouncing under a mute
Moon counts to eight | - | stroke=Reads_the_line mute=0.15 vibrato=.1 wolf=0 speed=0.4 hand=0.07 press=0.42 rosin=0.1 volume=-6 | weave | arps | The bow follows the pattern
Canal locks | - | leftHand=Clean_slurs mute=0.1 vibrato=.1 touch=0.5 hand=0.12 press=0.38 body=0.78 | round | arpslow | A slow round
Repeating dream, low | - | stroke=Short_strokes mute=0.2 string=G_string hand=0.06 rosin=0.14 | recall | repeat | One note, then the next
Low loom | - | stroke=Short_strokes string=C_string mute=0.15 wolf=0.05 hand=0.05 press=0.4 rosin=0.1 | darkecho | lowarps | Low short bows
Marbles on a stair | Thrown bow | mute=0.2 string=A_string hand=0.09 press=0.42 rosin=0.06 volume=-5.5 | stars | higharps | Bouncing up high
Slow bright ladder | - | leftHand=Clean_slurs mute=0.15 vibrato=.05 touch=0.8 speed=0.55 hand=0.07 volume=-11.5 | octhop | arpslow | Slurs, a step at a time
Cello as a harp | - | leftHand=Clean_slurs sympathy=1 vibrato=0 wolf=0 hand=0.12 press=0.45 rosin=0.1 volume=-11.5 | ringing | arps | Slurs that leave the strings awake
Sleeper after sleeper | - | stroke=Thrown_bow mute=0.15 strokeRate=8 hand=0.06 press=0.4 rosin=0.06 volume=-6 | throb | repeat | Bows that rebound
Patience, in eighths | - | stroke=Reads_the_line mute=0.15 string=G_string vibrato=.1 hand=0.05 rosin=0.14 volume=-10.5 | ripple | lowarps | A low figure kept even
Metronome in a drawer | - | stroke=Short_strokes mute=0.35 attack=.03 wolf=0.05 touch=0.5 hand=0.09 press=0.38 volume=-6 | moons | arpslow | Short notes, deeply muted
Dotted line at sea | - | leftHand=Clean_slurs mute=0.15 vibrato=.05 speed=0.4 hand=0.07 press=0.45 rosin=0.06 body=1 | dotted | arps | Slurs over the open strings
Sinking coins | Thrown bow | mute=0.15 strokeRate=5.5 hand=0.12 rosin=0.14 volume=-8.5 | slowing | lowarps | Bows that bounce and slow
Six panes of glass | - | leftHand=Fresh_bow attack=.1 swell=.6 mute=0.15 vibrato=.2 wolf=0 hand=0.06 press=0.42 rosin=0.1 volume=-8.5 | drift | arpslow | Slow single bows
`,
  },
  {
    ...STYLES.plucked,
    rows: `
Fat drops, tin bath | Plucked bass | body=1 sympathy=0.2 volume=-14 | room | plucks | Full warm plucks
C string, let go | Ringing pluck | string=C_string release=4 touch=0.5 volume=-12 | undertow | lowplucks | The C string plucked and left
Thumb in the shallows | Ringing pluck | mute=0.1 volume=-12 | shallows | plucks | Ringing plucks
Rain between tents | - | stroke=Plucked release=.8 mute=0.1 sympathy=0.7 volume=-8 | clean | scatter | Plucks with air between
Slow guitar, no frets | - | stroke=Plucked slide=.8 release=2 volume=-10.5 | plate | lowplucks | Plucks that slide
Harp in a rowing boat | - | stroke=Plucked release=2 hand=.3 volume=-10.5 | water | arps | A stream of plucks
Cavern harp | - | stroke=Plucked release=2.6 string=G_string sympathy=0.55 touch=0.8 volume=-13.5 | cave | lowplucks | Deep plucks
Tap, tap, tap, wait | - | stroke=Plucked release=.5 mute=0.15 volume=-10.5 | slap | plucks | Short plucks
Seven stones, one hand | - | stroke=Plucked release=1.6 volume=-7.5 | stars | scatter | One pluck and seven echoes
Mossy | - | stroke=Plucked mute=0.3 attack=.1 release=1.2 sympathy=0.2 volume=-12.5 | wool | lowplucks | The softest low plucks
Skims to the far bank | - | stroke=Plucked release=1.2 body=.95 volume=-10.5 | pebble | plucks | Plucks that skip on
Bronze rain | - | stroke=Plucked place=.55 release=1.8 touch=0.5 volume=-10 | dotted | plucks | Brighter plucks
Low fruit falling | - | stroke=Plucked release=1.5 mute=0.1 string=C_string sympathy=0.7 volume=-11 | slowing | lowplucks | Low plucks
Orchard in the rain | - | stroke=Plucked release=2.2 sympathy=.9 volume=-12 | trail | plucks | Open strings ring behind
Plucked in the frost | - | stroke=Plucked leftHand=Harmonics release=2.6 volume=-13 | glimmering | harmplucks | Plucked harmonics
Beneath the jetty | - | stroke=Plucked release=2 mute=0.15 sympathy=0.55 volume=-13 | under | lowplucks | Low round plucks
Umbrella for two | - | stroke=Plucked mute=0.2 release=.8 touch=.45 volume=-10.5 | rain | plucks | Soft even plucks
Coins into a deep well | - | stroke=Plucked release=2.6 | late | scatter | Far apart, left to ring
Answering the well | - | stroke=Plucked release=2 sympathy=0.2 volume=-11.5 | answer | plucks | A plucked phrase
Clay beads | - | stroke=Plucked release=.7 body=1 mute=0.1 volume=-12 | heads | arps | Quick warm plucks
Sleepy bass player | - | stroke=Plucked release=1.4 slide=.5 string=C_string body=1 attack=.14 volume=-16 | warm | lowplucks | Soft low plucks
Plucks turned to pollen | - | stroke=Plucked release=1.5 mute=0.1 sympathy=0.7 touch=0.5 | grains | scatter | Loose plucks
Bells for a barn | - | stroke=Plucked leftHand=Harmonics string=D_string release=2.4 volume=-5 | octcanon | harmplucks | Harmonics, plucked
Softening wax | - | stroke=Plucked release=2.4 attack=.06 volume=-11.5 | sag | plucks | Round plucks
Fingertip evening | - | stroke=Plucked release=1.2 mute=0.15 room=.12 sympathy=0.55 volume=-12.5 | silk | plucks | Plucks, close and warm
`,
  },
  {
    ...STYLES.weather,
    rows: `
Weather in the cello | Tremolo cue | mute=0.4 attack=.8 place=0.35 hand=0.05 press=0.42 rosin=0.1 volume=-5 | overcast | lowsway | A low muted tremble
Long grass, low wind | - | stroke=Tremolo strokeRate=6.5 mute=0.35 attack=.7 vibratoRate=3.7 hand=0.09 press=0.38 volume=-4 | gusts | double | Two strings tremble
Slow bows in sea fog | - | stroke=Tremolo strokeRate=4.5 mute=0.25 attack=1 hand=0.07 rosin=0.14 volume=-4.5 | mist | lowdouble | Slow bows in the damp
Storm behind glass | - | stroke=Tremolo strokeRate=10 mute=0.5 attack=.5 hand=0.12 press=0.4 rosin=0.1 volume=-2.5 | nextdoor | lowdouble | Strong bows, heavily muted
Slow rumble inland | - | string=C_string stroke=Tremolo strokeRate=7 mute=0.3 attack=.9 place=0.3 hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-4.5 | crypt | lowlong | The C string trembles
Kite pulls | Sliding hand | mute=0.2 attack=.4 hand=0.05 volume=-6.5 | pendulum | sway | Long slides
Pressure drop in C | - | attack=1.2 mute=0.2 swell=.8 string=C_string hand=0.09 press=0.45 rosin=0.1 volume=-11 | sinking | lowdouble | Low strings that lean in
Ice on the halyards | - | stroke=Tremolo strokeRate=6 leftHand=Harmonics attack=.7 vibratoRate=4.2 hand=0.07 press=0.4 rosin=0.06 | winter | harm | Trembling harmonics
Rain finds the cello | Thrown bow | mute=0.4 place=0.35 hand=0.12 rosin=0.14 volume=-10.5 | rain | scatter | Thrown bows, now and then
Dark comes over | - | stroke=Tremolo strokeRate=6 mute=0.35 attack=1.1 string=G_string hand=0.06 press=0.38 volume=-2.5 | bank | lowdouble | Slow dark trembling
Warm wind, south | - | attack=.7 vibrato=.5 vibratoRate=3.4 mute=0.2 hand=0.05 press=0.45 rosin=0.06 volume=-6 | flange | double | A wide slow roll
Dust over the plain | - | stroke=Tremolo strokeRate=8 mute=0.4 attack=.7 hand=0.09 rosin=0.14 volume=-4.5 | smear | sway | Trembling, smoothed
Groundswell | - | attack=1.2 swell=1 mute=0.15 vibrato=.15 place=0.3 hand=0.07 press=0.42 rosin=0.1 volume=-10 | surf | lowdouble | Deep slow swells
Bows like a propeller | - | stroke=Tremolo strokeRate=4 mute=0.25 attack=.4 vibratoRate=3.7 hand=0.12 press=0.38 body=0.78 volume=-3.5 | glacial | lowsway | Bows that turn slowly
Lightning, no sound | - | stroke=Tremolo strokeRate=12 mute=0.45 attack=.3 release=1.6 hand=0.06 rosin=0.14 volume=-5 | darkfield | sway | Quick muted trembling
Horn across the sound | - | slide=.7 vibrato=0 attack=.4 release=1 mute=0.15 string=C_string hand=0.05 press=0.4 rosin=0.1 volume=-9.5 | infog | lowsway | Two deep notes and a slide
Pines | - | stroke=Tremolo strokeRate=7 mute=0.35 attack=.8 place=0.35 hand=0.09 press=0.42 rosin=0.06 volume=-4.5 | sigh | fifthchord | A trembling fifth
Starlings, dusk | - | stroke=Tremolo strokeRate=9 mute=0.4 attack=.6 string=A_string hand=0.07 volume=-6 | flock | highlong | High trembling
Slates in the wind | - | stroke=Thrown_bow mute=0.4 strokeRate=7 hand=0.12 press=0.45 rosin=0.1 | copies | scatter | Bows let fall
Sun on wet tarmac | - | attack=.9 mute=0.2 vibrato=.35 release=1.6 vibratoRate=4.2 hand=0.06 press=0.4 rosin=0.06 volume=-7.5 | dapple | double | Two strings warming
Something in the loft | - | stroke=Tremolo strokeRate=6 mute=0.45 attack=.5 place=0.3 hand=0.05 rosin=0.14 volume=-3.5 | wander | long | A small tremble
Barometer, steady | - | attack=.8 mute=0.2 vibrato=0 swell=.1 hand=0.09 press=0.38 | shifting | openlow | A calm open fifth
Big sky going dark | - | attack=1 mute=0.25 vibrato=.25 release=2 hand=0.07 press=0.45 rosin=0.06 body=1 volume=-11.5 | evening | lowdouble | Low strings
Storm, a day later | - | stroke=Tremolo strokeRate=8 mute=0.4 attack=.5 release=2 hand=0.12 rosin=0.14 volume=-4 | hazypast | lowdouble | Low trembling
Wind leaves the room | - | stroke=Tremolo strokeRate=5 mute=0.35 attack=.4 release=2.4 place=0.35 hand=0.06 press=0.42 rosin=0.1 volume=3 | opens | double | Slow bows that thin
`,
  },
  {
    ...STYLES.lines,
    rows: `
Cello tells it slowly | Slow solo | stroke=Reads_the_line vibratoDelay=0.35 hand=0.05 press=0.42 rosin=0.1 volume=-10 | hall | tune | A slow tune, all of it sung
Voice under the table | - | stroke=Reads_the_line string=C_string vibrato=.4 vibratoRate=4.6 hand=0.09 press=0.38 volume=-10.5 | parlour | lowtune | A tune on the lowest string
Room for a reply | - | stroke=Reads_the_line vibrato=.4 wolf=0 hand=0.07 rosin=0.14 | answer | tune | A tune that listens
Along the towpath | Broad song | stroke=Reads_the_line vibratoDelay=0.5 touch=0.8 hand=0.12 press=0.4 rosin=0.1 volume=-15 | warmecho | waltz | A broad waltz
Same song, lights off | Muted lullaby | stroke=Reads_the_line vibratoRate=4.2 hand=0.06 press=0.42 rosin=0.06 body=0.95 volume=-11.5 | silk | tune | A muted tune
Reaches the top shelf | - | stroke=Reads_the_line string=A_string vibrato=.5 hand=0.05 volume=-8 | longplate | highsong | A high song on the A string
Song over a gorge | - | stroke=Reads_the_line vibrato=.35 vibratoDelay=0.28 wolf=0.05 hand=0.09 press=0.45 rosin=0.1 volume=-10 | farechoes | lowtune | A low tune
Asked only once | - | stroke=Reads_the_line slide=.6 vibrato=.5 mute=0.1 vibratoRate=5 hand=0.07 press=0.4 rosin=0.06 | farstar | tune | A tune with slides
Nothing added | - | stroke=Reads_the_line vibrato=0 slide=0 touch=0.6 hand=0.12 rosin=0.14 volume=-10 body=.75 | room | lowtune | No vibrato and no slides
Smoke from the last boat | - | stroke=Reads_the_line vibrato=.45 mute=0.1 vibratoDelay=0.35 hand=0.06 press=0.38 volume=-10 | trail | tune | A tune with a long wake
Big wood, small song | - | stroke=Reads_the_line body=1 mute=0.1 vibrato=.35 vibratoRate=4.6 wolf=0 hand=0.05 press=0.45 rosin=0.06 volume=-15 | drawn | lowtune | A small song, near and round
Hums while mending nets | - | stroke=Reads_the_line vibrato=.3 mute=0.1 hand=0.09 rosin=0.14 volume=-13 | wood | waltz | A waltz for busy hands
Shadow walks behind | - | stroke=Reads_the_line vibrato=.35 mute=0.1 vibratoDelay=0.5 hand=0.07 press=0.42 rosin=0.1 | halftime | lowtune | A tune and its slower self
Three brothers | - | stroke=Reads_the_line vibrato=.35 mute=0.1 vibratoRate=4.2 touch=0.8 hand=0.12 press=0.38 body=0.78 | round | lowtune | A round for one cello
Winter coat, first day | Broad song | stroke=Reads_the_line vibrato=.4 mute=0.1 wolf=0.05 hand=0.06 rosin=0.14 volume=-14 | reel | lowtune | A warm low tune
Put to bed | Muted lullaby | stroke=Reads_the_line vibratoRate=3.8 vibratoDelay=0.28 hand=0.05 press=0.4 rosin=0.1 volume=-12.5 | glow | waltz | A lullaby in three
Opens like a gate | - | stroke=Reads_the_line swell=.95 vibrato=.4 vibratoRate=5 hand=0.09 press=0.42 rosin=0.06 volume=-11.5 | bloom | tune | Each bow swells
Baritone, no words | - | stroke=Reads_the_line vibrato=.45 slide=.45 mute=0.1 hand=0.07 volume=-9.5 | ooh | tune | As a voice would sing it
Tune found in a coat | - | stroke=Reads_the_line vibrato=.4 mute=0.1 vibratoDelay=0.35 wolf=0 touch=0.6 hand=0.12 press=0.45 rosin=0.1 | recall | lowtune | A tune that comes to mind again
Long oars, long song | - | stroke=Reads_the_line swell=.7 vibrato=.35 mute=0.1 vibratoRate=4.6 hand=0.06 press=0.4 rosin=0.06 volume=-7 | seaswell | tune | A tune that rocks
Down to the river bed | High on the C string | stroke=Reads_the_line hand=0.05 rosin=0.14 | undertow | lowtune | A dark tune
Nobody else is singing | - | stroke=Reads_the_line string=A_string mute=0.15 vibrato=.4 vibratoDelay=0.5 hand=0.09 press=0.38 | muffled | highsong | A tenor song
Known by the fingers | - | stroke=Reads_the_line vibratoDelay=.5 vibrato=.4 mute=.4 vibratoRate=4.2 wolf=0.05 hand=0.07 press=0.45 rosin=0.06 body=1 volume=-12 place=.45 | tight | waltz | A waltz known by heart
Hay in the barn | - | stroke=Reads_the_line vibrato=.45 touch=0.8 hand=0.12 rosin=0.14 volume=-10.5 | summer | tune | A tune in warm air
Half of a duet | - | stroke=Reads_the_line vibrato=.4 mute=0.1 vibratoDelay=0.28 hand=0.06 press=0.42 rosin=0.1 volume=-7.5 | mirror | highsong | A tenor line, half of something
`,
  },
]

export const SET: InstrumentSet = {
  device: 'solo-cello',
  names: {
    ...PLAYER,
    string: ['Nearest', 'C string', 'G string', 'D string', 'A string'],
  },
  chains: chainsOf(directions),
  // prettier-ignore
  phrases: {
    // Held: one note, two strings at once, open strings, a fifth with a third string over it.
    long: tune(1, [[0, 5.6, 50, .6]]),
    lowlong: tune(1, [[0, 5.7, 36, .62]]),
    highlong: tune(1, [[0, 3, 60, .56], [2.9, 2.8, 64, .58]]),
    double: tune(1, [[0, 5.7, 43, .6], [.6, 2.4, 52, .58], [2.9, 2.8, 50, .6]]),
    lowdouble: tune(1, [[0, 5.7, 36, .62], [.5, 2.5, 45, .56], [2.9, 2.8, 43, .58]]),
    fifthchord: tune(1, [[0, 2.9, 41, .6], [.4, 2.5, 48, .56], [2.8, 3, 48, .54], [2.9, 2.9, 57, .6]]),
    openlow: tune(1, [[0, 5.7, 36, .6], [.4, 5.3, 43, .58]]),
    openhigh: tune(1, [[0, 5.7, 50, .6], [.4, 5.3, 57, .56]]),
    octave: tune(1, [[0, 5.7, 38, .6], [.6, 5.1, 50, .52]]),
    wolfnote: tune(1, [[0, 5.6, 41, .62], [.7, 4.9, 48, .5]]),
    sway: tune(1, [[0, 1.6, 50, .58], [1.5, 1.6, 53, .62], [3, 1.6, 50, .58], [4.5, 1.4, 48, .58]]),
    lowsway: tune(1, [[0, 1.9, 38, .62], [1.8, 1.9, 36, .6], [3.8, 1.9, 38, .6]]),
    // Tunes: tenor, low, high, and a waltz.
    tune: tune(.62, [[0, 1.6, 48, .58], [1.5, .6, 52, .6], [2, 2.1, 55, .68], [4, 1.1, 57, .66], [5, 1.6, 55, .62], [6.5, .6, 53, .58], [7, 2.6, 52, .6]]),
    lowtune: tune(.62, [[0, 1.6, 38, .6], [1.5, .6, 41, .6], [2, 2.1, 43, .66], [4, 1.1, 45, .64], [5, 1.6, 41, .6], [6.5, .6, 40, .58], [7, 2.6, 38, .6]]),
    highsong: tune(.7, [[0, 2.1, 60, .56], [2, 1.1, 62, .58], [3, 2.1, 64, .62], [5, 1.1, 62, .56], [6, 2.2, 57, .56]]),
    waltz: tune(.5, [[0, 2.1, 43, .6], [2, 1.1, 48, .58], [3, 2.1, 52, .66], [5, 1.1, 50, .58], [6, 2.1, 48, .6], [8, 1.1, 45, .56], [9, 2.9, 43, .58]]),
    // Harmonics, held and plucked.
    harm: tune(.9, [[0, 1.9, 57, .64], [1.8, 1.9, 62, .62], [3.6, 2.6, 60, .64]]),
    harmtwo: tune(1, [[0, 2.6, 62, .64], [3, 2.6, 57, .64]]),
    harmplucks: tune(.4, [[0, 2, 55, .76], [1, 2, 60, .7], [2, 2, 62, .74], [4, 2, 57, .7], [5, 2, 55, .7], [7, 2, 67, .72], [9, 2, 60, .7]]),
    // Counted: round the strings, slowly, low, high, one note, one low note.
    arps: tune(.24, [[0, 1.05, 36, .66], [1, 1.05, 43, .54], [2, 1.05, 52, .58], [3, 1.05, 57, .6], [4, 1.05, 52, .54], [5, 1.05, 57, .56], [6, 1.05, 52, .52], [7, 1.05, 43, .52], [8, 1.05, 38, .64], [9, 1.05, 45, .54], [10, 1.05, 53, .58], [11, 1.05, 57, .6], [12, 1.05, 53, .54], [13, 1.05, 57, .56], [14, 1.05, 53, .52], [15, 1.05, 45, .52], [16, 1.05, 36, .64], [17, 1.05, 43, .54], [18, 1.5, 52, .58]]),
    arpslow: tune(.48, [[0, 1.05, 38, .62], [1, 1.05, 45, .56], [2, 1.05, 53, .6], [3, 1.05, 57, .62], [4, 1.05, 50, .56], [5, 1.05, 45, .54], [6, 1.05, 36, .62], [7, 1.05, 43, .56], [8, 1.05, 52, .6], [9, 1.05, 55, .6], [10, 1.6, 48, .56]]),
    lowarps: tune(.28, [[0, 1.05, 36, .64], [1, 1.05, 43, .56], [2, 1.05, 45, .58], [3, 1.05, 43, .54], [4, 1.05, 36, .62], [5, 1.05, 43, .54], [6, 1.05, 48, .6], [7, 1.05, 43, .54], [8, 1.05, 38, .64], [9, 1.05, 45, .56], [10, 1.05, 47, .58], [11, 1.05, 45, .54], [12, 1.05, 38, .62], [13, 1.05, 45, .54], [14, 1.05, 50, .6], [15, 1.05, 45, .54], [16, 1.5, 36, .6]]),
    higharps: tune(.26, [[0, 1.05, 57, .6], [1, 1.05, 60, .54], [2, 1.05, 64, .58], [3, 1.05, 60, .52], [4.5, 1.05, 55, .58], [6, 1.05, 52, .58], [7, 1.05, 57, .54], [8, 1.05, 60, .58], [9.5, 1.05, 55, .54], [11, 1.05, 50, .6], [12, 1.05, 53, .54], [13, 1.05, 57, .58], [15, 1.05, 55, .54]]),
    repeat: tune(.27, [[0, .9, 45, .64], [1, .9, 45, .5], [2, .9, 45, .56], [3, .9, 45, .5], [4, .9, 48, .64], [5, .9, 48, .5], [6, .9, 48, .56], [7, .9, 48, .5], [8, .9, 47, .64], [9, .9, 47, .5], [10, .9, 47, .56], [11, .9, 43, .52], [12, .9, 45, .62], [13, .9, 45, .48], [14, .9, 45, .54]]),
    lowrepeat: tune(.38, [[0, .9, 36, .64], [1, .9, 36, .52], [2, .9, 36, .58], [3.5, .9, 36, .54], [5, .9, 38, .64], [6, .9, 38, .52], [7, .9, 38, .58], [8.5, .9, 38, .54], [10, .9, 36, .62], [11, .9, 36, .5], [12, .9, 36, .56]]),
    // Plucked: a tune with gaps, deep ones, drops.
    plucks: tune(.36, [[0, 2, 38, .74], [1, 2, 45, .66], [2, 2, 50, .7], [3.5, 2, 53, .7], [5, 2, 48, .66], [6, 2, 45, .66], [8, 2, 36, .74], [9, 2, 43, .66], [10, 2, 52, .7], [12, 2, 48, .66], [14, 2, 43, .66]]),
    lowplucks: tune(.5, [[0, 2.4, 36, .76], [1.5, 2.4, 43, .68], [3, 2.4, 40, .7], [5, 2.4, 38, .74], [6.5, 2.4, 45, .68], [8, 2.4, 41, .7], [10, 2.4, 36, .72]]),
    scatter: tune(.4, [[0, 1.6, 45, .7], [1.8, 1.6, 52, .64], [2.6, 1.6, 36, .72], [4.3, 1.6, 55, .66], [5, 1.6, 41, .68], [7.1, 1.6, 48, .68], [7.8, 1.6, 38, .7], [9.6, 1.6, 57, .64], [11, 1.6, 43, .68]]),
  },
  directions,
}
