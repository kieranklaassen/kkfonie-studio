import { tune } from '../presets/one-player'
import { type InstrumentSet, type SetDirection } from './set'
import { chainsOf, PLAYER, STYLES, WOOD } from './strings'

// The ambient set of the solo violin: ten styles, twenty-five of each. One
// thin instrument has to fill a slow piece, so the rows lean on its low
// strings, on two strings at once, on mutes and on the darker woods, and keep
// the bow light in pressure but never so light that only hair is left.

const directions: readonly SetDirection[] = [
  {
    ...STYLES.clouds,
    rows: `
One bow, wide weather | - | attack=.9 release=1.6 vibrato=.3 mute=.3 swell=.3 speed=0.4 hand=0.08 volume=-5 | soft | double | Two strings under one slow bow
Feather on the G | Down on the G string | attack=.8 release=1.5 vibrato=.25 mute=.3 vibratoDelay=0.7 hand=0.12 volume=-7.5 | undertow | lowdouble | The lowest string, drawn very slowly
Milk on dark wood | - | wood=Dark mute=.55 attack=1 release=1.8 vibrato=.2 sympathy=0.6 hand=0.1 volume=-11 | hanging | double | A dark violin under a mute
Small cloud, big sky | - | attack=.7 vibrato=.4 vibratoDelay=1.2 mute=.25 rosin=.15 speed=0.36 hand=0.14 volume=-4.5 | mist | long | One long note, rolled only late
Fleece | - | mute=.75 attack=.6 release=1.4 vibrato=.3 rosin=.1 volume=-10.5 vibratoDelay=0.9 hand=0.09 | wool | double | A heavy mute and hardly any rosin
Horizon in two notes | - | leftHand=Clean_slurs attack=.5 vibrato=.2 swell=.2 mute=.2 volume=-6.5 hand=0.08 | smear | sway | Two notes joined without a seam
Slower than breath | - | speed=.3 press=.42 attack=1.4 release=2.4 vibrato=.15 mute=.3 hand=0.12 volume=-7 | heldstrings | double | The bow hardly travels
Overcast in A | - | string=A_string attack=.7 mute=.35 vibrato=.35 volume=-4 vibratoDelay=0.5 sympathy=0.7 hand=0.1 | climbing | long | All on the A string, covered
Loose thread of cloud | - | swell=.9 attack=.6 release=1.2 vibrato=.35 mute=.2 volume=-4.5 hand=0.14 | drift | sway | Every bow swells and dies away
Lowland haze | Still and plain | attack=.8 release=1.8 mute=.3 string=G_string speed=0.4 hand=0.09 volume=-5.5 | lowgrains | lowdouble | Plain low tone
Pillow of air | - | body=1 wood=Warm attack=.8 mute=.45 vibrato=.3 release=1.6 vibratoDelay=0.7 hand=0.08 volume=-12.5 | glow | double | All body and little string
Rolled over slowly | - | vibrato=.55 vibratoRate=4 attack=.6 mute=.3 hand=0.12 | slowhalo | long | A slow, wide roll of the finger
Half awake | Practice mute | attack=.8 release=1.4 vibrato=.3 volume=-9.5 speed=0.36 sympathy=0.6 hand=0.1 | bed | double | A practice mute and an idle bow
Cloud with one seam | - | leftHand=Fresh_bow attack=.35 release=.8 mute=.3 swell=.7 vibrato=.3 vibratoDelay=0.9 hand=0.14 volume=-9 | common | sway | A new bow for each note, softly
Empty upper air | - | place=.3 press=.48 attack=.9 mute=.2 vibrato=.15 release=1.5 hand=0.09 volume=-8.5 | muffled | long | Round tone from over the fingerboard
Vapour | - | mute=.5 attack=1.2 release=2.2 vibrato=.2 hand=.15 speed=0.44 volume=-7.5 | dissolve | long | A covered note that never quite starts
Bottom of the cloud | - | string=G_string wood=Dark attack=.7 vibrato=.35 body=.95 vibratoDelay=0.5 hand=0.12 volume=-8.5 | subs | lowdouble | The dark G string, held
Soft shoulder of a hill | Chamber voice | attack=.6 mute=.3 release=1.2 sympathy=0.7 hand=0.1 volume=-8 | slowfilter | sway | A chamber player taking time
Stillness by the metre | - | vibrato=.05 swell=.05 attack=.9 release=1.5 mute=.25 hand=.1 speed=0.4 volume=-7.5 | sines | double | No roll, no swell, one level
Rainless | - | attack=.6 vibrato=.3 mute=.4 sympathy=.9 release=1.8 vibratoDelay=0.7 hand=0.09 volume=-8.5 | ringing | sway | Open strings ring along under a mute
Wide blue nothing | Slow solo | attack=.8 mute=.3 release=1.8 hand=0.08 | space | long | A long note sung quietly
Tilt of the light | - | wood=Clear attack=.7 vibrato=.25 rosin=.1 speed=0.36 hand=0.12 mute=.35 body=.8 volume=-7 | glacial | double | A clear violin with its mute on
Doubled in the window | - | attack=.5 vibrato=.35 mute=.3 slide=.6 vibratoDelay=0.9 sympathy=0.6 hand=0.1 volume=-8 | doubled | sway | Two notes with a slow slide between
Air above a kettle | - | mute=.6 press=.4 attack=.6 release=1.6 vibrato=.25 hand=0.14 volume=-11 | water | long | A small muted voice
Lullaby for weather | Practice mute | attack=.4 swell=.6 release=1.6 body=1 volume=-9 speed=0.44 hand=0.09 | halftime | sway | Rocks between two notes
`,
  },
  {
    ...STYLES.drones,
    rows: `
Two open strings | Drone of two | attack=.5 rosin=.2 wolf=0.05 hand=0.08 volume=-5.5 | room | openlow | G and D bowed together
Bourdon at the gate | Drone of two | sympathy=.9 rosin=.25 mute=.2 speed=0.42 hand=0.12 volume=-6.5 | parlour | openlow | Two open strings with all the others awake
Long A | - | string=A_string vibrato=0 attack=.6 swell=.1 rosin=.15 mute=.2 volume=-6 sympathy=0.7 hand=0.1 | hall | long | One plain A, held
Hum of the lowest wire | - | string=G_string vibrato=.05 press=.55 attack=.5 mute=.4 hand=0.14 volume=-8.5 | reel | gdrone | The open G, with a mute on it
Hurdy without a wheel | Drone of two | press=.58 swell=0 rosin=.3 mute=.3 volume=-7.5 hand=0.09 | wood | openlow | Even bows on two strings
Steady hand, grey day | Still and plain | attack=.6 mute=.35 hand=.05 volume=-2.5 speed=0.38 wolf=0.3 | thinhalo | openlow | The steadiest bow there is
A wire that remembers | - | sympathy=1 vibrato=0 attack=.4 mute=.15 release=2.5 rosin=.15 volume=-5 hand=0.12 | longplate | gdrone | The open strings carry on after the bow
Two strings in low sun | - | wood=Dark vibrato=.1 attack=.5 swell=.4 mute=.2 volume=-2.5 hand=0.1 | amptrem | openlow | A dark violin on two strings
An octave, nearly true | - | hand=0.2 vibrato=.05 attack=.5 mute=.3 swell=.1 volume=-14 | drawn | octave | An octave on two strings, almost true
Net over the bed | Practice mute | vibrato=0 attack=.6 swell=.1 volume=-6.5 speed=0.42 hand=0.09 | hanging | openlow | The heaviest mute, two open strings
The gate hums in wind | - | string=D_string vibrato=0 press=.45 attack=.8 mute=.3 swell=.8 sympathy=0.7 wolf=0.05 hand=0.08 volume=-5 | sigh | long | The D string swells and sinks
Fifth, with moss on it | - | rosin=.05 mute=.5 attack=.8 vibrato=.05 wood=Dark volume=-4 hand=0.12 | blanket | openlow | A smooth muted fifth
Long bows, turning | - | leftHand=Fresh_bow swell=.3 attack=.15 vibrato=0 mute=.3 speed=.35 volume=-5.5 hand=0.1 | darkecho | gdrone | Long bows turn and turn
High drone, thin roof | - | string=E_string mute=.6 vibrato=.05 attack=.7 rosin=.1 speed=0.38 hand=0.14 volume=-2 | darkplate | highlong | The E string kept small by a mute
Tonic for the journey | Slow solo | vibrato=.15 attack=.5 mute=.2 volume=-7 sympathy=0.8 hand=0.09 | subs | gdrone | One low note with a floor added
Wolf asleep in the A | - | wolf=.7 vibrato=0 attack=.4 press=.5 mute=.2 volume=-5 hand=0.08 wood=Dark sympathy=.9 string=D_string | chamber | wolfnote | The note where the wood gives way, softly
Bagpipe far uphill | Drone of two | mute=.4 press=.52 attack=.3 hand=0.12 volume=-2.5 | outdoors | openlow | Two open strings
Grain of old wood | - | rosin=.5 mute=.5 vibrato=0 attack=.4 string=G_string volume=-4.5 speed=0.42 hand=0.1 | valve | gdrone | A little rosin under a heavy mute
Sleepless fifth | - | vibrato=.1 vibratoRate=3.5 attack=.6 mute=.35 swell=.5 sympathy=0.7 hand=0.14 volume=-1.5 | moons | openlow | A fifth with a slow uneasy roll
Lamp hum | - | speed=.3 swell=0 mute=.6 vibrato=0 attack=.7 body=.6 hand=0.09 volume=-7.5 | throb | gdrone | A slow, muted bow
One note, four strings | - | sympathy=1 body=.95 vibrato=.05 attack=.3 swell=.3 volume=-11 wolf=0.05 hand=0.08 | ringing | gdrone | A low G and what it wakes
Slow breath in D | - | string=D_string swell=1 attack=.7 mute=.3 volume=-5.5 speed=0.38 hand=0.12 | tides | long | The D string in long strokes
Carried by the bridge | - | place=.55 press=.5 mute=.5 vibrato=0 attack=.6 sympathy=0.8 hand=0.1 volume=-2.5 | choir | openlow | Bowed near the bridge with a mute on
Beneath the floor joists | - | string=G_string mute=.7 wood=Dark attack=.6 vibrato=.05 volume=-6.5 hand=0.14 | nextdoor | gdrone | The darkest low note it has
Unlit corridor | Still and plain | string=G_string attack=.7 mute=.2 hand=0.09 volume=-5.5 | cave | lowdouble | Plain low strings
`,
  },
  {
    ...STYLES.tape,
    rows: `
Fiddle in the attic | Village fiddle | mute=.2 vibrato=.3 vibratoRate=6.2 hand=0.08 place=.34 rosin=.12 volume=-10 | reel | tune | A village player, long ago
Seventy eight summers | - | vibrato=.65 vibratoRate=6.8 slide=.7 rosin=.2 mute=.15 touch=0.5 hand=0.12 volume=-13 | shellac | tune | Quick vibrato and long slides
Cassette from Ma | Slow solo | vibrato=.45 place=0.34 hand=0.1 wood=Dark body=.95 mute=.35 volume=-10.5 | cassette | lowtune | A tune in the low strings
Honeymoon reel | - | vibrato=.55 slide=.6 wood=Warm mute=.2 vibratoRate=5.2 hand=0.14 volume=-11 | fourtrack | tune | A warm violin that slides
Radio beside the sink | - | wood=Clear vibrato=.5 mute=.2 slide=.5 hand=0.09 volume=-9 | radio | tune | A small clear violin
Spool of pale yarn | - | attack=.4 mute=.4 vibrato=.25 release=1 touch=0.85 hand=0.08 | thinreel | sway | A muted violin between two notes
The label fell off | Chamber voice | mute=.3 attack=.2 vibratoRate=6.5 hand=0.12 volume=-8 | record | lowtune | A quiet chamber player
Bent by the heat | - | attack=.3 vibrato=.3 mute=.3 volume=-12.5 place=0.44 hand=0.1 | sunburnt | double | Two strings, warm and still
Nobody rewound it | - | slide=.6 vibrato=.45 mute=.3 attack=.2 hand=0.14 volume=-11.5 wood=Clear string=D_string | seasick | tune | Slides under a light mute
Lullaby, side B | Practice mute | slide=.5 vibrato=.4 body=.95 vibratoRate=6.2 touch=0.5 hand=0.09 volume=-13 | blanket | lowtune | A practice mute and a simple song
Left in the machine | - | string=A_string vibrato=.35 mute=.3 attack=.15 volume=-4.5 hand=0.08 | afterimage | sway | Two notes on the A string
A year of copies | - | attack=.3 vibrato=.3 mute=.25 release=1.2 hand=0.12 volume=-9 | copies | tune | A plain tune that wears down
Small speaker, big coat | - | mute=.35 vibrato=.35 attack=.25 volume=-13 vibratoRate=5.2 place=0.34 hand=0.1 | pillow | lowtune | A covered tune
Two spools in love | - | vibrato=.35 attack=.35 mute=.3 swell=.7 touch=0.85 hand=0.14 volume=-7.5 | twotapes | sway | Slow swelling bows
Old sample, soft pad | - | leftHand=Fresh_bow attack=.12 vibrato=.3 mute=.3 hand=0.09 volume=-12 | sampler | tune | A new bow for each note
Loop of one goodbye | Slow solo | mute=.3 attack=.25 release=.9 vibratoRate=6.5 hand=0.08 volume=-8.5 | loopfade | lowtune | A few low notes go round
Plucked in brown | Plucked, dry | mute=.2 body=.95 volume=-11 | fourtrack | plucks | Plucked close and plain
Water damage | - | attack=.6 mute=.4 vibrato=.2 release=1.4 touch=0.5 place=0.44 hand=0.1 volume=-11.5 | trace | double | Two covered strings
Platform three, at night | Village fiddle | mute=.3 vibrato=.4 slide=.6 vibratoRate=6.2 hand=0.14 volume=-15 | platform | tune | A street player
Low song on rust | Down on the G string | mute=.25 rosin=.2 hand=0.09 volume=-11.5 | combo | lowtune | Everything on the G string
Swung on a bad belt | - | vibrato=.4 mute=.35 attack=.2 string=D_string volume=-6.5 hand=0.08 | sway | lowtune | The D string sings
Moth eaten waltz | - | vibrato=.5 slide=.5 mute=.4 rosin=.15 vibratoRate=5.2 touch=0.85 hand=0.12 volume=-9.5 | lastcopy | waltz | A slow waltz with a mute
Home from the fair | Village fiddle | slide=.7 mute=.25 body=1 hand=0.1 place=.35 rosin=.12 volume=-9.5 | downhall | waltz | A tired waltz
Pencil in the reel hole | Short and firm | mute=.4 hand=0.14 place=.34 rosin=.1 volume=-9 | slap | arps | Short bows, nothing loud
Dust, then a voice | - | wood=Dark mute=.3 vibrato=.45 slide=.4 attack=.15 vibratoRate=6.5 hand=0.09 volume=-10.5 | record | highsong | A dark violin up high
`,
  },
  {
    ...STYLES.rooms,
    rows: `
Practising after ten | Practice mute | room=.12 vibrato=.35 touch=0.5 hand=0.08 body=.95 slide=.2 speed=.4 vibratoRate=4.8 volume=-10 | bare | lowtune | A practice mute, so nobody wakes
At the foot of the bed | - | mute=.6 room=.1 vibrato=.3 attack=.15 place=0.33 hand=0.12 | silk | lowtune | A muted violin very near
Chair by the stove | Chamber voice | room=.15 mute=.2 vibratoDelay=0.4 hand=0.1 volume=-10 | warm | tune | A player warming up slowly
Curtain, lamp, violin | - | mute=.4 room=.12 vibrato=.4 wood=Dark touch=0.45 hand=0.14 volume=-12 | parlour | tune | A dark violin with a mute
Barely a visitor | Whisper | press=.42 mute=.4 room=.15 place=0.36 hand=0.09 volume=-4.5 | mike | sway | As soft as the bow will speak
Neighbour with a fiddle | - | vibrato=.35 mute=.3 room=.1 attack=.2 hand=0.08 volume=-10.5 | nextdoor | tune | A neighbour's tune
Woollen socks | - | mute=.7 rosin=.05 vibrato=.25 room=.12 attack=.2 touch=0.55 hand=0.12 | shade | lowtune | All edge taken off
Notes on the fridge | Plucked, dry | mute=.3 room=.1 touch=.5 volume=-9 place=0.33 vibratoDelay=0.6 | booth | plucks | A few dry plucks
Thinking out loud | - | hand=0.2 vibrato=.35 slide=.45 room=.12 mute=.2 volume=-8.5 | wood | lowtune | Human hands, in no hurry
Late supper for one | - | string=D_string vibrato=.4 mute=.25 room=.15 touch=0.5 hand=0.09 volume=-5.5 | tight | lowtune | Everything on the D string
Under one blanket | - | mute=.5 body=1 vibrato=.3 room=.1 place=0.36 hand=0.08 volume=-14 | thick | double | Two muted strings and the wood
Someone in the hallway | - | mute=.45 attack=.3 vibrato=.25 room=.2 hand=0.12 volume=-7.5 | chamber | sway | A slow step between two notes
Tuning, then silence | - | vibrato=0 attack=.3 room=.15 mute=.25 rosin=.15 volume=-2.5 touch=0.45 vibratoDelay=0.4 hand=0.1 | ambience | openlow | Two open strings, softly
Notes still wet | - | leftHand=Fresh_bow attack=.15 mute=.4 vibrato=.3 room=.1 place=0.33 hand=0.14 volume=-14.5 | drawn | tune | One bow to a note
Kettle nearly on | - | mute=.55 string=A_string vibrato=.3 attack=.4 room=.1 volume=-4.5 hand=0.09 | room | long | One quiet A
Slow page turning | Slow solo | mute=.35 room=.15 vibratoDelay=.6 touch=0.55 hand=0.08 volume=-8.5 wood=Dark string=D_string | silk | waltz | A waltz played for nobody
Hands before the fire | - | wood=Warm mute=.3 vibrato=.45 vibratoRate=4.8 room=.12 place=0.36 hand=0.12 volume=-5.5 | valve | lowtune | A slow warm vibrato
Two in the morning, G | Down on the G string | mute=.45 room=.1 vibratoDelay=0.6 hand=0.1 | bare | lowdouble | Low strings, mute on
Muted for the baby | Practice mute | leftHand=Clean_slurs room=.1 touch=0.5 hand=0.14 volume=-11.5 | booth | waltz | Rocks along under a heavy mute
Coat on the radiator | - | mute=.4 slide=.5 vibrato=.35 room=.12 place=0.33 hand=0.09 volume=-10.5 | combo | sway | Two notes and a slide
Last sip | - | swell=.8 release=.8 mute=.35 room=.12 vibrato=.3 hand=0.08 volume=-8.5 | warmth | lowtune | Each bow fades before it turns
Books hold the sound | - | body=.95 mute=.3 rosin=.1 room=.1 vibrato=.3 touch=0.45 hand=0.12 volume=-12.5 | bare | tune | Smooth bows and a warm body
Fingers know the way | - | leftHand=Clean_slurs vibrato=.25 mute=.3 room=.15 place=0.36 vibratoDelay=0.4 hand=0.1 volume=-9.5 | doubled | arpslow | Slow slurs across the strings
A sentence, unfinished | - | attack=.12 release=.25 mute=.55 vibrato=.35 room=.15 hand=0.14 place=.3 volume=-7.5 | mike | sway | Notes let go early
Moon on the sheet music | - | mute=.5 vibrato=.35 string=A_string room=.15 touch=0.55 hand=0.09 | ensemble | highsong | A high song under its breath
`,
  },
  {
    ...STYLES.halls,
    rows: `
Alone in the apse | Slow solo | vibrato=.35 mute=.15 place=0.35 hand=0.08 volume=-11 | nave | tune | One player and a slow tune
Voice from the far wall | - | mute=.3 vibrato=.4 volume=-11 vibratoRate=5.2 hand=0.12 | shore | tune | A covered tune
Gallery at closing time | Chamber voice | attack=.2 sympathy=0.65 hand=0.1 volume=-6.5 | hall | lowtune | A quiet player, low strings first
Stairwell violin | - | vibrato=.3 mute=.15 rosin=.2 hand=0.14 volume=-7 | stairs | tune | A tune somebody left behind
After hours, stage left | - | mute=.35 vibrato=.35 attack=.25 place=0.42 hand=0.09 volume=-6.5 | backrow | sway | Two notes, again and again
Top string, wide valley | - | attack=.3 vibrato=.4 mute=.2 vibratoRate=4.8 hand=0.08 | valley | highsong | A song for the top string
Dark behind the player | - | wood=Dark string=G_string vibrato=.4 sympathy=0.25 hand=0.12 volume=-9 | darkhall | lowtune | A dark violin on its lowest string
Tall room, short bow | Short and firm | hand=0.1 place=.32 rosin=.08 mute=.5 volume=-7 | late | arpslow | Short bows with time between
Chapel of plain wood | Still and plain | attack=.2 mute=.15 volume=-8 place=0.35 hand=0.14 | darkplate | tune | No vibrato at all
Sound finds a corner | - | attack=.25 release=.4 mute=.3 vibrato=.3 volume=-6 vibratoRate=5.2 hand=0.09 | bloom | sway | Two soft notes
Tower without bells | - | leftHand=Harmonics attack=.3 volume=-5 sympathy=0.65 hand=0.08 | clean | harm | Whistling harmonics
Cold hands, long echo | - | vibrato=.1 attack=.2 mute=.25 hand=0.2 volume=-11 | farechoes | tune | An unsure hand
In front of the springs | - | mute=.3 vibrato=.4 slide=.4 place=0.42 hand=0.1 volume=-9.5 | spring | lowtune | A sliding low tune
Quarry at evening | - | vibrato=.35 mute=.3 swell=.7 vibratoRate=4.8 hand=0.14 volume=-7.5 | cave | lowtune | Swelling bows
Seen from the balcony | - | mute=.25 vibrato=.45 attack=.15 volume=-7 sympathy=0.25 hand=0.09 | plate | highsong | A small voice high up
The hall inhales | - | attack=.8 release=.6 mute=.2 vibrato=.3 hand=0.08 volume=-9 | rising | double | Two strings at a time
Low arch | Down on the G string | attack=.3 mute=.2 place=0.35 hand=0.12 volume=-8 | crypt | lowdouble | Two low strings together
Empty pews | - | vibrato=.25 leftHand=Clean_slurs mute=.25 vibratoRate=5.2 hand=0.1 volume=-10 | ooh | tune | A plain slurred tune
One player, open air | Village fiddle | vibrato=.3 sympathy=0.65 hand=0.14 place=.34 rosin=.1 mute=.4 volume=-7 | outdoors | waltz | A slow country waltz
Long plate, short song | - | mute=.35 vibrato=.4 string=D_string volume=-5 hand=0.09 | longplate | lowtune | The D string alone
Fiddler on the sea wall | - | attack=.3 release=.7 mute=.3 vibrato=.35 place=0.42 hand=0.08 volume=-11.5 | infog | tune | A sliding tune over grey water
Down to the last row | - | mute=.4 vibrato=.3 attack=.4 release=2.5 vibratoRate=4.8 hand=0.12 volume=-7.5 | longtails | sway | Two notes that go on
Echo learns the tune | - | mute=.25 vibrato=.4 sympathy=0.25 hand=0.1 volume=-8 | farstar | sway | Two notes, with room after them
Breath of the big room | - | attack=.5 mute=.35 vibrato=.25 hand=0.14 volume=-10.5 | tides | double | Two covered strings
Stone keeps it | - | string=A_string vibrato=.3 mute=.35 attack=.3 release=1 place=0.35 hand=0.09 volume=-5.5 | darkswell | long | A single covered A
`,
  },
  {
    ...STYLES.frozen,
    rows: `
Whistle over ice | Whistling harmonics | attack=.4 release=1.5 volume=-5.5 speed=0.45 hand=0.08 | glimmering | harm | Fingers only touch the string
First light, no sound | - | leftHand=Harmonics mute=.3 attack=.8 release=2 hand=0.12 volume=-7.5 | halo | harm | Muted harmonics
Pinprick of E | - | string=E_string mute=.65 attack=.8 vibrato=.1 rosin=.1 sympathy=0.75 hand=0.1 volume=-2.5 | octhalo | highlong | A tiny high E string
Crystal set of one | - | leftHand=Harmonics string=D_string attack=.5 vibrato=0 hand=0.14 volume=-8 | winter | harm | Harmonics on the D string
White at the edges | - | mute=.6 attack=1.2 vibrato=.1 release=2 speed=0.55 hand=0.09 volume=-6 | frozen | highlong | A high covered note
One inch of bow | - | mute=.4 attack=1 vibrato=.05 speed=.3 hand=0.08 volume=-9.5 | linger | double | The bow almost stands still
Slow star | - | leftHand=Harmonics attack=.7 release=2.4 sympathy=0.6 hand=0.12 volume=-4.5 | sines | harmtwo | Two far harmonics
Held under the ice | - | mute=.7 attack=.9 vibrato=.1 string=G_string hand=0.1 | darkwater | lowdouble | Low covered strings
Slow colours on the sill | - | attack=.6 mute=.45 vibrato=.2 speed=0.45 hand=0.14 volume=-10 | climbing | arpslow | A slow broken chord
Unsteady seraph | - | leftHand=Harmonics hand=0.2 attack=.3 mute=.2 volume=-1 | farshimmer | harm | Harmonics by an unsteady finger
White fields, white sky | - | mute=.5 attack=1 swell=.1 vibrato=0 release=2 sympathy=0.75 hand=0.08 volume=-6.5 | thinhalo | highlong | Nothing in it moves
Ice sings at dusk | - | slide=1 vibrato=0 mute=.4 attack=.4 hand=0.12 volume=-9.5 | frost | sway | Every note is slid to
Spun at the bridge | Glass at the bridge | press=.5 mute=.6 attack=.6 volume=-5 speed=0.55 hand=0.1 | dissolve | long | Bowed at the bridge, then covered
Fifths of a cold star | - | leftHand=Harmonics attack=.6 string=A_string hand=0.14 volume=-5.5 | fifths | harmtwo | Harmonics on the A string
Sun dog | - | mute=.5 attack=.7 vibrato=.3 vibratoRate=3.8 volume=-7 sympathy=0.6 hand=0.09 | loft | highlong | A slow roll on a high note
Lighthouse, no ships | - | leftHand=Harmonics attack=.4 release=1.2 hand=0.08 volume=-4 | mirror | harmtwo | Two harmonics in turn
Bright dust, falling | - | stroke=Tremolo strokeRate=6 leftHand=Harmonics attack=.6 volume=-2.5 speed=0.45 hand=0.12 | crystals | harm | Trembling harmonics
Water about to freeze | - | mute=.5 attack=.8 vibrato=.15 swell=.6 hand=0.1 volume=-10.5 | onwater | double | Two strings, barely swelling
Far side of blue | - | mute=.55 attack=1 release=2.2 vibrato=.2 string=A_string volume=-6 sympathy=0.75 hand=0.14 | shifting | long | One long covered A
Frost, plucked | Plucked and ringing | leftHand=Harmonics body=.95 volume=-10.5 | glow | harmplucks | Plucked harmonics
Halo in a jam jar | - | leftHand=Harmonics attack=.5 mute=.35 body=.7 speed=0.55 hand=0.08 volume=-6 | loft 1.mix=.16 | harm | Small covered harmonics
Long exposure | - | attack=1.6 release=3 mute=.4 vibrato=.1 hand=0.12 volume=-10 | stretched | double | A slow opening
Quiet as a satellite | - | leftHand=Harmonics attack=1 release=2 string=E_string mute=.3 volume=-5 sympathy=0.6 hand=0.1 | trail | harmtwo | High harmonics, very soft
The lake rings once | - | sympathy=1 leftHand=Harmonics attack=.15 release=3 hand=0.14 volume=-5 | ringing | harmtwo | Harmonics wake the open strings
Polished air | - | wood=Clear mute=.6 attack=.8 vibrato=.1 rosin=0 volume=-7.5 speed=0.45 hand=0.09 | faintoct | highlong | No rosin and a clear wood
`,
  },
  {
    ...STYLES.patterns,
    rows: `
Bow like a pendulum | Short and firm | wolf=0 hand=0.08 place=.32 rosin=.08 mute=.5 volume=-8 | clean | arps | Short bows across the strings
Pebble pattern | Thrown bow | mute=.3 touch=0.8 hand=0.12 volume=-10.5 | pebble | arps | The bow thrown and caught
Loom at the window | - | stroke=Short_strokes mute=.4 rosin=.15 touch=.5 speed=0.4 hand=0.1 volume=-5 | tight | arps | Muted short strokes
Four strings, one wheel | - | leftHand=Clean_slurs mute=.25 vibrato=0 wolf=0.05 hand=0.14 volume=-7.5 | dotted | arps | Slurred round the four strings
Soft arithmetic | - | stroke=Reads_the_line mute=.3 vibrato=.1 volume=-10.5 hand=0.09 | phasing | arps | The bow chosen by the figure itself
Counting the sleepers | - | stroke=Short_strokes string=D_string mute=.35 touch=0.5 hand=0.08 rosin=.1 place=.34 volume=-4 | darkecho | repeat | One note repeated, then another
Mill race in slurs | - | leftHand=Clean_slurs mute=.35 vibrato=.05 swell=.3 volume=-10.5 wolf=0 hand=0.12 | water | arps | Slurs go round and round
Rain on one string | Thrown bow | string=A_string mute=.4 strokeRate=7 speed=0.55 hand=0.1 volume=-5 | heads | repeat | Thrown bows on the A string
Slow relay | - | leftHand=Fresh_bow attack=.06 vibrato=.15 mute=.3 hand=0.14 volume=-7 | answer | arpslow | A bow for each note
Bow like a moth | - | stroke=Thrown_bow mute=.6 strokeRate=9 volume=-12 wolf=0.05 touch=0.8 hand=0.09 | booth | arps | Muted, hardly touching
Footpath, footpath | - | stroke=Short_strokes mute=.2 wood=Dark rosin=.2 hand=0.08 volume=-5 | slap | repeat | A dark violin on short notes
Round for one player | - | leftHand=Clean_slurs mute=.3 vibrato=.1 hand=0.12 volume=-9.5 | round | arpslow | Slow broken chords
Escalator at night | - | stroke=Reads_the_line mute=.4 vibrato=.1 touch=.4 wolf=0 speed=0.4 hand=0.1 volume=-7 | weave | arps | Even notes under a mute
Bow hair and clockwork | - | stroke=Short_strokes mute=.5 attack=.03 touch=0.5 hand=0.14 volume=-6.5 | moons | arpslow | Short muted notes
Skims the water | - | stroke=Thrown_bow mute=.35 strokeRate=6 wood=Warm hand=0.09 volume=-9.5 | slowing | arpslow | Bows that bounce on
Thread, needle, thread | - | leftHand=Clean_slurs mute=.45 rosin=.05 vibrato=0 wolf=0.05 hand=0.08 volume=-8 | silk | arps | Smooth slurs, close by
Little engine of fifths | - | stroke=Short_strokes string=G_string mute=.25 hand=0.12 | trail | lowarps | Short notes on the G string
Birds on the fifth wire | Thrown bow | mute=.45 body=.95 volume=-12.5 touch=0.8 speed=0.55 hand=0.1 | stars | higharps | Light bows up high
Zigzag in soft pencil | - | leftHand=Clean_slurs mute=.5 vibrato=.05 wolf=0 hand=0.14 volume=-9 | octhop | higharps | High slurs, covered
Small wheels underneath | - | stroke=Reads_the_line string=G_string mute=.3 vibrato=.1 hand=0.09 volume=-9 | warmecho | lowarps | A low figure that keeps turning
Steady drip of bows | - | stroke=Short_strokes mute=.6 touch=.3 hand=0.08 volume=-4 | recall | repeat | Muted, all the same strength
Lattice | - | leftHand=Clean_slurs mute=.3 sympathy=.9 vibrato=0 volume=-11 wolf=0.05 touch=0.5 hand=0.12 | ringing | arps | Slurs that wake the open strings
Two against the rail | - | stroke=Thrown_bow mute=.3 strokeRate=8 hand=0.2 speed=0.4 volume=-8.5 | throb | repeat | Bouncing bows on one note
Long stitches | - | leftHand=Fresh_bow attack=.1 mute=.35 vibrato=.2 swell=.6 hand=0.14 volume=-8 | drift | arpslow | Slow separate bows
Bead after bead | - | stroke=Short_strokes mute=.45 vibrato=.1 body=1 wolf=0 hand=0.09 | hall | arpslow | One bead at a time
`,
  },
  {
    ...STYLES.plucked,
    rows: `
Drip, drip, window | Plucked, dry | body=.95 volume=-10 sympathy=0.2 | clean | plucks | Dry plucks with a gap between
Rain barrel | Plucked and ringing | string=G_string volume=-16 touch=0.5 | room | lowplucks | The G string plucked and left
Finger on a wet glass | Plucked and ringing | mute=.2 attack=.05 volume=-13 | shallows | plucks | Round plucks
Teaspoon rain | - | stroke=Plucked release=1.5 mute=.3 volume=-11 sympathy=0.7 | dotted | scatter | Small plucks, wide apart
Harp for a doll's house | - | stroke=Plucked release=2 place=.55 volume=-10.5 | plate | plucks | Tiny bright plucks
Stone skips four times | - | stroke=Plucked release=1 body=.95 volume=-13 | pebble | scatter | One pluck and its bounces
Fountain, switched off | - | stroke=Plucked mute=.4 release=1.6 sympathy=0.55 touch=0.8 volume=-11 | loopfade | plucks | Covered plucks go round
Soft thumb, warm wood | - | stroke=Plucked attack=.12 release=1.6 wood=Warm place=.25 volume=-11 | warm | plucks | Soft fingertip, warm wood
Gutter in no rhythm | - | stroke=Plucked release=.8 hand=.7 volume=-12 | darkecho | scatter | Plucks a little out of time
Skater on thin water | - | stroke=Plucked leftHand=Harmonics release=2.5 volume=-6.5 sympathy=0.2 | glimmering | harmplucks | Plucked harmonics
Cave pearl | - | stroke=Plucked release=2 string=D_string volume=-12 | cave | scatter | The D string plucked
Moss under the drip | - | stroke=Plucked mute=.7 release=1.2 attack=.1 volume=-12.5 touch=0.5 | wool | lowplucks | A heavy mute and a soft finger
Tin roof, small rain | - | stroke=Plucked place=.7 release=.6 mute=.3 volume=-12.5 sympathy=0.7 | copies | arps | Quick plucks by the bridge
Ripples keep leaving | - | stroke=Plucked release=2 sympathy=.9 volume=-11 | trail | plucks | Plucks with open strings ringing
Kitchen tap lullaby | Plucked, dry | room=.15 volume=-10.5 wood=Dark mute=.6 attack=.1 | silk | plucks | A dry muted tune
Seven drops | - | stroke=Plucked release=1.8 volume=-11 sympathy=0.55 | stars | scatter | A pluck becomes seven
Bamboo and water | - | stroke=Plucked release=.7 body=1 attack=.03 volume=-11.5 touch=0.8 | slowing | lowplucks | Woody low plucks
Under thin ice | - | stroke=Plucked release=2 mute=.4 volume=-13 | under | plucks | Muted plucks
Dark wood, wet stone | - | stroke=Plucked wood=Dark release=1.4 volume=-11.5 sympathy=0.2 | slap | lowplucks | A dark violin, plucked low
Umbrella | - | stroke=Plucked mute=.5 release=.8 touch=.3 volume=-12.5 | rain | plucks | Soft even plucks
Glass marbles, stairs | - | stroke=Plucked leftHand=Harmonics release=1.6 string=A_string volume=-10.5 | octcanon | harmplucks | Harmonics plucked in a row
Slipping down the well | - | stroke=Plucked string=G_string release=2.5 slide=.8 volume=-10 sympathy=0.7 touch=0.5 | late | lowplucks | Low plucks that slide
The puddle answers | - | stroke=Plucked release=1.4 mute=.2 volume=-10.5 | answer | plucks | A plucked phrase with space in it
Melting | - | stroke=Plucked release=2.2 attack=.08 volume=-12.5 | sag | scatter | Loose round plucks
Snowmelt in the gully | - | stroke=Plucked release=1.2 mute=.3 hand=.5 volume=-11 sympathy=0.55 | grains | arps | A stream of plucks
`,
  },
  {
    ...STYLES.weather,
    rows: `
Shiver before rain | Nervous tremolo | mute=.5 attack=.8 place=0.35 hand=0.08 volume=-2.5 | overcast | sway | A muted tremble
Dry grass talking | - | stroke=Tremolo strokeRate=9 mute=.6 attack=.6 press=.5 vibratoRate=4.4 hand=0.12 volume=-6 | gusts | double | Two strings trembling softly
Mist finds the violin | - | stroke=Tremolo strokeRate=5 mute=.45 attack=1 hand=0.1 volume=-7 | mist | long | Slow bows to and fro
Wasp in the curtain | - | stroke=Tremolo strokeRate=12 mute=.75 attack=.4 hand=0.14 volume=-1.5 | pan | lowdouble | Fast and heavily muted
Weathervane fiddle | - | slide=.9 vibrato=.2 mute=.35 attack=.4 place=0.3 hand=0.09 volume=-5 | pendulum | sway | Slides from one note to the next
Barometer drops | Down on the G string | attack=1.2 mute=.35 vibrato=.15 hand=0.08 volume=-7 | sinking | lowdouble | Low strings that lean in
Snow on a telegraph wire | - | stroke=Tremolo strokeRate=6 leftHand=Harmonics attack=.8 volume=-2.5 hand=0.12 | winter | harm | A tremble of harmonics
Drizzle, no wind | Thrown bow | mute=.6 hand=0.2 vibratoRate=5 volume=-13 | rain | scatter | Thrown bows, far apart
Low pressure | - | string=G_string stroke=Tremolo strokeRate=7 mute=.4 attack=1 place=0.35 hand=0.14 volume=-5 | bank | lowdouble | The G string trembles
Smoke goes sideways | - | attack=.6 vibrato=.5 vibratoRate=3.5 mute=.4 hand=0.09 | flange | long | A slow wide roll
Spindrift | - | stroke=Tremolo strokeRate=8 mute=.5 attack=.7 string=A_string hand=0.08 volume=-2.5 | smear | long | The A string, trembling
Gale two rooms away | - | stroke=Tremolo strokeRate=10 mute=.7 press=.6 attack=.5 volume=-4.5 hand=0.12 | nextdoor | lowdouble | Hard bows, heavy mute
Clouds come in from sea | - | attack=1.4 swell=.8 mute=.3 vibrato=.3 place=0.3 hand=0.1 volume=-8.5 | surf | double | Slow swelling double stops
Leaf caught in a web | - | stroke=Tremolo strokeRate=4 mute=.4 attack=.4 volume=-3.5 vibratoRate=4.4 hand=0.14 | glacial | sway | Bows turn four times a second
Sheet lightning | - | stroke=Tremolo strokeRate=11 mute=.6 attack=.3 release=1.6 hand=0.09 volume=-4 | darkfield | sway | Quick covered trembling
Foghorn, three miles | - | string=G_string attack=.5 release=1 vibrato=0 slide=.7 mute=.3 hand=0.08 | infog | lowsway | Two low notes, joined by a slide
Heather | - | stroke=Tremolo strokeRate=6.5 mute=.55 attack=.8 wood=Dark volume=-7.5 place=0.35 hand=0.12 | sigh | double | A dark violin shivers
Sleet on the glass roof | - | stroke=Thrown_bow mute=.6 strokeRate=10 hand=0.1 volume=-10.5 | copies | higharps | Quick light bows
Slow thaw in E | - | attack=.9 vibrato=.35 mute=.3 release=1.5 hand=0.14 volume=-5.5 | dapple | sway | Two notes loosening
Small whirl of bow | - | stroke=Tremolo strokeRate=7 mute=.5 attack=.6 vibratoRate=5 hand=0.09 volume=-1 | wander | sway | A small muted tremble
Eye of it | Still and plain | attack=.8 mute=.4 place=0.3 hand=0.08 | shifting | double | Dead calm on two strings
Flock turns at once | - | stroke=Tremolo mute=.6 attack=.6 hand=0.12 strokeRate=6 wood=Dark volume=-7 | flock | long | One tremble made many
Evening closes in | - | attack=1.2 mute=.5 vibrato=.3 release=2 hand=0.1 volume=-7.5 | evening | lowdouble | Low covered strings
Rain passes east | - | stroke=Tremolo strokeRate=8 mute=.55 attack=.5 release=2 hand=0.14 volume=-7 | hazypast | lowsway | A low trembling step
Wind drops at last | - | stroke=Tremolo strokeRate=5.5 mute=.5 attack=.3 release=2.5 place=0.35 hand=0.09 volume=1 | opens | sway | Slow bows that thin out
`,
  },
  {
    ...STYLES.lines,
    rows: `
Song without a village | Slow solo | stroke=Reads_the_line mute=.15 vibratoDelay=0.35 hand=0.08 volume=-10 | hall | tune | A slow song, well told
Letter in brown ink | - | stroke=Reads_the_line string=G_string vibrato=.5 vibratoRate=5.4 hand=0.12 volume=-9 | parlour | lowtune | The G string tells it
Late reply | - | stroke=Reads_the_line vibrato=.45 mute=.2 wolf=0 hand=0.1 volume=-9 | answer | tune | A tune that waits for its answer
Walking home by water | - | stroke=Reads_the_line vibrato=.4 mute=.3 vibratoDelay=0.5 touch=0.8 hand=0.14 volume=-9 | warmecho | waltz | An easy slow waltz
Second verse, softer | - | stroke=Reads_the_line mute=.75 vibrato=.4 vibratoRate=4.6 hand=0.09 volume=-10 | silk | tune | A mute on, the same tune
Up where the larks were | - | stroke=Reads_the_line vibrato=.45 mute=.3 hand=0.08 wood=Clear body=1 string=A_string volume=-11.5 | longplate | highsong | A high song from a warm violin
What the hills said back | - | stroke=Reads_the_line vibrato=.4 mute=.2 vibratoDelay=0.28 wolf=0.05 hand=0.12 volume=-9.5 | farechoes | waltz | A waltz across a gap
Old name, spoken | - | stroke=Reads_the_line slide=.65 vibrato=.55 mute=.2 vibratoRate=5.9 hand=0.1 wood=Dark string=D_string volume=-5 | farstar | lowtune | Slides like a voice
Plain telling | Still and plain | stroke=Reads_the_line leftHand=Clean_slurs mute=.15 touch=0.6 hand=0.14 volume=-7.5 | room | tune | No vibrato, no slides
For a long corridor | - | stroke=Reads_the_line vibrato=.45 mute=.25 vibratoDelay=0.35 hand=0.09 volume=-8 | trail | highsong | A high song that trails off
Mending | - | stroke=Reads_the_line mute=.4 vibrato=.35 body=1 volume=-15 vibratoRate=5.4 wolf=0 hand=0.08 | drawn | lowtune | A quiet tune, near and round
Song from the wood pile | Village fiddle | stroke=Reads_the_line mute=.25 rosin=.2 hand=0.12 volume=-9 | wood | waltz | A country hand
Drawn on tracing paper | - | stroke=Reads_the_line mute=.35 vibrato=.35 vibratoDelay=0.5 hand=0.1 volume=-10.5 | halftime | tune | A tune and its slower self
Three of me | - | stroke=Reads_the_line vibrato=.35 vibratoRate=5 touch=0.8 hand=0.14 volume=-7 wood=Clear mute=.4 | round | lowtune | One player as a round
Kept for the winter | - | stroke=Reads_the_line wood=Dark vibrato=.45 mute=.2 wolf=0.05 hand=0.09 volume=-11 | reel | tune | A dark violin sings
Goodnight, orchard | - | stroke=Reads_the_line mute=.55 vibrato=.4 vibratoRate=4.8 vibratoDelay=0.28 hand=0.08 volume=-10 | glow | waltz | A muted waltz, slow vibrato
Bow full of breath | - | stroke=Reads_the_line swell=.9 vibrato=.4 mute=.25 vibratoRate=5.9 hand=0.12 volume=-7 | bloom | lowtune | Each bow swells
Thin moon song | - | stroke=Reads_the_line mute=.45 vibrato=.35 string=A_string hand=0.1 volume=-8.5 | ooh | highsong | A small covered voice
Someone else's memory | - | stroke=Reads_the_line vibrato=.5 slide=.5 mute=.3 vibratoDelay=0.35 wolf=0 touch=0.6 hand=0.14 volume=-11.5 | recall | tune | A tune that turns up again
Tune for one oar | - | stroke=Reads_the_line vibrato=.35 mute=.05 swell=.7 vibratoRate=5.4 hand=0.09 place=.4 volume=-6.5 | seaswell | waltz | Rocks as a boat does
The long way down | - | stroke=Reads_the_line vibrato=.45 mute=.2 slide=.4 hand=0.08 volume=-8 | undertow | lowtune | A tune that sinks
Quiet descant | - | stroke=Reads_the_line mute=.5 vibrato=.4 vibratoDelay=0.5 hand=0.12 volume=-9 | muffled | highsong | A high part for no choir
Hands remember it | Chamber voice | stroke=Reads_the_line vibratoDelay=.5 vibratoRate=5 wolf=0.05 hand=0.1 volume=-6.5 | tight | waltz | A chamber player by heart
Evening, then the road | - | stroke=Reads_the_line vibrato=.4 mute=.25 vibratoDelay=.4 volume=-11 touch=0.8 hand=0.14 | summer | tune | A warm slow tune
Lost its words | - | stroke=Reads_the_line vibrato=.45 mute=.3 slide=.5 vibratoDelay=0.28 hand=0.09 volume=-7.5 | mirror | highsong | A song with only its vowels left
`,
  },
]

export const SET: InstrumentSet = {
  device: 'solo-violin',
  names: {
    ...PLAYER,
    string: ['Nearest', 'G string', 'D string', 'A string', 'E string'],
    wood: WOOD,
  },
  chains: chainsOf(directions),
  // prettier-ignore
  phrases: {
    // Held: one note, two strings at once, open strings, high ones.
    long: tune(1, [[0, 5.6, 69, .62]]),
    highlong: tune(1, [[0, 3, 76, .52], [2.9, 2.8, 79, .54]]),
    double: tune(1, [[0, 5.7, 62, .58], [.6, 2.4, 69, .6], [2.9, 2.8, 71, .62]]),
    lowdouble: tune(1, [[0, 5.7, 55, .62], [.5, 2.5, 64, .58], [2.9, 2.8, 62, .6]]),
    openlow: tune(1, [[0, 5.7, 55, .62], [.4, 5.3, 62, .6]]),
    gdrone: tune(1, [[0, 5.7, 55, .64]]),
    octave: tune(1, [[0, 5.7, 57, .6], [.6, 5.1, 69, .54]]),
    wolfnote: tune(1, [[0, 5.6, 57, .64], [.7, 4.9, 64, .5]]),
    sway: tune(1, [[0, 1.6, 64, .6], [1.5, 1.6, 67, .64], [3, 1.6, 64, .6], [4.5, 1.4, 62, .58]]),
    lowsway: tune(1, [[0, 1.9, 57, .64], [1.8, 1.9, 55, .6], [3.8, 1.9, 57, .62]]),
    // Tunes: middle, low, high, and a waltz.
    tune: tune(.62, [[0, 1.6, 64, .58], [1.5, .6, 67, .62], [2, 2.1, 69, .7], [4, 1.1, 72, .68], [5, 1.6, 71, .64], [6.5, .6, 69, .58], [7, 2.6, 67, .6]]),
    lowtune: tune(.62, [[0, 1.6, 57, .62], [1.5, .6, 60, .62], [2, 2.1, 62, .7], [4, 1.1, 60, .62], [5, 1.6, 59, .62], [6.5, .6, 57, .58], [7, 2.6, 55, .62]]),
    highsong: tune(.7, [[0, 2.1, 76, .54], [2, 1.1, 79, .58], [3, 2.1, 81, .62], [5, 1.1, 79, .56], [6, 2.2, 74, .54]]),
    waltz: tune(.5, [[0, 2.1, 60, .62], [2, 1.1, 64, .58], [3, 2.1, 67, .68], [5, 1.1, 65, .58], [6, 2.1, 64, .62], [8, 1.1, 60, .56], [9, 2.9, 62, .6]]),
    // Harmonics: fourths touched over open strings, held and plucked.
    harm: tune(.9, [[0, 1.9, 74, .64], [1.8, 1.9, 81, .62], [3.6, 2.6, 79, .64]]),
    harmtwo: tune(1, [[0, 2.6, 81, .64], [3, 2.6, 76, .64]]),
    harmplucks: tune(.4, [[0, 2, 74, .76], [1, 2, 79, .7], [2, 2, 81, .74], [4, 2, 76, .7], [5, 2, 74, .7], [7, 2, 86, .72], [9, 2, 79, .7]]),
    // Counted: round the strings, slowly, low, high, one note.
    arps: tune(.24, [[0, 1.05, 57, .66], [1, 1.05, 64, .54], [2, 1.05, 69, .58], [3, 1.05, 72, .6], [4, 1.05, 69, .54], [5, 1.05, 64, .52], [6, 1.05, 57, .64], [7, 1.05, 64, .52], [8, 1.05, 69, .58], [9, 1.05, 74, .64], [10, 1.05, 69, .54], [11, 1.05, 64, .52], [12, 1.05, 55, .66], [13, 1.05, 62, .54], [14, 1.05, 67, .58], [15, 1.05, 71, .62], [16, 1.05, 67, .54], [17, 1.05, 62, .52], [18, 1.5, 55, .62]]),
    arpslow: tune(.48, [[0, 1.05, 57, .64], [1, 1.05, 64, .56], [2, 1.05, 72, .62], [3, 1.05, 71, .58], [4, 1.05, 64, .54], [5, 1.05, 60, .56], [6, 1.05, 55, .62], [7, 1.05, 62, .56], [8, 1.05, 71, .62], [9, 1.05, 69, .58], [10, 1.6, 64, .56]]),
    lowarps: tune(.27, [[0, 1.05, 55, .66], [1, 1.05, 59, .56], [2, 1.05, 62, .6], [3, 1.05, 59, .54], [4, 1.05, 55, .62], [5, 1.05, 59, .54], [6, 1.05, 64, .62], [7, 1.05, 59, .54], [8, 1.05, 57, .66], [9, 1.05, 60, .56], [10, 1.05, 64, .6], [11, 1.05, 60, .54], [12, 1.05, 57, .62], [13, 1.05, 60, .54], [14, 1.05, 62, .6], [15, 1.05, 60, .54], [16, 1.5, 57, .6]]),
    higharps: tune(.26, [[0, 1.05, 72, .6], [1, 1.05, 76, .54], [2, 1.05, 79, .58], [3, 1.05, 76, .52], [4.5, 1.05, 74, .58], [6, 1.05, 71, .58], [7, 1.05, 76, .54], [8, 1.05, 79, .58], [9.5, 1.05, 74, .54], [11, 1.05, 69, .6], [12, 1.05, 72, .54], [13, 1.05, 76, .58], [15, 1.05, 74, .54]]),
    repeat: tune(.27, [[0, .9, 62, .66], [1, .9, 62, .5], [2, .9, 62, .56], [3, .9, 62, .5], [4, .9, 65, .66], [5, .9, 65, .5], [6, .9, 65, .56], [7, .9, 65, .5], [8, .9, 64, .66], [9, .9, 64, .5], [10, .9, 64, .56], [11, .9, 60, .52], [12, .9, 62, .64], [13, .9, 62, .48], [14, .9, 62, .54]]),
    // Plucked: a tune with gaps, deep ones, drops.
    plucks: tune(.36, [[0, 2, 57, .74], [1, 2, 64, .66], [2, 2, 69, .7], [3.5, 2, 72, .7], [5, 2, 67, .66], [6, 2, 64, .66], [8, 2, 55, .74], [9, 2, 62, .66], [10, 2, 71, .7], [12, 2, 67, .66], [14, 2, 64, .66]]),
    lowplucks: tune(.5, [[0, 2.4, 55, .76], [1.5, 2.4, 62, .68], [3, 2.4, 59, .7], [5, 2.4, 57, .74], [6.5, 2.4, 64, .68], [8, 2.4, 60, .7], [10, 2.4, 55, .72]]),
    scatter: tune(.4, [[0, 1.6, 64, .7], [1.8, 1.6, 71, .64], [2.6, 1.6, 55, .72], [4.3, 1.6, 74, .66], [5, 1.6, 60, .68], [7.1, 1.6, 67, .68], [7.8, 1.6, 57, .7], [9.6, 1.6, 76, .64], [11, 1.6, 62, .68]]),
  },
  directions,
}
