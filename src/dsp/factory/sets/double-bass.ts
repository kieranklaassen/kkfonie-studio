import { tune } from '../presets/one-player'
import { type InstrumentSet, type SetDirection } from './set'
import { chainsOf, PLAYER, STYLES, WOOD } from './strings'

// The ambient set of the double bass: ten styles, twenty-five of each. Alone,
// the bass is a ground to build on and a slow singer, so half of its phrases
// stay down where a floor belongs and half go up to where it can be heard on
// a small loudspeaker. Its low strings speak late, so quick notes stay few.

const directions: readonly SetDirection[] = [
  {
    ...STYLES.clouds,
    rows: `
Bass under low cloud | - | attack=.9 release=1.8 mute=0.1 vibrato=.2 speed=0.4 hand=0.05 press=0.42 rosin=0.1 volume=-4.5 | soft | double | Two strings under one long bow
Slow dark breath | - | swell=.9 attack=.8 release=1.6 vibratoDelay=0.7 hand=0.08 press=0.38 volume=-6.5 | sigh | lowlong | One deep breath to a bow
Hill made of sleep | Foundation | attack=1 mute=0.2 release=2 sympathy=0.6 hand=0.06 rosin=0.14 | undertow | lowlong | A deep note, rounded off
Fog bank, low G | - | string=G_string attack=.8 mute=0.2 vibrato=.25 speed=0.36 hand=0.1 press=0.4 rosin=0.1 volume=-5 | mist | highlong | The top string in fog
Mattress of air | - | mute=0.35 attack=.7 body=1 release=1.4 vibratoDelay=0.9 hand=0.07 press=0.42 rosin=0.06 volume=-10.5 | wool | double | A heavy mute and a big body
Whale cloud | - | slide=.8 attack=.6 mute=0.15 vibrato=.15 hand=0.05 volume=-6 | smear | sway | Long steps with slides between
Dusk, lying down | Muted night | attack=.8 release=1.8 speed=0.44 hand=0.08 press=0.45 rosin=0.1 volume=-12.5 | hanging | double | A muted bass at rest
The low half of a sky | - | attack=.9 vibrato=.2 mute=0.1 press=.42 vibratoDelay=0.5 sympathy=0.7 hand=0.06 rosin=0.06 | glow | tenth | A low note and a tenth over it
Slow barge, no lights | - | leftHand=Clean_slurs attack=.5 mute=0.15 hand=0.1 rosin=0.14 volume=-8 | drift | sway | Slurs that hardly move
Softest ground | - | rosin=0 mute=0.35 attack=.8 vibrato=.1 speed=0.4 hand=0.07 press=0.38 volume=-7.5 | slowfilter | lowlong | Smooth, low and covered
Cloud with a cellar | - | string=E_string attack=.9 mute=0.1 vibrato=.1 vibratoDelay=0.7 hand=0.05 press=0.45 rosin=0.06 volume=-10 | subs | lowlong | The E string and an octave below
Fold in the dark | - | attack=.6 mute=0.2 vibrato=.3 release=1.4 hand=0.08 rosin=0.14 | climbing | sway | Slow steps
Big coat, slow walk | High solo song | attack=.5 mute=0.2 speed=0.36 sympathy=0.6 hand=0.06 press=0.42 rosin=0.1 volume=-4.5 | common | sway | A high soft voice for a bass
Heavy curtain, slow air | - | wood=Dark attack=.8 mute=0.2 vibrato=.2 vibratoDelay=0.9 hand=0.1 press=0.38 body=0.78 volume=-8 | bed | double | A dark bass on two strings
Under the weather | - | attack=1.1 mute=0.25 swell=.2 release=2.2 hand=0.07 rosin=0.14 volume=-10.5 | dissolve | double | Two strings, nearly level
Bear in winter | - | speed=.35 attack=.9 mute=0.2 body=1 hand=0.05 press=0.4 rosin=0.1 | heldstrings | lowlong | The slowest bow of all
Harbour asleep | - | attack=.7 mute=0.2 vibrato=.25 swell=.7 vibratoDelay=0.5 hand=0.08 press=0.42 rosin=0.06 volume=-10.5 | water | double | Two strings rocking
Lowest shelf of cloud | - | string=E_string swell=.3 attack=1 release=2.4 mute=0.2 sympathy=0.7 hand=0.06 | lowgrains | lowlong | A low note with no start
High in the grey | - | string=G_string mute=0.35 attack=.7 vibrato=.3 speed=0.4 hand=0.1 press=0.45 rosin=0.1 volume=-8 | muffled | highlong | High notes under a mute
Pulled like taffy | - | attack=.7 mute=0.15 vibrato=.35 vibratoRate=3 vibratoDelay=0.7 hand=0.07 rosin=0.06 string=A_string body=1 press=.5 volume=-10.5 | halftime | sway | Slow notes, slow vibrato
Room full of coats | Fog over the board | press=.45 mute=.3 attack=.6 hand=0.05 rosin=0.14 | ooh | double | A hollow, woollen tone
Rising like bread | - | attack=1.4 swell=.8 mute=0.1 release=1.6 speed=0.36 hand=0.08 press=0.38 volume=-6.5 | winter | tenth | A tenth, slowly there
Elephant, dreaming | - | attack=.6 string=A_string mute=0.2 vibrato=.2 vibratoDelay=0.9 sympathy=0.6 hand=0.06 press=0.45 rosin=0.06 body=1 volume=-7.5 | space | lowlong | The A string in a big place
Quiet weight | - | mute=0.2 attack=.8 vibrato=.1 swell=.1 hand=0.1 rosin=0.14 volume=-7.5 | sines | double | Two level strings
Mooring rope | - | attack=.5 mute=0.2 vibrato=.2 leftHand=Fresh_bow speed=0.44 hand=0.07 press=0.42 rosin=0.1 volume=-5 | seaswell | sway | One slow bow after another
`,
  },
  {
    ...STYLES.drones,
    rows: `
Lowest bow on earth | Ground under it all | attack=.6 wolf=0.05 hand=0.05 press=0.42 rosin=0.1 volume=-10 | hall | lowlong | The lowest bow, held
E, until further notice | - | string=E_string vibrato=0 attack=.6 mute=0.15 speed=0.42 hand=0.08 press=0.38 | room | elong | The open E
Two low strings, open | - | vibrato=0 attack=.6 mute=0.1 sympathy=0.7 hand=0.06 rosin=0.14 body=1 wood=Clear volume=-9 | chamber | openlow | The open E and A
Generator hum, muted | - | mute=0.4 vibrato=0 swell=0 attack=.6 hand=0.1 press=0.4 rosin=0.1 | throb | elong | A muted even hum
Chant in a boiler room | - | swell=.8 vibrato=.05 attack=.7 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-6.5 | choir | openlow | Two strings that swell like chant
Tectonic | - | speed=.35 vibrato=0 press=.5 attack=.8 wolf=0.3 hand=0.05 volume=-7 | crypt | elong | A bow that takes its time
Bow turning, bow turning | - | leftHand=Fresh_bow attack=.15 vibrato=0 speed=.4 sympathy=0.8 hand=0.08 press=0.45 rosin=0.1 volume=-7.5 | darkecho | elong | Slow bows on the open E
Peat, metres deep | - | wood=Dark mute=0.35 vibrato=0 attack=.6 hand=0.06 press=0.4 rosin=0.06 | blanket | openlow | A dark covered bass
Fifth at the root | Foundation | vibrato=.05 attack=.6 hand=0.1 rosin=0.14 | reel | lowfifth | A low fifth
Quay at slack water | - | mute=0.2 vibrato=0 swell=0 attack=.9 speed=0.42 hand=0.07 press=0.38 volume=-7.5 | thinhalo | openlow | Nothing rises and nothing falls
Resonance of the A | - | string=A_string sympathy=1 vibrato=0 attack=.3 release=3 wolf=0.05 hand=0.05 press=0.45 rosin=0.06 volume=-7 | ringing | along | The open A and what it wakes
Open A, below the hull | - | string=A_string mute=0.25 vibrato=0 attack=.6 hand=0.08 rosin=0.14 volume=-5.5 | under | along | The open A, muffled
Wolf in the basement | - | wolf=.7 vibrato=0 attack=.4 mute=0.15 hand=0.06 press=0.42 rosin=0.1 volume=-7 | parlour | along | The A where the wood gives way
Sleeping transformer | - | mute=0.35 vibrato=0 swell=.1 attack=.5 speed=0.38 hand=0.1 press=0.38 body=0.78 volume=-3 | nextdoor | openlow | A low even hum
Thick black line | - | press=.52 attack=.5 vibrato=0 mute=0.2 sympathy=0.8 hand=0.07 rosin=0.14 volume=-5.5 | valve | elong | A dense low E
Slow swell in E | - | swell=1 attack=.8 vibrato=.05 wolf=0.3 hand=0.05 press=0.4 rosin=0.1 volume=-8 | tide | elong | The open E, in and out
Octave underfoot | - | attack=.6 mute=0.15 vibrato=.1 hand=0.08 press=0.42 rosin=0.06 volume=-7.5 | late | octave | An octave on two strings
Tractor, two fields off | - | stroke=Tremolo strokeRate=4 mute=0.3 attack=.6 speed=0.42 hand=0.06 volume=-4 | outdoors | elong | Slow turning bows
Pedal for an evening | - | string=D_string attack=.6 vibrato=.05 mute=0.2 sympathy=0.7 hand=0.1 press=0.45 rosin=0.1 volume=-3.5 | longplate | dlong | The open D, held
Slow wheel below deck | - | mute=0.25 attack=.5 vibrato=0 hand=0.07 press=0.4 rosin=0.06 volume=-11.5 | chorale | openlow | Two low strings going round
Open E, black stone | - | string=E_string body=1 vibrato=0 attack=.5 rosin=.2 wolf=0.05 hand=0.05 volume=-10 | cave | elong | A big plain E
The ground hums back | - | attack=.7 vibrato=0 mute=0.2 speed=0.38 hand=0.08 press=0.38 volume=-5 | moons | lowfifth | A low fifth over its own loop
Long dark plank | - | attack=.5 vibrato=0 wood=Clear mute=0.2 sympathy=0.8 hand=0.06 press=0.45 rosin=0.06 body=1 volume=-14.5 | drawn | openlow | A clear bass, close and even
Slow alarm of the deep | - | mute=0.2 attack=.4 vibrato=0 hand=0.1 rosin=0.14 volume=-6 | amptrem | along | A slowly pulsing A
To the edge of hearing | - | attack=1.4 release=3 mute=0.3 vibrato=0 hand=0.07 press=0.42 rosin=0.1 volume=-11 | hanging | elong | A low E, coming and going
`,
  },
  {
    ...STYLES.tape,
    rows: `
Bass on brown tape | Slow solo | vibratoRate=5.3 hand=0.05 press=0.42 rosin=0.1 string=D_string mute=0.1 | reel | tune | A slow tune
Dance band, after | Walking pluck | mute=0.1 touch=0.5 volume=-17.5 | shellac | walk | A walking line
Low end of a mixtape | - | mute=0.1 vibrato=.3 attack=.2 place=0.34 hand=0.06 rosin=0.14 volume=-10.5 | cassette | lowtune | A low tune
Bass part, take nine | - | mute=0.1 vibrato=.3 slide=.4 vibratoRate=4.4 hand=0.1 press=0.4 rosin=0.1 volume=-11 | fourtrack | lowtune | A tune with slides
Pirate radio, very late | Let it ring warm | mute=0.1 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-12.5 | radio | walk | A plucked line
Loose heel of a boot | - | attack=.12 mute=.05 vibrato=.25 touch=0.85 hand=0.05 volume=-10.5 place=.4 | thinreel | sway | Slow worn steps
Label says bass only | High solo song | mute=0.15 vibrato=.45 vibratoRate=5.5 hand=0.08 press=0.45 rosin=0.1 volume=-14 | record | highsong | A high song
Sun on the dashboard | - | attack=.3 mute=0.15 vibrato=.25 place=0.44 hand=0.06 press=0.4 rosin=0.06 volume=-11 | sunburnt | tenth | A low note and a high one
Slow boat, bad belt | - | slide=.6 mute=0.1 vibrato=.35 hand=0.1 rosin=0.14 wood=Dark string=A_string volume=-14 | seasick | tune | A tune that sways
Uncle's reel to reel | Muted night | attack=.2 vibrato=.35 vibratoRate=5.3 touch=0.5 hand=0.07 press=0.38 volume=-16 | blanket | tune | A muted tune
Thud, then its ghost | - | stroke=Plucked release=1.4 mute=0.1 volume=-15 | afterimage | walk | Plucks and what they leave
Low notes wear longest | - | mute=0.1 attack=.25 vibrato=.25 release=1.2 hand=0.08 rosin=0.14 | copies | lowtune | A low tune
Speaker in a sock | - | mute=0.2 attack=.15 vibrato=.3 vibratoRate=4.4 place=0.34 hand=0.06 press=0.42 rosin=0.1 volume=-4.5 | pillow | tune | A small tune
Two machines, one bass | - | attack=.3 mute=0.1 vibrato=.25 touch=0.85 hand=0.1 press=0.38 body=0.78 volume=-6 | twotapes | double | Two strings
Twelve bit basement | - | stroke=Plucked release=.8 body=1 volume=-16 | sampler | walk | A plucked line
Four notes, all night | - | stroke=Plucked release=1.2 mute=0.1 vibratoRate=5.5 volume=-15.5 | loopfade | fournotes | Four plucks go round
Finger on the reel | Let it ring warm | mute=0.1 slide=.5 hand=0.08 press=0.42 rosin=0.06 volume=-15.5 | fourtrack | plucks | Warm plucks
Damp in the speaker | - | attack=.5 mute=0.35 vibrato=.2 touch=0.5 place=0.44 hand=0.06 volume=-10 | trace | double | Two covered strings
Last call, platform six | - | vibrato=.45 slide=.5 mute=0.1 vibratoRate=5.3 hand=0.1 press=0.45 rosin=0.1 volume=-7 | platform | waltz | A slow waltz
Rusty but in tune | Chamber bass | mute=0.1 hand=0.07 press=0.4 rosin=0.06 volume=-11.5 | combo | tune | A plain chamber tune
Belt drive blues | - | stroke=Plucked slide=.6 release=1 mute=0.1 volume=-19.5 | sway | walk | Plucks that slide
Bow marks on tape | Short march | mute=0.2 vibratoRate=4.4 touch=0.85 hand=0.08 press=0.38 volume=-4.5 | slap | fournotes | Short soft bows
Radiator song | - | mute=0.2 vibrato=.35 slide=.4 place=0.34 hand=0.06 press=0.45 rosin=0.06 body=1 | downhall | lowtune | A low tune
Moss on the master | - | mute=0.2 vibrato=.3 wood=Dark attack=.2 hand=0.1 rosin=0.14 volume=-15.5 | lastcopy | waltz | A dark bass in three
Crackle and ground | - | attack=.4 mute=0.15 vibrato=.15 vibratoRate=5.5 hand=0.07 press=0.42 rosin=0.1 volume=-12.5 | record | lowlong | A deep long note
`,
  },
  {
    ...STYLES.rooms,
    rows: `
Muted bass by the door | Muted night | room=.12 attack=.15 touch=0.5 hand=0.05 press=0.42 rosin=0.1 volume=-11.5 | silk | tune | A muted tune, close by
Low voice, thin wall | - | mute=0.2 vibrato=.3 room=.15 place=0.33 hand=0.08 press=0.38 volume=-8 | nextdoor | lowtune | A low tune
Leaning on the wardrobe | - | body=1 mute=0.2 room=.1 vibrato=.3 vibratoDelay=0.4 hand=0.06 rosin=0.14 string=G_string volume=-12.5 | warm | tune | A big warm body, near
Plucked in slippers | Walking pluck | room=.1 mute=0.2 touch=0.45 volume=-15 | booth | walk | A soft walking line
Half past two, E string | - | string=E_string mute=0.25 room=.1 attack=.2 place=0.36 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-12 | bare | lowtune | The E string, close
Who left the lamp on | High solo song | mute=0.25 room=.12 hand=0.05 | parlour | highsong | A high soft song
Bow barely moving | - | mute=0.3 press=.42 speed=.35 room=.1 attack=.3 touch=0.55 hand=0.08 rosin=0.1 volume=-6 | mike | sway | Tiny slow bows
Wardrobe, moonlight | - | mute=0.25 room=.15 wood=Dark vibrato=.3 place=0.33 vibratoDelay=0.6 hand=0.06 press=0.4 rosin=0.06 | tight | waltz | A dark bass in three
Big thing, small sound | - | mute=0.4 room=.12 vibrato=.25 attack=.2 hand=0.1 rosin=0.14 volume=-11.5 | shade | tune | A covered tune
Drawer full of rope | - | rosin=.15 mute=0.2 room=.1 vibrato=.2 touch=0.5 hand=0.07 volume=-11 string=A_string wood=Dark press=.5 | wood | lowtune | Some grain, close up
Sock on the bridge | - | stroke=Plucked mute=0.4 room=.1 release=.8 attack=.05 place=0.36 volume=-18 | warm | walk | Very muffled plucks
After the guests | Chamber bass | mute=0.2 room=.15 hand=0.08 rosin=0.14 volume=-10 | chamber | waltz | A chamber waltz
Something to lean on | - | attack=.35 mute=0.2 room=.12 vibrato=.15 touch=0.45 vibratoDelay=0.4 hand=0.06 press=0.42 rosin=0.1 volume=-14.5 | drawn | double | Two strings held close
Bath running upstairs | - | mute=0.35 attack=.3 room=.15 vibrato=.2 place=0.33 hand=0.1 press=0.38 body=0.78 volume=-8 | room | lowlong | One covered low note
Speaks when spoken to | - | leftHand=Fresh_bow mute=0.2 attack=.12 room=.12 hand=0.07 rosin=0.14 volume=-8.5 | mike | tune | One bow to a word
Warm pipe | - | mute=0.25 body=1 room=.1 vibrato=.3 attack=.2 touch=0.55 hand=0.05 press=0.4 rosin=0.1 volume=-7.5 | valve | sway | Slow warm steps
Sat on the stairs | Let it ring warm | room=.12 mute=0.2 place=0.36 hand=0.08 press=0.42 rosin=0.06 volume=-13 | bare | plucks | Warm plucks, alone
Low lamp, long string | - | string=A_string mute=0.2 room=.12 vibrato=.3 vibratoDelay=0.6 hand=0.06 volume=-11 | ambience | tune | A tune up the A string
Tired amplifier | - | stroke=Plucked release=1 room=.1 mute=0.1 touch=0.5 volume=-11.5 | combo | plucks | Plucks, a little boxy
Old carpet | - | mute=0.35 rosin=0 room=.12 vibrato=.25 place=0.33 hand=0.07 press=0.4 volume=-12 | thick | lowtune | No edges anywhere
Two people breathing | - | swell=.8 mute=0.25 room=.15 attack=.3 hand=0.05 rosin=0.14 | warmth | double | Two strings in and out
Whole house asleep | - | mute=0.45 room=.12 vibrato=.2 attack=.25 touch=0.45 hand=0.08 press=0.38 volume=-10 | silk | waltz | A waltz under the heaviest mute
Kitchen floor, early | Fog over the board | press=.45 mute=0.2 room=.12 place=0.36 vibratoDelay=0.4 hand=0.06 rosin=0.06 body=1 volume=-12 | ensemble | tune | A hollow tune
Slow fingers, late | - | stroke=Plucked release=1.6 room=.12 attack=.06 mute=0.15 volume=-16 | doubled | plucks | Slow round plucks
Hand on the banister | - | leftHand=Clean_slurs mute=0.2 vibrato=.1 room=.12 touch=0.55 hand=0.07 press=0.42 rosin=0.1 | booth | arpslow | Slow slurs upward
`,
  },
  {
    ...STYLES.halls,
    rows: `
Bass at the altar rail | Slow solo | place=0.35 hand=0.05 press=0.42 rosin=0.1 | nave | tune | A slow tune
Seen from the headland | - | vibrato=.3 vibratoRate=4.4 hand=0.08 press=0.38 volume=-13 | shore | lowtune | A low plain tune
One bass, no orchestra | High solo song | sympathy=0.65 hand=0.06 rosin=0.14 | hall | highsong | A high slow solo for the bass
Bottom of the stairs | - | stroke=Plucked release=1.6 volume=-11 | stairs | plucks | Plucks
Furthest music stand | - | mute=0.1 vibrato=.3 place=0.42 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-12 | backrow | tune | A quiet tune
Mountain, humming | - | vibrato=.1 attack=.4 vibratoRate=4.1 hand=0.05 volume=-8 | valley | lowfifth | A low fifth
Dark hall, dark bass | - | wood=Dark mute=0.1 vibrato=.3 sympathy=0.25 hand=0.08 press=0.45 rosin=0.1 | darkhall | lowtune | A dark bass
Drops in the crypt | Let it ring warm | string=E_string hand=0.06 press=0.4 rosin=0.06 volume=-13.5 | crypt | lowplucks | Low plucks
Waits for the wall | - | attack=.25 release=.5 mute=0.1 place=0.35 hand=0.1 rosin=0.14 | late | sway | Slow notes with gaps
Procession, very slow | Chamber bass | mute=0.1 vibrato=.1 vibratoRate=4.4 hand=0.07 press=0.38 volume=-8 | darkplate | waltz | Slow plain steps
Whole room for one E | - | attack=.4 release=.6 mute=0.1 vibrato=0 sympathy=0.65 hand=0.05 press=0.45 rosin=0.06 | bloom | elong | The open E
Call over the marsh | - | slide=.8 mute=0.1 vibrato=.15 attack=.3 hand=0.08 rosin=0.14 volume=-8 | farechoes | sway | Long slides
Springs and a big box | - | mute=0.1 vibrato=.35 slide=.4 place=0.42 hand=0.06 press=0.42 rosin=0.1 volume=-11.5 | spring | tune | A tune
Bear in a cave | - | mute=0.1 swell=.7 vibrato=.15 vibratoRate=4.1 hand=0.1 press=0.38 body=0.78 volume=-7.5 | cave | double | Swelling double stops
Song above the timbers | - | string=G_string vibrato=.4 mute=0.1 sympathy=0.25 hand=0.07 rosin=0.14 volume=-7 | plate | highsong | The G string sings
Tide in the undercroft | - | attack=.6 mute=0.1 vibrato=.1 hand=0.05 press=0.4 rosin=0.1 volume=-8 | tides | double | Two low strings
Slow bass, wide sky | - | mute=0.1 vibrato=.3 place=0.35 hand=0.08 press=0.42 rosin=0.06 volume=-7.5 | outdoors | waltz | A slow waltz
Plucks from a tower | - | stroke=Plucked release=2 wood=Clear vibratoRate=4.4 volume=-12.5 | clean | plucks | A clear bass, plucked
Big plate, one finger | - | stroke=Plucked release=2.4 sympathy=0.65 volume=-13.5 | longplate | lowplucks | Deep plucks
Freighter, outbound | - | mute=0.1 attack=.4 vibrato=.1 hand=0.07 press=0.4 rosin=0.06 volume=-7 | infog | lowlong | One deep note
Leaves the light on | - | release=2.6 mute=0.1 attack=.3 vibrato=.2 place=0.42 hand=0.05 rosin=0.14 volume=-9 | longtails | sway | Slow notes let go late
Far star, low string | - | mute=0.1 vibrato=.3 vibratoRate=4.1 hand=0.08 press=0.38 volume=-8 | farstar | lowsway | Two deep notes
The walls say it again | - | attack=.4 mute=0.1 vibrato=.2 sympathy=0.25 hand=0.06 press=0.45 rosin=0.06 body=1 volume=-11.5 | space | tenth | A tenth in open space
Aftershade | - | attack=.3 release=.8 mute=0.1 hand=0.1 rosin=0.14 volume=-8 | darkswell | lowlong | One deep note
Low choir, one member | - | mute=0.1 vibrato=.35 place=0.35 hand=0.07 press=0.42 rosin=0.1 volume=-10.5 | ooh | tune | A tune
`,
  },
  {
    ...STYLES.frozen,
    rows: `
Bass, whistling | Far harmonics | attack=.5 release=1.8 speed=0.45 hand=0.05 press=0.42 rosin=0.1 volume=-2 | glimmering | harm | Whistling harmonics
Iceberg song | - | leftHand=Harmonics string=E_string attack=.6 hand=0.08 press=0.38 volume=-2 | winter | harmlow | Harmonics on the E string
Under two metres of ice | - | mute=0.3 attack=1 vibrato=0 release=2 sympathy=0.75 hand=0.06 rosin=0.14 volume=-14 | darkwater | double | Two low strings, still
Glass from a big box | - | leftHand=Harmonics attack=.4 hand=0.1 press=0.4 rosin=0.1 volume=-3 | halo | harm | Harmonics
Slow planet | - | leftHand=Harmonics attack=.8 release=2.4 speed=0.55 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-3.5 | sines | harmtwo | Two far harmonics
Frozen at the root | - | string=E_string swell=0 vibrato=0 attack=1.2 mute=0.2 hand=0.05 | frozen | elong | The open E, motionless
Cold engine room | - | mute=0.35 attack=.9 vibrato=.05 sympathy=0.6 hand=0.08 press=0.45 rosin=0.1 | dissolve | lowfifth | A low fifth, covered
Whale song, slowed | - | slide=1 vibrato=0 mute=0.2 attack=.6 hand=0.06 press=0.4 rosin=0.06 | frost | sway | Long straight slides
Ice bells, low | - | stroke=Plucked leftHand=Harmonics release=3 speed=0.45 volume=-11 | glow | harmplucks | Plucked harmonics
Arctic floor | - | string=E_string attack=1.2 mute=0.3 vibrato=0 release=2.6 hand=0.07 press=0.38 volume=-10.5 | linger | elong | A low E left to linger
Splinters off the bow | - | stroke=Tremolo strokeRate=5 leftHand=Harmonics attack=.7 sympathy=0.75 hand=0.05 press=0.45 rosin=0.06 volume=-0.5 | crystals | harm | Trembling harmonics
Pale column | - | attack=.8 mute=0.25 vibrato=.1 string=G_string hand=0.08 rosin=0.14 | climbing | highlong | A pale high note
North pole, no sound | - | mute=0.35 attack=1 vibrato=.05 swell=.1 speed=0.55 hand=0.06 press=0.42 rosin=0.1 | thinhalo | double | Two covered strings
Fifths from below | - | leftHand=Harmonics string=A_string attack=.6 hand=0.1 press=0.38 body=0.78 volume=-6.5 | fifths | harmtwo | Harmonics on the A string
Slow crystal | - | leftHand=Harmonics wood=Clear attack=.5 mute=0.15 sympathy=0.6 hand=0.07 rosin=0.14 volume=-1.5 | faintoct | harm | Clear harmonics
Low moon, long roll | - | attack=1 vibrato=.35 vibratoRate=3 mute=0.2 hand=0.05 press=0.4 rosin=0.1 | loft | tenth | A tenth with a slow roll
Mirror under snow | - | leftHand=Harmonics attack=.4 mute=0.2 speed=0.45 hand=0.08 press=0.42 rosin=0.06 volume=0.5 | mirror | harmtwo | Two harmonics
Ice on a slack rope | - | mute=0.25 attack=.7 vibrato=.1 hand=0.06 volume=-3.5 | glacial | lowfifth | A low fifth, slowly swept
Star in the G string | - | leftHand=Harmonics string=G_string attack=.2 release=3 sympathy=1 hand=0.1 press=0.45 rosin=0.1 volume=-10.5 | ringing | harmtwo | Harmonics wake the low strings
Bow turned to stone | - | attack=1.6 release=3 mute=0.25 vibrato=0 hand=0.07 press=0.4 rosin=0.06 volume=-7 | stretched | lowfifth | A low fifth, slowly there
Snow on the double bass | - | leftHand=Harmonics mute=0.35 attack=1 release=2 speed=0.55 hand=0.05 rosin=0.14 volume=-4 | trail | harm | Muted harmonics
Green ice | Iron at the bridge | mute=0.4 attack=.6 press=.45 hand=0.08 volume=-13 | shifting | dlong | Near the bridge, covered
Seal under the floe | - | mute=0.35 swell=.8 attack=.6 vibrato=.1 sympathy=0.6 hand=0.06 press=0.45 rosin=0.06 body=1 volume=-10 | onwater | sway | Small covered swells
High cold G | - | string=G_string mute=0.35 attack=.8 vibrato=.15 hand=0.1 rosin=0.14 volume=-7 | octhalo | highlong | The top string, covered
One bright crack | - | leftHand=Harmonics attack=.15 release=2.4 speed=0.45 hand=0.07 press=0.42 rosin=0.1 volume=-1.5 | evaporate | harmtwo | Harmonics
`,
  },
  {
    ...STYLES.patterns,
    rows: `
Walks and walks | Walking pluck | wolf=0 volume=-14 | clean | walk | An even walking line
Heavy wheel, soft road | - | leftHand=Clean_slurs vibrato=0 touch=0.8 hand=0.08 press=0.38 | hall | arpslow | Slow slurs over the strings
March of the moles | Short march | mute=0.15 speed=0.4 hand=0.06 rosin=0.14 volume=-6.5 | tight | fournotes | Short soft bows
Bounces once, twice | Thrown bow | mute=0.1 wolf=0.05 hand=0.1 press=0.4 rosin=0.1 volume=-9 | pebble | fournotes | A thrown bow
Pulse for a slow dance | - | stroke=Plucked release=.7 body=1 wood=Warm place=.25 mute=0.15 string=D_string volume=-19 | slap | lowrepeat | One plucked note
Low water wheel | - | leftHand=Clean_slurs vibrato=0 mute=0.1 touch=0.5 hand=0.05 volume=-11 | water | arpslow | Slurs that go round
Two against the tide | - | stroke=Plucked release=.9 mute=0.1 wolf=0 volume=-16.5 | phasing | walk | Plucks against their loop
Gate, gate, gate | - | stroke=Short_strokes mute=0.15 string=E_string speed=0.55 hand=0.06 press=0.4 rosin=0.06 volume=-5.5 | darkecho | lowrepeat | One low note, short
Slow round for bass | - | leftHand=Clean_slurs mute=0.1 vibrato=.1 hand=0.1 rosin=0.14 volume=-10.5 | round | arpslow | A slow round
Pump in the meadow | - | stroke=Plucked release=.6 mute=0.15 wolf=0.05 touch=0.8 volume=-15 | throb | lowrepeat | A muffled plucked pulse
Reply from the cellar | - | leftHand=Fresh_bow attack=.08 mute=0.1 vibrato=.1 hand=0.05 press=0.45 rosin=0.06 volume=-9.5 | answer | fournotes | Four bows and a pause
Freight, evenly | - | stroke=Plucked release=.8 string=E_string volume=-13 | trail | walk | A low plucked line
Heartbeat in wool | - | stroke=Plucked release=.6 mute=0.35 attack=.05 wolf=0 speed=0.4 string=E_string place=.2 volume=-15 | booth | lowrepeat | A heavily muted pulse
Bass keeps the tally | - | stroke=Reads_the_line mute=0.1 vibrato=.1 touch=0.5 hand=0.1 press=0.38 body=0.78 volume=-6.5 | weave | arpslow | The bow chosen by the figure
Footfall and echo | - | stroke=Plucked release=.9 wood=Dark volume=-15.5 | dotted | walk | A dark bass walking
Same step, new stair | - | stroke=Short_strokes mute=0.15 wolf=0.05 hand=0.05 press=0.4 rosin=0.1 volume=-3.5 | moons | walk | Short bows walk
Slow bright rungs | - | leftHand=Clean_slurs mute=0.15 string=G_string vibrato=.05 hand=0.08 press=0.42 rosin=0.06 | octhop | higharps | High slurs
Barrels on a ramp | Thrown bow | mute=0.15 strokeRate=5 touch=0.8 speed=0.55 hand=0.06 volume=-8.5 | slowing | fournotes | Bows that bounce to rest
Rope, knot, rope | - | stroke=Plucked slide=.7 release=1.2 wolf=0 volume=-13 | heads | walk | Plucks that slide
Dredging on the E string | - | stroke=Reads_the_line string=E_string mute=0.1 vibrato=.1 hand=0.07 press=0.4 rosin=0.06 volume=-9 | warmecho | lowrepeat | One low note, bowed to and fro
Strings left open | - | leftHand=Clean_slurs sympathy=1 vibrato=0 hand=0.05 rosin=0.14 volume=-11.5 | ringing | arpslow | Slurs that ring on
Patient hammer | - | stroke=Short_strokes mute=0.2 attack=.04 wolf=0.05 touch=0.5 hand=0.08 press=0.38 volume=-4.5 | recall | fournotes | Four short notes, again
Nods along | - | stroke=Plucked mute=0.15 room=.12 speed=0.4 wood=Dark place=.55 release=.45 volume=-17 | silk | walk | A soft walk, near
Slow bows over a canal | - | leftHand=Fresh_bow attack=.12 swell=.6 mute=0.1 vibrato=.15 hand=0.1 rosin=0.14 volume=-9.5 | drift | arpslow | Slow single bows
Cogs in warm oil | - | stroke=Plucked release=1 mute=0.1 body=1 wolf=0 volume=-13.5 | ripple | arpslow | Slow round plucks
`,
  },
  {
    ...STYLES.plucked,
    rows: `
Long warm drop | Let it ring warm | body=1 sympathy=0.2 hand=0.05 press=0.42 rosin=0.1 volume=-16.5 | room | plucks | Warm plucks, left to ring
Stone into the lake | - | stroke=Plucked release=3 string=E_string touch=0.5 volume=-15.5 | undertow | lowplucks | The E string, let go
Slow drip, big tank | - | stroke=Plucked release=2 volume=-15.5 | cave | scatter | Plucks far apart
Raindrop, magnified | Let it ring warm | mute=0.1 sympathy=0.7 hand=0.1 press=0.4 rosin=0.1 volume=-15 | shallows | scatter | Fat slow drops
Fretless evening | - | stroke=Plucked slide=.9 release=2 volume=-12 | plate | plucks | Plucks that slide
Ripple, ripple, still | - | stroke=Plucked release=1.6 volume=-16 | pebble | plucks | A pluck and its skips
Moss under a pine | - | stroke=Plucked mute=0.25 attack=.08 release=1.2 sympathy=0.55 touch=0.8 volume=-17 | wool | lowplucks | The softest deep plucks
Seven wells | - | stroke=Plucked release=1.8 volume=-14.5 | stars | scatter | One pluck, seven times
Rain on the tarpaulin | - | stroke=Plucked release=.6 mute=0.1 body=1 volume=-17.5 | rain | fournotes | Short soft plucks
Jetty, last light | - | stroke=Plucked release=2 mute=0.1 sympathy=0.2 volume=-17 | under | plucks | Round plucks
String like a hawser | Snap near the end | mute=0.15 volume=-16.5 | late | lowplucks | Firm plucks near the bridge
Ice bucket bells | - | stroke=Plucked leftHand=Harmonics release=2.6 touch=0.5 volume=-11.5 | glimmering | harmplucks | Plucked harmonics
Puddles, wide apart | - | stroke=Plucked release=1.4 string=G_string sympathy=0.7 volume=-15 | dotted | scatter | The top strings, plucked
Dark fruit | - | stroke=Plucked wood=Dark release=1.8 mute=0.1 volume=-15 | trail | plucks | A dark bass, plucked
Slow answer, low well | - | stroke=Plucked release=2 volume=-14.5 | answer | plucks | A phrase, then its echo
Thumbed in passing | - | stroke=Plucked attack=.08 release=1.4 sympathy=0.55 wood=Dark place=.2 string=A_string volume=-16.5 | warm | plucks | A soft thumb
Drops on hot stone | - | stroke=Plucked release=.5 wood=Clear touch=0.8 volume=-15.5 | slap | scatter | Short clear plucks
Honey off a spoon | - | stroke=Plucked slide=.6 release=2.4 attack=.05 mute=0.1 volume=-15.5 | sag | lowplucks | Slow sweet plucks
Plucks and pollen | - | stroke=Plucked release=1.4 mute=0.1 sympathy=0.2 volume=-16.5 | grains | plucks | Plucks
Low bells in a row | - | stroke=Plucked leftHand=Harmonics string=A_string release=2.4 volume=-10.5 | octcanon | harmplucks | Low harmonics, plucked
Leaving by the back door | - | stroke=Plucked release=1.6 mute=0.15 volume=-15 | hazypast | walk | A soft walking line
Big soft clock | - | stroke=Plucked release=1 mute=0.2 sympathy=0.7 touch=0.5 string=E_string place=.35 body=.7 volume=-11.5 | chamber | lowrepeat | One soft plucked note
Stream under the road | - | stroke=Plucked release=1.2 string=G_string place=.45 volume=-16 | water | arpslow | Slow plucks, one to the next
Sunk bell buoy | - | stroke=Plucked release=2.6 string=D_string body=.95 volume=-17 | murky | plucks | Ringing plucks
Bass by the pond | - | stroke=Plucked mute=0.1 room=.12 sympathy=0.55 place=.2 release=2.8 string=E_string volume=-14 | silk | lowplucks | Low plucks, close
`,
  },
  {
    ...STYLES.weather,
    rows: `
Thunder that stays away | Thunder tremolo | mute=0.4 attack=.9 place=0.35 hand=0.05 press=0.42 rosin=0.1 volume=-4 | overcast | lowlong | A low muted rumble
Wind under the bridge | - | stroke=Tremolo strokeRate=6 mute=0.35 attack=.8 vibratoRate=3.7 hand=0.08 press=0.38 volume=-3.5 | gusts | double | Two strings tremble
Fog, low register | - | stroke=Tremolo strokeRate=4.5 mute=0.25 attack=1 hand=0.06 rosin=0.14 volume=-6.5 | mist | sway | Slow bows
Storm in the next county | - | stroke=Tremolo strokeRate=9 mute=0.45 attack=.6 hand=0.1 press=0.4 rosin=0.1 volume=-1.5 | nextdoor | lowfifth | Low trembling
Ground shivers | - | stroke=Tremolo strokeRate=7 string=E_string mute=0.3 attack=.8 place=0.3 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-5 | crypt | elong | The open E trembles
High slides in cold air | - | slide=.9 mute=0.2 attack=.5 vibrato=.1 hand=0.05 volume=-5.5 | pendulum | highsway | High slow slides
Glass drops, wind backs | - | attack=1.2 swell=.8 mute=0.2 hand=0.08 press=0.45 rosin=0.1 volume=-10.5 | sinking | double | Low strings that lean in
Polar wind, far | - | stroke=Tremolo strokeRate=6 leftHand=Harmonics attack=.7 vibratoRate=4.2 hand=0.06 press=0.4 rosin=0.06 volume=-1 | winter | harmtwo | Trembling harmonics
Heavy rain, soft roof | - | stroke=Thrown_bow mute=0.4 strokeRate=6 place=0.35 hand=0.1 rosin=0.14 volume=-12 | copies | scatter | Bows let fall
Dark front, slow | - | stroke=Tremolo strokeRate=5.5 mute=0.3 attack=1.1 hand=0.07 press=0.38 volume=-1.5 | bank | lowfifth | A slow dark tremble
Hot wind, low sun | - | attack=.7 vibrato=.45 vibratoRate=3 mute=0.2 hand=0.05 press=0.45 rosin=0.06 volume=-5 | flange | highlong | A slow wide roll
Silt in the river | - | stroke=Tremolo strokeRate=7 mute=0.35 attack=.7 hand=0.08 rosin=0.14 volume=-3 | smear | sway | Trembling, smoothed over
Ocean, from the cellar | - | attack=1.2 swell=1 mute=0.15 vibrato=.1 place=0.3 hand=0.06 press=0.42 rosin=0.1 volume=-6.5 | surf | lowlong | Deep slow swells
Turbine, idling | - | stroke=Tremolo strokeRate=4 mute=0.3 attack=.4 vibratoRate=3.7 hand=0.1 press=0.38 body=0.78 volume=0.5 | glacial | lowsway | Bows that turn slowly
Flicker on the horizon | - | stroke=Tremolo strokeRate=11 mute=0.4 attack=.3 release=1.6 hand=0.07 rosin=0.14 volume=-4.5 | darkfield | sway | Quick muted trembling
Ferry horn, dense fog | - | slide=.6 vibrato=0 attack=.35 release=1 mute=0.1 hand=0.05 press=0.4 rosin=0.1 volume=-7.5 | infog | lowsway | Two deep notes and a slide
Forest, before snow | - | stroke=Tremolo strokeRate=6 mute=0.35 attack=.8 wood=Dark place=0.35 hand=0.08 press=0.42 rosin=0.06 volume=-2.5 | sigh | double | A dark bass shivers
Geese, very high up | - | stroke=Tremolo strokeRate=8 mute=0.4 attack=.6 string=G_string hand=0.06 volume=-5.5 | flock | highlong | High trembling
Pressure on the door | - | attack=.8 press=.5 mute=0.25 swell=.7 vibrato=0 hand=0.1 rosin=0.1 | tide | lowfifth | A fifth that pushes and gives
Cloud break, low field | - | attack=.9 mute=0.15 vibrato=.3 release=1.6 vibratoRate=4.2 hand=0.07 press=0.4 rosin=0.06 volume=-4.5 | dapple | tenth | A tenth warming
Draught in the cellar | - | stroke=Tremolo strokeRate=5 mute=0.4 attack=.5 place=0.3 hand=0.05 rosin=0.14 volume=-2 | wander | along | A small low tremble
Windless | - | attack=.8 mute=0.2 vibrato=0 swell=.1 hand=0.08 press=0.38 volume=-7.5 | shifting | openlow | Two calm open strings
Hills go blue | - | attack=1 mute=0.2 vibrato=.25 release=2 hand=0.06 press=0.45 rosin=0.06 body=1 volume=-10.5 | evening | double | Two low strings
What the storm left | - | stroke=Tremolo strokeRate=7 mute=0.4 attack=.5 release=2 hand=0.1 rosin=0.14 volume=-5 | hazypast | double | Low trembling
Rumble, thinning out | - | stroke=Tremolo strokeRate=5 mute=0.35 attack=.4 release=2.4 place=0.35 hand=0.07 press=0.42 rosin=0.1 volume=-1.5 | opens | lowfifth | Slow bows
`,
  },
  {
    ...STYLES.lines,
    rows: `
Bass has the last word | Slow solo | stroke=Reads_the_line vibratoDelay=0.35 hand=0.05 press=0.42 rosin=0.1 volume=-10 | hall | tune | A slow tune, plainly sung
Low song, warm room | - | stroke=Reads_the_line string=A_string vibrato=.35 vibratoRate=4.6 hand=0.08 press=0.38 volume=-10 | parlour | lowtune | A low tune
Asks the wall a question | - | stroke=Reads_the_line vibrato=.35 wolf=0 hand=0.06 rosin=0.14 | answer | tune | A tune with pauses
Down the lane at dusk | Chamber bass | stroke=Reads_the_line vibratoDelay=0.5 touch=0.8 hand=0.1 press=0.4 rosin=0.1 volume=-8.5 | warmecho | waltz | A chamber waltz
Song through a blanket | Muted night | stroke=Reads_the_line vibratoRate=4.2 hand=0.07 press=0.42 rosin=0.06 body=0.95 volume=-12 | silk | tune | A muted tune
As high as it dares | High solo song | stroke=Reads_the_line hand=0.05 volume=-10 | longplate | highsong | A high song
Song across the firth | - | stroke=Reads_the_line vibrato=.3 vibratoDelay=0.28 wolf=0.05 hand=0.08 press=0.45 rosin=0.1 | farechoes | lowtune | A low tune
Heard you the first time | - | stroke=Reads_the_line slide=.6 vibrato=.4 mute=.4 vibratoRate=5 hand=0.06 press=0.4 rosin=0.06 place=.45 | farstar | waltz | A waltz with slides
Bare boards | - | stroke=Reads_the_line vibrato=0 slide=0 touch=0.6 hand=0.1 rosin=0.14 volume=-11 | room | tune | No vibrato, no slides
Tail lights on the moor | - | stroke=Reads_the_line vibrato=.4 mute=0.1 vibratoDelay=0.35 hand=0.07 press=0.38 | trail | highsong | A high song, trailing off
Giant with a small song | - | stroke=Reads_the_line body=1 mute=0.1 vibrato=.3 vibratoRate=4.6 wolf=0 hand=0.05 press=0.45 rosin=0.06 volume=-14 | drawn | highsong | A small high song
Song for shifting crates | - | stroke=Reads_the_line vibrato=.25 mute=0.1 hand=0.08 rosin=0.14 | wood | lowtune | A working tune
Slower self below | - | stroke=Reads_the_line vibrato=.3 mute=0.1 vibratoDelay=0.5 hand=0.06 press=0.42 rosin=0.1 string=D_string body=.75 | halftime | tune | A tune over its slower self
Three old basses | - | stroke=Reads_the_line vibrato=.3 mute=0.1 vibratoRate=4.2 touch=0.8 hand=0.1 press=0.38 body=0.78 | round | tune | A round for one player
Coal in the scuttle | - | stroke=Reads_the_line wood=Dark vibrato=.35 wolf=0.05 hand=0.07 rosin=0.14 volume=-13 | reel | tune | A dark bass
Lullaby for an ox | Muted night | stroke=Reads_the_line vibratoRate=3.2 vibratoDelay=0.28 hand=0.05 press=0.4 rosin=0.1 volume=-11.5 | glow | waltz | A muted lullaby
Slow barn doors | - | stroke=Reads_the_line swell=.95 vibratoRate=5 hand=0.08 press=0.42 rosin=0.06 | bloom | lowtune | Each bow swells
Deep voice, no words | - | stroke=Reads_the_line vibrato=.35 slide=.4 mute=0.1 hand=0.06 volume=-10 | ooh | lowtune | A voice below the choir
Tune kept in a pocket | - | stroke=Reads_the_line vibrato=.35 mute=0.1 vibratoDelay=0.35 wolf=0 touch=0.6 hand=0.1 press=0.45 rosin=0.1 volume=-11 | recall | tune | A tune that turns up again
Tune with ballast | - | stroke=Reads_the_line swell=.7 vibrato=.3 mute=0.1 vibratoRate=4.6 hand=0.07 press=0.4 rosin=0.06 volume=-6 | seaswell | lowtune | A low tune that rolls
To the river's floor | - | stroke=Reads_the_line string=E_string hand=0.05 rosin=0.14 volume=-10.5 | undertow | lowtune | The lowest string has the tune
Tenor on loan | High solo song | stroke=Reads_the_line mute=0.15 vibratoDelay=0.5 hand=0.08 press=0.38 volume=-10 | muffled | highsong | A high song
Knows the steps by foot | - | stroke=Reads_the_line vibratoDelay=.5 vibrato=.35 mute=.45 vibratoRate=4.2 wolf=0.05 hand=0.06 press=0.45 rosin=0.06 body=1 volume=-12.5 place=.3 | tight | waltz | A waltz known by heart
Late sun on the hull | - | stroke=Reads_the_line vibrato=.4 wood=Warm touch=0.8 hand=0.1 rosin=0.14 volume=-8 | summer | highsong | A warm high song
The tune, turned over | - | stroke=Reads_the_line vibrato=.35 mute=0.1 vibratoDelay=0.28 hand=0.07 press=0.42 rosin=0.1 | mirror | waltz | A waltz and its reflection
`,
  },
]

export const SET: InstrumentSet = {
  device: 'double-bass',
  names: {
    ...PLAYER,
    string: ['Nearest', 'E string', 'A string', 'D string', 'G string'],
    wood: WOOD,
  },
  chains: chainsOf(directions),
  // prettier-ignore
  phrases: {
    // Held: open strings one by one, two at once, a tenth, high ones.
    elong: tune(1, [[0, 5.7, 28, .64]]),
    along: tune(1, [[0, 5.7, 33, .62]]),
    dlong: tune(1, [[0, 5.7, 38, .6]]),
    lowlong: tune(1, [[0, 3, 31, .62], [2.9, 2.8, 29, .62]]),
    highlong: tune(1, [[0, 3, 48, .56], [2.9, 2.8, 50, .58]]),
    openlow: tune(1, [[0, 5.7, 28, .6], [.5, 5.2, 33, .58]]),
    lowfifth: tune(1, [[0, 5.7, 31, .62], [.6, 5.1, 38, .56]]),
    octave: tune(1, [[0, 5.7, 31, .62], [.6, 5.1, 43, .52]]),
    double: tune(1, [[0, 5.7, 33, .6], [.6, 2.4, 41, .56], [2.9, 2.8, 40, .58]]),
    tenth: tune(1, [[0, 5.7, 33, .6], [.8, 2.2, 48, .54], [2.9, 2.8, 47, .56]]),
    sway: tune(1, [[0, 1.7, 38, .6], [1.6, 1.7, 41, .62], [3.2, 1.6, 36, .6], [4.7, 1.3, 38, .58]]),
    lowsway: tune(1, [[0, 1.9, 33, .62], [1.8, 1.9, 31, .6], [3.8, 1.9, 33, .6]]),
    highsway: tune(1, [[0, 1.9, 48, .56], [1.8, 1.9, 52, .58], [3.8, 1.9, 50, .56]]),
    // Tunes: middle, low, high, and a waltz.
    tune: tune(.66, [[0, 1.6, 38, .6], [1.5, 1.1, 41, .62], [2.5, 2.1, 45, .68], [4.5, 1.1, 43, .62], [5.5, 1.6, 41, .6], [7, 2.6, 40, .6]]),
    lowtune: tune(.7, [[0, 2.1, 31, .62], [2, 1.1, 35, .6], [3, 2.1, 36, .66], [5, 1.1, 35, .6], [6, 2.4, 31, .62]]),
    highsong: tune(.7, [[0, 2.1, 50, .56], [2, 1.1, 52, .58], [3, 2.1, 55, .62], [5, 1.1, 53, .56], [6, 2.2, 50, .56]]),
    waltz: tune(.54, [[0, 2.1, 36, .62], [2, 1.1, 40, .58], [3, 2.1, 43, .66], [5, 1.1, 41, .58], [6, 2.1, 40, .6], [8, 1.1, 36, .56], [9, 2.6, 38, .6]]),
    // Harmonics: high, low, two of them, plucked.
    harm: tune(.9, [[0, 1.9, 50, .66], [1.8, 1.9, 55, .64], [3.6, 2.6, 57, .66]]),
    harmlow: tune(1, [[0, 2.7, 40, .66], [2.6, 3, 47, .66]]),
    harmtwo: tune(1, [[0, 2.8, 57, .66], [2.7, 3, 50, .66]]),
    harmplucks: tune(.42, [[0, 2, 50, .76], [1, 2, 55, .7], [2, 2, 57, .74], [4, 2, 45, .7], [5, 2, 50, .7], [7, 2, 62, .72], [9, 2, 55, .7]]),
    // Counted: a walk, four notes and a gap, one note, slow rounds, a high one.
    walk: tune(.42, [[0, 1, 33, .7], [1, 1, 36, .62], [2, 1, 38, .64], [3, 1, 40, .64], [4, 1, 41, .7], [5, 1, 40, .62], [6, 1, 38, .62], [7, 1, 36, .62], [8, 1, 31, .7], [9, 1, 35, .62], [10, 1, 38, .64], [11, 1, 40, .62], [12, 1.8, 33, .7]]),
    fournotes: tune(.44, [[0, 1, 33, .68], [1, 1, 40, .6], [2, 1, 43, .62], [3, 1, 40, .58], [6, 1, 31, .68], [7, 1, 38, .6], [8, 1, 43, .62], [9, 1, 38, .58], [12, 1.4, 33, .66]]),
    lowrepeat: tune(.46, [[0, .9, 33, .7], [1, .9, 33, .54], [2, .9, 33, .6], [4, .9, 31, .68], [5, .9, 31, .54], [6, .9, 31, .6], [8, .9, 29, .68], [9, .9, 29, .54], [10, .9, 29, .6], [12, .9, 33, .66]]),
    arpslow: tune(.46, [[0, 1.05, 31, .64], [1, 1.05, 38, .56], [2, 1.05, 45, .6], [3, 1.05, 47, .6], [4, 1.05, 45, .56], [5, 1.05, 38, .54], [6, 1.05, 33, .62], [7, 1.05, 40, .56], [8, 1.05, 45, .6], [9, 1.05, 48, .6], [10, 1.6, 40, .56]]),
    higharps: tune(.3, [[0, 1.05, 45, .6], [1, 1.05, 48, .54], [2, 1.05, 52, .58], [3, 1.05, 48, .52], [5, 1.05, 43, .58], [6, 1.05, 47, .54], [7, 1.05, 50, .58], [8, 1.05, 47, .52], [10, 1.05, 45, .6], [11, 1.05, 48, .54], [12, 1.05, 52, .58]]),
    // Plucked: a tune with gaps, deep ones, drops.
    plucks: tune(.45, [[0, 2.4, 33, .76], [1.5, 2, 40, .66], [2.5, 2, 43, .7], [4, 2, 48, .68], [6, 2.4, 31, .74], [7.5, 2, 38, .66], [8.5, 2, 43, .7], [10, 2, 47, .66], [12, 2.4, 33, .7]]),
    lowplucks: tune(.55, [[0, 2.8, 28, .78], [2, 2.4, 35, .68], [4, 2.8, 31, .74], [6, 2.4, 38, .68], [8, 2.8, 28, .74], [10, 2.4, 33, .68]]),
    scatter: tune(.42, [[0, 1.8, 40, .72], [2, 1.8, 47, .66], [3, 1.8, 31, .74], [5, 1.8, 50, .66], [6, 1.8, 36, .7], [8.2, 1.8, 43, .68], [9, 1.8, 33, .72], [11, 1.8, 52, .64]]),
  },
  directions,
}
